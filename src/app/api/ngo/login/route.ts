import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createNgoSessionToken, NGO_COOKIE, verifyNgoCredentials } from '@/lib/ngo/ngo-auth';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, clearAttempts, RateLimitedError } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  email: z.string({ required_error: 'Email is required' }).email('Invalid email'),
  password: z.string({ required_error: 'Password is required' }).min(1),
});

const GENERIC_ERROR = 'Invalid email or password';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Email and password are required';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);
    const { password } = parsed.data;

    assertNotRateLimited({ scope: 'ngo-login', ip, identifier: email });

    // Password is verified first, regardless of the account's status, so a
    // wrong password always gets the same generic response — only once the
    // password is confirmed correct do we reveal pending/rejected status.
    const ngo = verifyNgoCredentials(email, password);
    if (!ngo) {
      recordFailedAttempt({ scope: 'ngo-login', ip, identifier: email });
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    if (ngo.status !== 'approved') {
      clearAttempts({ scope: 'ngo-login', ip, identifier: email });
      return NextResponse.json(
        {
          error:
            ngo.status === 'pending'
              ? 'Your NGO registration is still under review. We will email you once it is approved.'
              : 'Your NGO registration was not approved. Please contact support.',
        },
        { status: 403 }
      );
    }

    clearAttempts({ scope: 'ngo-login', ip, identifier: email });

    const token = createNgoSessionToken(ngo.id);
    const res = NextResponse.json({ success: true, slug: ngo.slug });
    res.cookies.set(NGO_COOKIE, token, {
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
