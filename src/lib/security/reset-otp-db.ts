import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

/**
 * Generic "forgot password" OTP store, shared by every account type that
 * needs one (member, NGO). Records are keyed by `${scope}:${email}` so the
 * same email can hold an independent reset OTP per account type.
 *
 * The OTP itself is never stored in plaintext, only its hash — mirroring
 * how the sign up email-verification OTP is handled.
 */

export type ResetScope = 'member' | 'ngo';

export interface ResetOtpRecord {
  $loki?: number;
  meta?: object;
  key: string; // `${scope}:${email}`
  scope: ResetScope;
  email: string;
  otpHash: string;
  attempts: number;
  expiresAt: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'reset-otps.db');

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

let _db: Loki | null = null;
let _col: Collection<ResetOtpRecord> | null = null;

function getDB(): { db: Loki; col: Collection<ResetOtpRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, { autosave: true, autosaveInterval: 2000, autoload: false });

  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db.loadJSON(raw);
    } catch {}
  }

  _col = _db.getCollection<ResetOtpRecord>('reset_otps');
  if (!_col) {
    _col = _db.addCollection<ResetOtpRecord>('reset_otps', { indices: ['key'] });
  }

  return { db: _db, col: _col };
}

function makeKey(scope: ResetScope, email: string) {
  return `${scope}:${email.toLowerCase()}`;
}

export function hashResetOtp(otp: string, scope: ResetScope, email: string): string {
  const secret = process.env.RESET_OTP_SALT || process.env.SIGNUP_SALT || 'ngo-ai-assistant-signup-salt';
  return crypto.createHmac('sha256', secret).update(`${scope}:${email.toLowerCase()}:${otp}`).digest('hex');
}

export function generateResetOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Creates/overwrites the pending reset OTP for a scope+email and returns the plaintext OTP. */
export function createResetOtpChallenge(scope: ResetScope, email: string): string {
  const { db, col } = getDB();
  const key = makeKey(scope, email);
  const otp = generateResetOtp();
  const otpHash = hashResetOtp(otp, scope, email);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS).toISOString();

  const existing = col.findOne({ key });
  if (existing) {
    existing.otpHash = otpHash;
    existing.attempts = 0;
    existing.expiresAt = expiresAt;
    existing.created_at = now.toISOString();
    col.update(existing);
  } else {
    col.insert({
      key,
      scope,
      email: email.toLowerCase(),
      otpHash,
      attempts: 0,
      expiresAt,
      created_at: now.toISOString(),
    });
  }

  db.saveDatabase();
  return otp;
}

export type VerifyResetOtpResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'expired' | 'too_many_attempts' | 'invalid' };

export function verifyResetOtpChallenge(scope: ResetScope, email: string, otp: string): VerifyResetOtpResult {
  const { db, col } = getDB();
  const key = makeKey(scope, email);
  const record = col.findOne({ key });
  if (!record) return { ok: false, reason: 'not_found' };

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    col.remove(record);
    db.saveDatabase();
    return { ok: false, reason: 'expired' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    col.remove(record);
    db.saveDatabase();
    return { ok: false, reason: 'too_many_attempts' };
  }

  const expectedHash = hashResetOtp(otp, scope, email);
  if (expectedHash !== record.otpHash) {
    record.attempts += 1;
    col.update(record);
    db.saveDatabase();
    return { ok: false, reason: 'invalid' };
  }

  // Consumed — the caller still has to reset the password with this proof,
  // but the same OTP can't be replayed for a second reset.
  col.remove(record);
  db.saveDatabase();
  return { ok: true };
}
