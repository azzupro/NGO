import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';
import { hashPassword as hashPasswordScrypt } from '@/lib/security/password';
import type { NgoCategory } from './categories';

export type NgoStatus = 'pending' | 'approved' | 'rejected';

export interface NgoDocument {
  key: string;
  label: string;
  originalName: string;
  url: string; // public path, e.g. /uploads/ngo-documents/{id}/file.pdf
}

export interface NgoRecord {
  $loki?: number;
  meta?: object;
  id: string;
  ownerEmail: string; // the person managing this business account (may differ from NGO contact email)
  slug: string | null; // assigned once approved
  ngoName: string;
  category: NgoCategory;
  registrationNumber: string;
  yearEstablished: string | null;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  website: string | null;
  description: string;
  documents: NgoDocument[];
  passwordHash: string;
  status: NgoStatus;
  reviewNote: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export type PublicNgoRecord = Omit<NgoRecord, 'passwordHash'>;

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'ngo-registrations.db');

let _db: Loki | null = null;
let _col: Collection<NgoRecord> | null = null;

function getDB(): { db: Loki; col: Collection<NgoRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<NgoRecord>('ngos');
      if (!_col) {
        _col = _db!.addCollection<NgoRecord>('ngos', {
          indices: ['id', 'email', 'slug', 'status', 'ownerEmail'],
        });
      }
    },
  });

  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db.loadJSON(raw);
    } catch {}
  }

  _col = _db.getCollection<NgoRecord>('ngos');
  if (!_col) {
    _col = _db.addCollection<NgoRecord>('ngos', {
      indices: ['id', 'email', 'slug', 'status', 'ownerEmail'],
    });
  }

  return { db: _db, col: _col };
}

/** Hashes an NGO account password with scrypt + a random per-password salt. */
export function hashPassword(password: string): string {
  return hashPasswordScrypt(password);
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
}

export function getAllNgos(status?: NgoStatus): PublicNgoRecord[] {
  const { col } = getDB();
  const query = status ? { status } : {};
  return col
    .chain()
    .find(query)
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripSensitive);
}

export function getNgoById(id: string): NgoRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function getNgoByEmail(email: string): NgoRecord | null {
  const { col } = getDB();
  const r = col.findOne({ email: email.toLowerCase() });
  return r ? stripLoki(r) : null;
}

export function getNgoBySlug(slug: string): NgoRecord | null {
  const { col } = getDB();
  const r = col.findOne({ slug });
  return r ? stripLoki(r) : null;
}

/** All business accounts owned by a person, excluding rejected applications.
 * Used for subscription/eligibility counting — rejected applications should
 * never count against a person's free/paid account allowance. */
export function getNgosByOwner(ownerEmail: string): PublicNgoRecord[] {
  const { col } = getDB();
  return col
    .chain()
    .find({ ownerEmail: ownerEmail.toLowerCase(), status: { $ne: 'rejected' } })
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripSensitive);
}

/** Every registration owned by a person, including rejected ones — used for
 * the member dashboard's "My NGOs" list so a rejected application (and its
 * reviewer note) is still visible to the person who submitted it. */
export function getNgoHistoryByOwner(ownerEmail: string): PublicNgoRecord[] {
  const { col } = getDB();
  return col
    .chain()
    .find({ ownerEmail: ownerEmail.toLowerCase() })
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripSensitive);
}

/** Number of business accounts (pending or approved) already created by this owner. */
export function countNgosByOwner(ownerEmail: string): number {
  return getNgosByOwner(ownerEmail).length;
}

export function insertNgo(
  record: Omit<NgoRecord, '$loki' | 'meta'>
): PublicNgoRecord {
  const { db, col } = getDB();
  const inserted = col.insert({
    ...record,
    email: record.email.toLowerCase(),
    ownerEmail: record.ownerEmail.toLowerCase(),
  }) as NgoRecord;
  db.saveDatabase();
  return stripSensitive(stripLoki(inserted));
}

export function updateNgoStatus(
  id: string,
  status: NgoStatus,
  reviewNote: string | null
): PublicNgoRecord | null {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return null;

  rec.status = status;
  rec.reviewNote = reviewNote;
  rec.reviewed_at = new Date().toISOString();

  if (status === 'approved' && !rec.slug) {
    const base = slugify(rec.ngoName) || 'ngo';
    let candidate = base;
    let n = 1;
    while (col.findOne({ slug: candidate })) {
      candidate = `${base}-${n++}`;
    }
    rec.slug = candidate;
  }

  col.update(rec);
  db.saveDatabase();
  return stripSensitive(stripLoki(rec));
}

/** Overwrites the stored password hash — used by password reset and by the
 * one-time upgrade of legacy password hashes to scrypt on successful login. */
export function updateNgoPasswordHash(id: string, passwordHash: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  rec.passwordHash = passwordHash;
  col.update(rec);
  db.saveDatabase();
  return true;
}

export function deleteNgo(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: NgoRecord): NgoRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as NgoRecord;
}

function stripSensitive(r: NgoRecord): PublicNgoRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...clean } = stripLoki(r);
  return clean;
}
