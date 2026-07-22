import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ADMIN_COOKIE, createSessionToken, verifyCredentials } from '@/lib/admin/auth';
import { sanitizeText } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, clearAttempts, RateLimitedError } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  username: z.string({ required_error: 'Username is required' }).min(1).max(100),
  password: z.string({ required_error: 'Password is required' }).min(1).max(200),
});

const GENERIC_ERROR = 'Invalid username or password';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    const username = sanitizeText(parsed.data.username, { maxLength: 100 });
    const { password } = parsed.data; // never sanitize/trim password content itself

    assertNotRateLimited({ scope: 'admin-login', ip, identifier: username });

    if (!verifyCredentials(username, password)) {
      recordFailedAttempt({ scope: 'admin-login', ip, identifier: username });
      // Deliberately generic — never reveal whether the username or the
      // password was the part that was wrong.
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    clearAttempts({ scope: 'admin-login', ip, identifier: username });

    const token = createSessionToken(username);
    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return res;
  } catch (e) {
    if (e instanceof RateLimitedError) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(e.retryAfterSeconds) } }
      );
    }
    // Never leak internal error details to the client.
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
