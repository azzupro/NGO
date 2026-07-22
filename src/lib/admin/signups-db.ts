import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';
import { hashPassword as hashPasswordScrypt } from '@/lib/security/password';

export type MemberStatus = 'pending' | 'approved' | 'rejected';

export interface SignupRecord {
  $loki?: number;
  meta?: object;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  avatar: string | null;
  passwordHash: string;
  status: MemberStatus;
  emailVerified: boolean;
  reviewNote: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export type PublicSignupRecord = Omit<SignupRecord, 'passwordHash'>;

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'signups.db');

let _db: Loki | null = null;
let _col: Collection<SignupRecord> | null = null;

function getDB(): { db: Loki; col: Collection<SignupRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<SignupRecord>('signups');
      if (!_col) {
        _col = _db!.addCollection<SignupRecord>('signups', {
          indices: ['id', 'email'],
        });
      }
    },
  });

  // Synchronous init fallback
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db.loadJSON(raw);
    } catch {}
  }

  _col = _db.getCollection<SignupRecord>('signups');
  if (!_col) {
    _col = _db.addCollection<SignupRecord>('signups', {
      indices: ['id', 'email'],
    });
  }

  return { db: _db, col: _col };
}

/**
 * Hashes a member password with scrypt + a random per-password salt (see
 * `@/lib/security/password`). Previously this used a single static HMAC
 * salt shared by every account, which is much weaker (no per-user salt, and
 * the secret doubles as a single point of failure).
 */
export function hashPassword(password: string): string {
  return hashPasswordScrypt(password);
}

export function getAllSignups(status?: MemberStatus): PublicSignupRecord[] {
  const { col } = getDB();
  const query = status ? { status } : {};
  return col
    .chain()
    .find(query)
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripSensitive);
}

export function getSignupById(id: string): SignupRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function getSignupByEmail(email: string): SignupRecord | null {
  const { col } = getDB();
  const r = col.findOne({ email: email.toLowerCase() });
  return r ? stripLoki(r) : null;
}

export function insertSignup(
  signup: Omit<SignupRecord, '$loki' | 'meta'>
): PublicSignupRecord {
  const { db, col } = getDB();
  const inserted = col.insert({
    ...signup,
    email: signup.email.toLowerCase(),
  }) as SignupRecord;
  db.saveDatabase();
  return stripSensitive(stripLoki(inserted));
}

export function updateSignupStatus(
  id: string,
  status: MemberStatus,
  reviewNote: string | null
): PublicSignupRecord | null {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return null;

  rec.status = status;
  rec.reviewNote = reviewNote;
  rec.reviewed_at = new Date().toISOString();

  col.update(rec);
  db.saveDatabase();
  return stripSensitive(stripLoki(rec));
}

export interface SignupProfileUpdate {
  firstName?: string;
  lastName?: string;
  phone?: string | null;
  address?: string | null;
  avatar?: string | null;
}

export function updateSignupProfile(
  id: string,
  updates: SignupProfileUpdate
): PublicSignupRecord | null {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return null;

  if (updates.firstName !== undefined) rec.firstName = updates.firstName;
  if (updates.lastName !== undefined) rec.lastName = updates.lastName;
  if (updates.phone !== undefined) rec.phone = updates.phone;
  if (updates.address !== undefined) rec.address = updates.address;
  if (updates.avatar !== undefined) rec.avatar = updates.avatar;

  col.update(rec);
  db.saveDatabase();
  return stripSensitive(stripLoki(rec));
}

/** Overwrites the stored password hash — used by password reset and by the
 * one-time upgrade of legacy password hashes to scrypt on successful login. */
export function updateSignupPasswordHash(id: string, passwordHash: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  rec.passwordHash = passwordHash;
  col.update(rec);
  db.saveDatabase();
  return true;
}

export function deleteSignup(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: SignupRecord): SignupRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as SignupRecord;
}

function stripSensitive(r: SignupRecord): PublicSignupRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...clean } = stripLoki(r);
  return clean;
}
