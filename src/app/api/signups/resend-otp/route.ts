import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPendingSignup, createOtpChallenge } from '@/lib/member/signup-otp-db';
import { sendOtpEmail } from '@/lib/email/mailer';
import { sanitizeEmail } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, RateLimitedError } from '@/lib/security/rate-limit';

const resendSchema = z.object({ email: z.string().email('Invalid email') });

// POST: re-sends a fresh OTP for an email that already has a pending
// (not-yet-verified) sign up, e.g. because the first code expired or the
// user didn't receive it.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = resendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);

    // Throttle resend requests so this can't be used to spam an inbox.
    assertNotRateLimited({ scope: 'signup-otp-resend', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });
    recordFailedAttempt({ scope: 'signup-otp-resend', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });

    const pending = getPendingSignup(email);
    if (!pending) {
      return NextResponse.json(
        { error: 'No pending sign up found for this email. Please start over.' },
        { status: 404 }
      );
    }

    const otp = createOtpChallenge(pending.payload);

    let delivered = true;
    try {
      const result = await sendOtpEmail({
        to: email,
        name: pending.payload.firstName,
        otp,
        purpose: 'verify your email address and activate your account',
        expiresInMinutes: 10,
      });
      delivered = result.delivered;
    } catch {
      return NextResponse.json(
        { error: 'Failed to send the verification email. Please try again shortly.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: delivered
        ? `We\u2019ve sent a new code to ${email}.`
        : `SMTP isn\u2019t configured yet, so we logged the new code to the server console instead of emailing it.`,
      delivered,
      expiresInSeconds: 600,
    });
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
