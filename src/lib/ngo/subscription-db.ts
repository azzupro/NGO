import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface SubscriptionRecord {
  $loki?: number;
  meta?: object;
  id: string;
  ownerEmail: string;
  planId: 'monthly' | 'yearly';
  amount: number;
  status: SubscriptionStatus;
  txnId: string | null;
  startedAt: string;
  expiresAt: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'ngo-subscriptions.db');

let _db: Loki | null = null;
let _col: Collection<SubscriptionRecord> | null = null;

function getDB(): { db: Loki; col: Collection<SubscriptionRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<SubscriptionRecord>('ngo_subscriptions');
      if (!_col) {
        _col = _db!.addCollection<SubscriptionRecord>('ngo_subscriptions', {
          indices: ['id', 'ownerEmail', 'status'],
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

  _col = _db.getCollection<SubscriptionRecord>('ngo_subscriptions');
  if (!_col) {
    _col = _db.addCollection<SubscriptionRecord>('ngo_subscriptions', {
      indices: ['id', 'ownerEmail', 'status'],
    });
  }

  return { db: _db, col: _col };
}

function stripLoki(r: SubscriptionRecord): SubscriptionRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as SubscriptionRecord;
}

export function getSubscriptionsByOwner(ownerEmail: string): SubscriptionRecord[] {
  const { col } = getDB();
  return col
    .chain()
    .find({ ownerEmail: ownerEmail.toLowerCase() })
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripLoki);
}

/** Returns the currently active (unexpired) subscription for an owner, if any. */
export function getActiveSubscription(ownerEmail: string): SubscriptionRecord | null {
  const now = Date.now();
  const subs = getSubscriptionsByOwner(ownerEmail);
  return (
    subs.find(
      (s) => s.status === 'active' && new Date(s.expiresAt).getTime() > now
    ) || null
  );
}

export function createSubscription(
  record: Omit<SubscriptionRecord, '$loki' | 'meta'>
): SubscriptionRecord {
  const { db, col } = getDB();
  const inserted = col.insert({
    ...record,
    ownerEmail: record.ownerEmail.toLowerCase(),
  }) as SubscriptionRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}
