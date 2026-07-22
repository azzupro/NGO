import { NextRequest, NextResponse } from 'next/server';
import { authValidation } from '@/lib/zod/auth.schema';
import { getSignupByEmail } from '@/lib/admin/signups-db';
import { setMemberPassword } from '@/lib/member/member-auth';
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

// POST: step 2 of "forgot password". Confirms the emailed OTP and, if valid,
// sets the new password.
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

    assertNotRateLimited({ scope: 'member-reset-password', ip, identifier: email });

    const member = getSignupByEmail(email);
    if (!member) {
      // Same generic message as an invalid/expired code — don't confirm
      // whether the account exists.
      recordFailedAttempt({ scope: 'member-reset-password', ip, identifier: email });
      return NextResponse.json({ error: REASON_MESSAGES.not_found }, { status: 400 });
    }

    const result = verifyResetOtpChallenge('member', email, otp);
    if (!result.ok) {
      recordFailedAttempt({ scope: 'member-reset-password', ip, identifier: email });
      return NextResponse.json({ error: REASON_MESSAGES[result.reason] || 'Invalid code' }, { status: 400 });
    }

    clearAttempts({ scope: 'member-reset-password', ip, identifier: email });
    setMemberPassword(email, newPassword);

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
