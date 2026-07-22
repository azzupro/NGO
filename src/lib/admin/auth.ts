import { cookies } from 'next/headers';
import crypto from 'crypto';
import { isScryptHash, verifyPassword } from '@/lib/security/password';

export const ADMIN_COOKIE = 'admin_session';

// Demo credentials for the offline admin panel.
//
// Preferred setup: set ADMIN_USERNAME and ADMIN_PASSWORD_HASH (the output of
// `hashPassword()` from '@/lib/security/password') so the plaintext password
// never has to live in an env file. ADMIN_PASSWORD (plaintext) is still
// supported as a fallback for quick local setup, but is not recommended
// beyond local development.
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';
const ADMIN_PASSWORD_PLAINTEXT = process.env.ADMIN_PASSWORD || 'admin123';
const SECRET = process.env.ADMIN_SECRET || 'ngo-ai-assistant-admin-secret';

if (!ADMIN_PASSWORD_HASH) {
  // eslint-disable-next-line no-console
  console.warn(
    '[admin/auth] ADMIN_PASSWORD_HASH is not set — falling back to the plaintext ' +
      'ADMIN_PASSWORD env var. Set ADMIN_PASSWORD_HASH instead for production use.'
  );
}

function sign(value: string) {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  // Buffers of different length can't be compared with timingSafeEqual, but
  // comparing against a same-length dummy first keeps the overall timing
  // profile independent of *where* the strings differ.
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyCredentials(username: string, password: string): boolean {
  if (!timingSafeStringEqual(username, ADMIN_USERNAME)) {
    // Still run a password check so response timing doesn't reveal whether
    // the username was correct.
    if (ADMIN_PASSWORD_HASH && isScryptHash(ADMIN_PASSWORD_HASH)) {
      verifyPassword(password, ADMIN_PASSWORD_HASH);
    } else {
      timingSafeStringEqual(password, ADMIN_PASSWORD_PLAINTEXT);
    }
    return false;
  }

  if (ADMIN_PASSWORD_HASH && isScryptHash(ADMIN_PASSWORD_HASH)) {
    return verifyPassword(password, ADMIN_PASSWORD_HASH);
  }
  return timingSafeStringEqual(password, ADMIN_PASSWORD_PLAINTEXT);
}

export function createSessionToken(username: string) {
  const payload = `${username}.${Date.now()}`;
  const signature = sign(payload);
  return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

export function isValidSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payloadB64, signature] = token.split('.');
  if (!payloadB64 || !signature) return false;
  try {
    const payload = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const expected = sign(payload);
    return expected === signature;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  return isValidSessionToken(token);
}
