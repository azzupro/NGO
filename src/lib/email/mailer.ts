import nodemailer, { type Transporter } from 'nodemailer';

/**
 * Central mail utility.
 *
 * Reads SMTP configuration from environment variables so the same code works
 * with any provider (Gmail, Outlook, SendGrid SMTP, Mailtrap, Amazon SES, etc.):
 *
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=587
 *   SMTP_SECURE=false          // true for port 465, false for 587/25
 *   SMTP_USER=you@example.com
 *   SMTP_PASS=your-app-password
 *   SMTP_FROM="NGO Website <no-reply@example.com>"   // optional, defaults to SMTP_USER
 */

let cachedTransporter: Transporter | null = null;

function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter(): Transporter {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST!;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER!;
  const pass = process.env.SMTP_PASS!;

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === 'true'
      : port === 465,
    auth: { user, pass },
  });

  return cachedTransporter;
}

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SendMailResult {
  delivered: boolean; // false when SMTP isn't configured and we only logged it
}

export async function sendMail({ to, subject, html, text }: SendMailInput): Promise<SendMailResult> {
  const plainText = text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  // No SMTP configured yet — don't fail the request. Log it so development
  // and first-time setup keep working, and switch to real delivery the
  // moment SMTP_HOST / SMTP_USER / SMTP_PASS are set in the environment.
  if (!isSmtpConfigured()) {
    console.warn(
      '[mailer] SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). ' +
        'Logging the email instead of sending it:'
    );
    console.warn(`[mailer] To: ${to}`);
    console.warn(`[mailer] Subject: ${subject}`);
    console.warn(`[mailer] Body: ${plainText}`);
    return { delivered: false };
  }

  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  try {
    await transporter.sendMail({ from, to, subject, html, text: plainText });
    return { delivered: true };
  } catch (err) {
    // Reset the cached transporter in case the failure was connection-related
    // (e.g. bad host/port) so the next attempt builds a fresh one.
    cachedTransporter = null;
    throw err instanceof Error
      ? err
      : new Error('Failed to send email via SMTP. Please check your SMTP settings.');
  }
}

/** Builds a branded OTP email with the recipient's own (dynamic) details. */
function otpEmailHtml(params: {
  name: string;
  otp: string;
  purpose: string;
  expiresInMinutes: number;
}) {
  const { name, otp, purpose, expiresInMinutes } = params;
  return `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
    <h2 style="margin: 0 0 12px; color: #111827;">Verify your email</h2>
    <p style="margin: 0 0 16px; line-height: 1.6;">
      Hi ${name || 'there'},<br />
      Use the One-Time Password (OTP) below to ${purpose}. This code is unique to your request.
    </p>
    <div style="margin: 24px 0; text-align: center;">
      <span style="display: inline-block; font-size: 32px; font-weight: 700; letter-spacing: 8px; background: #f3f4f6; color: #111827; padding: 14px 24px; border-radius: 10px;">
        ${otp}
      </span>
    </div>
    <p style="margin: 0 0 8px; line-height: 1.6;">
      This code will expire in <strong>${expiresInMinutes} minutes</strong>. If you didn&rsquo;t request this, you can safely ignore this email.
    </p>
    <p style="margin: 24px 0 0; font-size: 12px; color: #6b7280;">
      Please do not share this code with anyone, including our staff.
    </p>
  </div>`;
}

export async function sendOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
  purpose?: string;
  expiresInMinutes?: number;
}): Promise<SendMailResult> {
  const {
    to,
    name,
    otp,
    purpose = 'verify your email address and activate your account',
    expiresInMinutes = 10,
  } = params;

  return sendMail({
    to,
    subject: `${otp} is your verification code`,
    html: otpEmailHtml({ name, otp, purpose, expiresInMinutes }),
  });
}

/** Sends the "reset your password" OTP email. Uses the same template as sign-up verification. */
export async function sendPasswordResetOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
  expiresInMinutes?: number;
}): Promise<SendMailResult> {
  const { to, name, otp, expiresInMinutes = 10 } = params;

  return sendMail({
    to,
    subject: `${otp} is your password reset code`,
    html: otpEmailHtml({
      name,
      otp,
      purpose: 'reset your account password',
      expiresInMinutes,
    }),
  });
}
