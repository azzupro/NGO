import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface ResidentRecord {
  $loki?: number;
  meta?: object;
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  guardianContact: string | null;
  admissionDate: string | null;
  details: string | null;
  photo: string | null;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'residents.db');

let _db: Loki | null = null;
let _col: Collection<ResidentRecord> | null = null;

function getDB(): { db: Loki; col: Collection<ResidentRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<ResidentRecord>('residents');
      if (!_col) {
        _col = _db!.addCollection<ResidentRecord>('residents', {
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

  _col = _db.getCollection<ResidentRecord>('residents');
  if (!_col) {
    _col = _db.addCollection<ResidentRecord>('residents', {
      indices: ['id'],
    });
  }

  return { db: _db, col: _col };
}

export function getAllResidents(): ResidentRecord[] {
  const { col } = getDB();
  return col.chain().simplesort('created_at', { desc: true }).data().map(stripLoki);
}

export function getResidentById(id: string): ResidentRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function insertResident(
  resident: Omit<ResidentRecord, '$loki' | 'meta'>
): ResidentRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...resident }) as ResidentRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function deleteResident(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: ResidentRecord): ResidentRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as ResidentRecord;
}
