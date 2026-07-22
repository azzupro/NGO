import { cookies } from 'next/headers';
import crypto from 'crypto';
import { getNgoByEmail, getNgoById, hashPassword, updateNgoPasswordHash, type NgoRecord } from './ngo-db';
import { verifyPassword, verifyLegacyHmacPassword } from '@/lib/security/password';

export const NGO_COOKIE = 'ngo_session';
const SECRET = process.env.NGO_SESSION_SECRET || 'ngo-multi-tenant-session-secret';

function sign(value: string) {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

export function createNgoSessionToken(ngoId: string) {
  const payload = `${ngoId}.${Date.now()}`;
  const signature = sign(payload);
  return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

export function readNgoIdFromToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [payloadB64, signature] = token.split('.');
  if (!payloadB64 || !signature) return null;
  try {
    const payload = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const expected = sign(payload);
    if (expected !== signature) return null;
    const [ngoId] = payload.split('.');
    return ngoId || null;
  } catch {
    return null;
  }
}

/**
 * Verifies email + password only — it deliberately does NOT gate on
 * `status`, so that a wrong password always produces the same generic
 * "invalid credentials" result regardless of whether the account exists,
 * and is pending/approved/rejected. Callers should check `status`
 * themselves only *after* this returns a match.
 */
export function verifyNgoCredentials(email: string, password: string): NgoRecord | null {
  const ngo = getNgoByEmail(email);
  if (!ngo) return null;

  if (verifyPassword(password, ngo.passwordHash)) return ngo;

  // One-time migration path for accounts created before scrypt hashing was
  // introduced.
  const legacySecret = process.env.NGO_SALT || 'ngo-multi-tenant-salt';
  if (verifyLegacyHmacPassword(password, ngo.passwordHash, legacySecret)) {
    updateNgoPasswordHash(ngo.id, hashPassword(password));
    return ngo;
  }

  return null;
}

export async function getCurrentNgo(): Promise<NgoRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(NGO_COOKIE)?.value;
  const ngoId = readNgoIdFromToken(token);
  if (!ngoId) return null;
  const ngo = getNgoById(ngoId);
  if (!ngo || ngo.status !== 'approved') return null;
  return ngo;
}

export async function requireNgoId(): Promise<string | null> {
  const ngo = await getCurrentNgo();
  return ngo?.id ?? null;
}

/** Sets a brand-new password for an NGO account (used by the forgot-password flow). */
export function setNgoPassword(email: string, newPassword: string): boolean {
  const ngo = getNgoByEmail(email);
  if (!ngo) return false;
  return updateNgoPasswordHash(ngo.id, hashPassword(newPassword));
}
