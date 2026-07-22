import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { getSignupByEmail, insertSignup } from '@/lib/admin/signups-db';
import { verifyOtpChallenge } from '@/lib/member/signup-otp-db';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, clearAttempts, RateLimitedError } from '@/lib/security/rate-limit';

const verifySchema = z.object({
  email: z.string().email('Invalid email'),
  otp: z.string().min(4, 'Enter the code we emailed you').max(8),
});

const REASON_MESSAGES: Record<string, string> = {
  not_found: 'We couldn\u2019t find a pending verification for this email. Please sign up again.',
  expired: 'This code has expired. Please request a new one.',
  too_many_attempts: 'Too many incorrect attempts. Please request a new code.',
  invalid: 'That code isn\u2019t correct. Please check and try again.',
};

// POST: step 2 of sign up. Confirms the OTP that was emailed in step 1 and,
// if it's valid, automatically creates the member account — no admin
// approval required. The account is created only once, right here.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid data';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const { otp } = parsed.data;

    assertNotRateLimited({ scope: 'signup-otp-verify', ip, identifier: email });

    // Guard against a duplicate account being created if the user double-submits.
    const existingAccount = getSignupByEmail(email);
    if (existingAccount) {
      return NextResponse.json(
        { error: 'This email is already verified. Please sign in.' },
        { status: 409 }
      );
    }

    const result = verifyOtpChallenge(email, otp);
    if (!result.ok) {
      recordFailedAttempt({ scope: 'signup-otp-verify', ip, identifier: email });
      return NextResponse.json(
        { error: REASON_MESSAGES[result.reason] || 'Invalid code' },
        { status: 400 }
      );
    }

    clearAttempts({ scope: 'signup-otp-verify', ip, identifier: email });

    const now = new Date().toISOString();
    const signup = insertSignup({
      id: uuidv4(),
      firstName: result.payload.firstName,
      lastName: result.payload.lastName,
      email: result.payload.email,
      phone: result.payload.phone,
      address: result.payload.address,
      avatar: null,
      passwordHash: result.payload.passwordHash,
      status: 'approved', // No manual approval step — verified sign ups are active immediately.
      emailVerified: true,
      reviewNote: null,
      reviewed_at: now,
      created_at: now,
    });

    return NextResponse.json({ success: true, signup }, { status: 201 });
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
