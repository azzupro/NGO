import { NextRequest, NextResponse } from 'next/server';
import { authValidation } from '@/lib/zod/auth.schema';
import { getSignupByEmail } from '@/lib/admin/signups-db';
import { createResetOtpChallenge } from '@/lib/security/reset-otp-db';
import { sendPasswordResetOtpEmail } from '@/lib/email/mailer';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, RateLimitedError } from '@/lib/security/rate-limit';

const GENERIC_MESSAGE =
  'If an account exists for this email, we\u2019ve sent a password reset code.';

// POST: step 1 of "forgot password". Always responds with the same generic
// message whether or not the email is registered, so this endpoint can't be
// used to enumerate valid accounts.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = authValidation.forgotPasswordForm.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);

    assertNotRateLimited({ scope: 'member-forgot-password', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });
    recordFailedAttempt({ scope: 'member-forgot-password', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });

    const member = getSignupByEmail(email);
    if (member) {
      const otp = createResetOtpChallenge('member', email);
      try {
        await sendPasswordResetOtpEmail({ to: email, name: member.firstName, otp });
      } catch {
        // Don't reveal delivery failures to the client — that would leak
        // whether the account exists. Just log it server-side.
        // eslint-disable-next-line no-console
        console.warn(`[member/forgot-password] failed to send reset email to ${email}`);
      }
    }

    return NextResponse.json({ success: true, message: GENERIC_MESSAGE, expiresInSeconds: 600 });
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
