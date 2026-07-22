import crypto from 'crypto';

/**
 * Central password hashing utility used by every login system in this app
 * (admin, NGO/business accounts, members).
 *
 * Passwords are hashed with scrypt (Node's built-in, memory-hard KDF) using a
 * random 16-byte salt per password. The stored format is:
 *
 *   scrypt:<saltHex>:<hashHex>
 *
 * `verifyPassword` compares using a constant-time comparison
 * (crypto.timingSafeEqual) to avoid leaking timing information.
 */

const KEY_LENGTH = 64;
const SCRYPT_PREFIX = 'scrypt';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `${SCRYPT_PREFIX}:${salt}:${hash}`;
}

/** True if the stored value is one of our scrypt hashes (vs. a legacy format). */
export function isScryptHash(stored: string | null | undefined): boolean {
  return typeof stored === 'string' && stored.startsWith(`${SCRYPT_PREFIX}:`);
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored || !isScryptHash(stored)) return false;
  const parts = stored.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  try {
    const candidate = crypto.scryptSync(password, salt, KEY_LENGTH);
    const expected = Buffer.from(hashHex, 'hex');
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

/**
 * Legacy verifier for the old HMAC-SHA256-with-static-salt hashes this app
 * used previously (kept only so existing accounts created before this
 * change aren't locked out). Never used for newly created passwords.
 */
export function verifyLegacyHmacPassword(
  password: string,
  stored: string | null | undefined,
  legacySecret: string
): boolean {
  if (!stored || isScryptHash(stored)) return false;
  const candidate = crypto.createHmac('sha256', legacySecret).update(password).digest('hex');
  try {
    const a = Buffer.from(candidate, 'hex');
    const b = Buffer.from(stored, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
