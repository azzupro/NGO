import { NextRequest, NextResponse } from 'next/server';
import { authValidation } from '@/lib/zod/auth.schema';
import { getNgoByEmail } from '@/lib/ngo/ngo-db';
import { setNgoPassword } from '@/lib/ngo/ngo-auth';
import { verifyResetOtpChallenge } from '@/lib/security/reset-otp-db';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, clearAttempts, RateLimitedError } from '@/lib/security/rate-limit';

const REASON_MESSAGES: Record<string, string> = {
  not_found: 'No reset request found for this email. Please request a new code.',
  expired: 'This code has expired. Please request a new one.',
  too_many_attempts: 'Too many incorrect attempts. Please request a new code.',
  invalid: 'That code isn\u2019t correct. Please check and try again.',
};

// POST: step 2 of "forgot password" for NGO/business accounts.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = authValidation.resetPasswordWithOtp.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid data';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);
    const { otp, newPassword } = parsed.data;

    assertNotRateLimited({ scope: 'ngo-reset-password', ip, identifier: email });

    const ngo = getNgoByEmail(email);
    if (!ngo) {
      recordFailedAttempt({ scope: 'ngo-reset-password', ip, identifier: email });
      return NextResponse.json({ error: REASON_MESSAGES.not_found }, { status: 400 });
    }

    const result = verifyResetOtpChallenge('ngo', email, otp);
    if (!result.ok) {
      recordFailedAttempt({ scope: 'ngo-reset-password', ip, identifier: email });
      return NextResponse.json({ error: REASON_MESSAGES[result.reason] || 'Invalid code' }, { status: 400 });
    }

    clearAttempts({ scope: 'ngo-reset-password', ip, identifier: email });
    setNgoPassword(email, newPassword);

    return NextResponse.json({ success: true, message: 'Your password has been reset. You can now sign in.' });
  } catch (e) {
    if (e instanceof RateLimitedError) {
      return NextResponse.json(
        { error: 'Too many attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(e.retryAfterSeconds) } }
      );
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
