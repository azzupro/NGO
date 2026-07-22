import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface DonationRecord {
  $loki?: number;
  meta?: object;
  id: string;
  donorName: string;
  amount: number;
  purpose: string | null;
  contact: string | null;
  donated_at: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'donations.db');

let _db: Loki | null = null;
let _col: Collection<DonationRecord> | null = null;

function getDB(): { db: Loki; col: Collection<DonationRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<DonationRecord>('donations');
      if (!_col) {
        _col = _db!.addCollection<DonationRecord>('donations', {
          indices: ['id'],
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

  _col = _db.getCollection<DonationRecord>('donations');
  if (!_col) {
    _col = _db.addCollection<DonationRecord>('donations', {
      indices: ['id'],
    });
  }

  return { db: _db, col: _col };
}

export function getAllDonations(): DonationRecord[] {
  const { col } = getDB();
  return col.chain().simplesort('donated_at', { desc: true }).data().map(stripLoki);
}

export function getDonationById(id: string): DonationRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function getTotalDonated(): number {
  const { col } = getDB();
  return col.data.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
}

export function insertDonation(
  donation: Omit<DonationRecord, '$loki' | 'meta'>
): DonationRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...donation }) as DonationRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function deleteDonation(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: DonationRecord): DonationRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as DonationRecord;
}
