import { NextRequest, NextResponse } from 'next/server';
import { getSignupByEmail, hashPassword } from '@/lib/admin/signups-db';
import { authValidation } from '@/lib/zod/auth.schema';
import { createOtpChallenge } from '@/lib/member/signup-otp-db';
import { sendOtpEmail } from '@/lib/email/mailer';
import { sanitizeText, sanitizeEmail, sanitizePhone } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, RateLimitedError } from '@/lib/security/rate-limit';

// POST: step 1 of sign up. Validates the submitted form data, then emails a
// one-time password (OTP) to the given address. No account is created yet —
// that only happens once the OTP is confirmed via /api/signups/verify-otp.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = authValidation.register.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid data';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = sanitizeEmail(parsed.data.email);
    const firstName = sanitizeText(parsed.data.firstName, { maxLength: 100 });
    const lastName = sanitizeText(parsed.data.lastName, { maxLength: 100 });
    const { password } = parsed.data;
    const phoneRaw = (body as { phone?: string }).phone;
    const addressRaw = (body as { address?: string }).address;

    if (!firstName || !lastName) {
      return NextResponse.json({ error: 'First name and last name are required' }, { status: 400 });
    }

    // Throttle how often OTP emails can be requested for one address/IP so
    // this endpoint can't be used to spam an inbox or brute-force signups.
    assertNotRateLimited({ scope: 'signup-otp-request', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });
    recordFailedAttempt({ scope: 'signup-otp-request', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });

    const existing = getSignupByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const otp = createOtpChallenge({
      firstName,
      lastName,
      email,
      phone: phoneRaw ? sanitizePhone(phoneRaw) || null : null,
      address: addressRaw ? sanitizeText(addressRaw, { maxLength: 300 }) || null : null,
      passwordHash: hashPassword(password),
    });

    let delivered = true;
    try {
      const result = await sendOtpEmail({
        to: email,
        name: firstName,
        otp,
        purpose: 'verify your email address and activate your account',
        expiresInMinutes: 10,
      });
      delivered = result.delivered;
    } catch (mailErr) {
      return NextResponse.json(
        {
          error:
            mailErr instanceof Error
              ? mailErr.message
              : 'Failed to send the verification email. Please try again shortly.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: delivered
        ? `We\u2019ve sent a 6-digit verification code to ${email}.`
        : `SMTP isn\u2019t configured yet, so we logged the verification code to the server console instead of emailing it. Set SMTP_HOST / SMTP_USER / SMTP_PASS in .env.local to send real emails.`,
      delivered,
      email: email.toLowerCase(),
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
