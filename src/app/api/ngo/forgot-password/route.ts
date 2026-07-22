import { NextRequest, NextResponse } from 'next/server';
import { authValidation } from '@/lib/zod/auth.schema';
import { getNgoByEmail } from '@/lib/ngo/ngo-db';
import { createResetOtpChallenge } from '@/lib/security/reset-otp-db';
import { sendPasswordResetOtpEmail } from '@/lib/email/mailer';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, RateLimitedError } from '@/lib/security/rate-limit';

const GENERIC_MESSAGE =
  'If an NGO account exists for this email, we\u2019ve sent a password reset code.';

// POST: step 1 of "forgot password" for NGO/business accounts. Always
// responds with the same generic message regardless of whether the email
// is registered.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = authValidation.forgotPasswordForm.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);

    assertNotRateLimited({ scope: 'ngo-forgot-password', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });
    recordFailedAttempt({ scope: 'ngo-forgot-password', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });

    const ngo = getNgoByEmail(email);
    if (ngo) {
      const otp = createResetOtpChallenge('ngo', email);
      try {
        await sendPasswordResetOtpEmail({ to: email, name: ngo.contactPerson, otp });
      } catch {
        // eslint-disable-next-line no-console
        console.warn(`[ngo/forgot-password] failed to send reset email to ${email}`);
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
