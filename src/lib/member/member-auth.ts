import { cookies } from 'next/headers';
import crypto from 'crypto';
import {
  getSignupByEmail,
  getSignupById,
  hashPassword,
  updateSignupPasswordHash,
  type SignupRecord,
} from '@/lib/admin/signups-db';
import { verifyPassword, verifyLegacyHmacPassword } from '@/lib/security/password';

export const MEMBER_COOKIE = 'member_session';
const SECRET = process.env.MEMBER_SESSION_SECRET || 'ngo-member-dashboard-session-secret';

export type PublicMemberRecord = Omit<SignupRecord, 'passwordHash'>;

function sign(value: string) {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

function stripSensitive(member: SignupRecord): PublicMemberRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = member;
  return rest;
}

export function createMemberSessionToken(memberId: string) {
  const payload = `${memberId}.${Date.now()}`;
  const signature = sign(payload);
  return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

export function readMemberIdFromToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [payloadB64, signature] = token.split('.');
  if (!payloadB64 || !signature) return null;
  try {
    const payload = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const expected = sign(payload);
    if (expected !== signature) return null;
    const [memberId] = payload.split('.');
    return memberId || null;
  } catch {
    return null;
  }
}

export type MemberLoginResult =
  | { ok: true; member: SignupRecord }
  | { ok: false; reason: 'invalid' | 'rejected' };

/** Verifies email + password against the signups store used by the "Join Us" form. */
export function verifyMemberCredentials(email: string, password: string): SignupRecord | null {
  const member = getSignupByEmail(email);
  if (!member) return null;

  if (verifyPassword(password, member.passwordHash)) return member;

  // One-time migration path for accounts created before scrypt hashing was
  // introduced: verify against the legacy static-salt HMAC hash, and if it
  // matches, transparently upgrade the stored hash so it's scrypt going forward.
  const legacySecret = process.env.SIGNUP_SALT || 'ngo-ai-assistant-signup-salt';
  if (verifyLegacyHmacPassword(password, member.passwordHash, legacySecret)) {
    updateSignupPasswordHash(member.id, hashPassword(password));
    return member;
  }

  return null;
}

/**
 * Verifies credentials and signs the member in.
 *
 * Accounts are created automatically as soon as the sign up form's email OTP
 * is verified (see /api/signups/verify-otp) — there is no manual
 * admin-approval queue anymore. `status: 'rejected'` is kept only as an
 * option for an admin to suspend a member's access after the fact.
 */
export function loginMember(email: string, password: string): MemberLoginResult {
  const member = verifyMemberCredentials(email, password);
  if (!member) return { ok: false, reason: 'invalid' };
  if (member.status === 'rejected') return { ok: false, reason: 'rejected' };
  return { ok: true, member };
}

export async function getCurrentMember(): Promise<PublicMemberRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE)?.value;
  const memberId = readMemberIdFromToken(token);
  if (!memberId) return null;
  const member = getSignupById(memberId);
  if (!member) return null;
  if (member.status !== 'approved') return null;
  return stripSensitive(member);
}

export async function requireMemberId(): Promise<string | null> {
  const member = await getCurrentMember();
  return member?.id ?? null;
}

/** Sets a brand-new password for a member (used by the forgot-password flow). */
export function setMemberPassword(email: string, newPassword: string): boolean {
  const member = getSignupByEmail(email);
  if (!member) return false;
  return updateSignupPasswordHash(member.id, hashPassword(newPassword));
}
