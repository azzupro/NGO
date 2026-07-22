import { NextRequest, NextResponse } from 'next/server';
import { authValidation } from '@/lib/zod/auth.schema';
import { createMemberSessionToken, loginMember, MEMBER_COOKIE } from '@/lib/member/member-auth';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, clearAttempts, RateLimitedError } from '@/lib/security/rate-limit';

const GENERIC_ERROR = 'Invalid email or password';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = authValidation.login.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid credentials';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);
    const { password } = parsed.data; // passwords are never sanitized/altered, only validated for shape

    assertNotRateLimited({ scope: 'member-login', ip, identifier: email });

    const result = loginMember(email, password);
    if (!result.ok) {
      recordFailedAttempt({ scope: 'member-login', ip, identifier: email });
      if (result.reason === 'rejected') {
        // The account exists and the password was correct, so surfacing the
        // rejected status here isn't an enumeration risk.
        return NextResponse.json(
          {
            error: 'Your membership application was not approved. Please contact us for details.',
            status: 'rejected',
          },
          { status: 403 }
        );
      }
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    clearAttempts({ scope: 'member-login', ip, identifier: email });

    const token = createMemberSessionToken(result.member.id);
    const res = NextResponse.json({ success: true });
    res.cookies.set(MEMBER_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch (e) {
    if (e instanceof RateLimitedError) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(e.retryAfterSeconds) } }
      );
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
