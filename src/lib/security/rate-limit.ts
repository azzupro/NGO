/**
 * Lightweight in-memory rate limiter used to slow down brute-force login /
 * OTP attempts. Two independent limits are applied so that neither an
 * attacker rotating through many accounts from one IP, nor an attacker
 * hammering one account from many IPs, can bypass the limiter:
 *
 *  - per-IP:         MAX_PER_IP attempts per WINDOW_MS
 *  - per-identifier: MAX_PER_IDENTIFIER attempts per WINDOW_MS (e.g. per email/username)
 *
 * Once the limit is hit, the key is locked out for LOCK_MS. This is
 * intentionally simple (single-process, in-memory) rather than a
 * distributed rate limiter — sufficient for this app's deployment model.
 * Swap in a shared store (Redis, etc.) if this is ever run across multiple
 * processes/instances.
 */

interface Entry {
  count: number;
  firstAttempt: number;
  lockedUntil?: number;
}

const store = new Map<string, Entry>();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCK_MS = 15 * 60 * 1000; // 15 minutes

const DEFAULT_MAX = 5;

// Periodically drop stale entries so the map doesn't grow unbounded.
const CLEANUP_INTERVAL_MS = 30 * 60 * 1000;
let lastCleanup = Date.now();
function maybeCleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, entry] of store.entries()) {
    const stillLocked = entry.lockedUntil && entry.lockedUntil > now;
    const windowExpired = now - entry.firstAttempt > WINDOW_MS;
    if (!stillLocked && windowExpired) store.delete(key);
  }
}

export class RateLimitedError extends Error {
  retryAfterSeconds: number;
  constructor(retryAfterSeconds: number) {
    super('Too many attempts. Please try again later.');
    this.name = 'RateLimitedError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function check(key: string): void {
  maybeCleanup();
  const entry = store.get(key);
  if (!entry) return;
  const now = Date.now();
  if (entry.lockedUntil && entry.lockedUntil > now) {
    throw new RateLimitedError(Math.ceil((entry.lockedUntil - now) / 1000));
  }
}

function recordFailure(key: string, max: number): void {
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now - entry.firstAttempt > WINDOW_MS) {
    store.set(key, { count: 1, firstAttempt: now });
    return;
  }
  entry.count += 1;
  if (entry.count >= max) {
    entry.lockedUntil = now + LOCK_MS;
  }
  store.set(key, entry);
}

function clear(key: string): void {
  store.delete(key);
}

export interface AttemptKeys {
  /** Caller IP address (see getClientIp). */
  ip: string;
  /** The account identifier being attempted (email, username, etc.), case-insensitive. */
  identifier: string;
  /** A short scope name so different endpoints don't share buckets, e.g. "admin-login". */
  scope: string;
  /** Overrides for how many attempts are allowed per window (defaults to 5). */
  maxPerIp?: number;
  maxPerIdentifier?: number;
}

function keys({ ip, identifier, scope }: AttemptKeys) {
  const normalizedId = identifier.trim().toLowerCase();
  return {
    ipKey: `${scope}:ip:${ip}`,
    idKey: `${scope}:id:${normalizedId}`,
  };
}

/** Throws RateLimitedError if this IP or identifier is currently locked out. */
export function assertNotRateLimited(attempt: AttemptKeys): void {
  const { ipKey, idKey } = keys(attempt);
  check(ipKey);
  check(idKey);
}

/** Call after a failed login/OTP attempt. */
export function recordFailedAttempt(attempt: AttemptKeys): void {
  const { ipKey, idKey } = keys(attempt);
  recordFailure(ipKey, attempt.maxPerIp ?? DEFAULT_MAX * 2);
  recordFailure(idKey, attempt.maxPerIdentifier ?? DEFAULT_MAX);
}

/** Call after a successful login so the counters reset for that identifier. */
export function clearAttempts(attempt: AttemptKeys): void {
  const { ipKey, idKey } = keys(attempt);
  clear(ipKey);
  clear(idKey);
}
