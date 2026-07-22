import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

/**
 * Holds "pending" sign ups that have submitted the form but not yet verified
 * the OTP sent to their email. Once verified, the record here is consumed and
 * a real account is created in signups-db.
 */

export interface PendingSignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  passwordHash: string;
}

export interface SignupOtpRecord {
  $loki?: number;
  meta?: object;
  email: string;
  otpHash: string;
  payload: PendingSignupPayload;
  attempts: number;
  expiresAt: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'signup-otps.db');

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

let _db: Loki | null = null;
let _col: Collection<SignupOtpRecord> | null = null;

function getDB(): { db: Loki; col: Collection<SignupOtpRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, { autosave: true, autosaveInterval: 2000, autoload: false });

  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db.loadJSON(raw);
    } catch {}
  }

  _col = _db.getCollection<SignupOtpRecord>('signup_otps');
  if (!_col) {
    _col = _db.addCollection<SignupOtpRecord>('signup_otps', { indices: ['email'] });
  }

  return { db: _db, col: _col };
}

export function hashOtp(otp: string, email: string): string {
  const secret = process.env.SIGNUP_SALT || 'ngo-ai-assistant-signup-salt';
  return crypto.createHmac('sha256', secret).update(`${email.toLowerCase()}:${otp}`).digest('hex');
}

export function generateOtp(): string {
  // 6-digit numeric OTP, always zero-padded.
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Creates/overwrites the pending OTP challenge for an email and returns the plaintext OTP. */
export function createOtpChallenge(payload: PendingSignupPayload): string {
  const { db, col } = getDB();
  const email = payload.email.toLowerCase();
  const otp = generateOtp();
  const otpHash = hashOtp(otp, email);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS).toISOString();

  const existing = col.findOne({ email });
  if (existing) {
    existing.otpHash = otpHash;
    existing.payload = { ...payload, email };
    existing.attempts = 0;
    existing.expiresAt = expiresAt;
    existing.created_at = now.toISOString();
    col.update(existing);
  } else {
    col.insert({
      email,
      otpHash,
      payload: { ...payload, email },
      attempts: 0,
      expiresAt,
      created_at: now.toISOString(),
    });
  }

  db.saveDatabase();
  return otp;
}

export type VerifyOtpResult =
  | { ok: true; payload: PendingSignupPayload }
  | { ok: false; reason: 'not_found' | 'expired' | 'too_many_attempts' | 'invalid' };

export function verifyOtpChallenge(email: string, otp: string): VerifyOtpResult {
  const { db, col } = getDB();
  const normalizedEmail = email.toLowerCase();
  const record = col.findOne({ email: normalizedEmail });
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

  const expectedHash = hashOtp(otp, normalizedEmail);
  if (expectedHash !== record.otpHash) {
    record.attempts += 1;
    col.update(record);
    db.saveDatabase();
    return { ok: false, reason: 'invalid' };
  }

  const payload = record.payload;
  col.remove(record);
  db.saveDatabase();
  return { ok: true, payload };
}

export function getPendingSignup(email: string): SignupOtpRecord | null {
  const { col } = getDB();
  const r = col.findOne({ email: email.toLowerCase() });
  if (!r) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as SignupOtpRecord;
}

export function deletePendingSignup(email: string): void {
  const { db, col } = getDB();
  const r = col.findOne({ email: email.toLowerCase() });
  if (r) {
    col.remove(r);
    db.saveDatabase();
  }
}
