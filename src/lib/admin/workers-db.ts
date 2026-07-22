import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface WorkerRecord {
  $loki?: number;
  meta?: object;
  id: string;
  name: string;
  position: string;
  salary: number;
  photo: string | null;
  contact: string | null;
  joined_at: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'workers.db');

let _db: Loki | null = null;
let _col: Collection<WorkerRecord> | null = null;

function getDB(): { db: Loki; col: Collection<WorkerRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<WorkerRecord>('workers');
      if (!_col) {
        _col = _db!.addCollection<WorkerRecord>('workers', {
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

  _col = _db.getCollection<WorkerRecord>('workers');
  if (!_col) {
    _col = _db.addCollection<WorkerRecord>('workers', {
      indices: ['id'],
    });
  }

  return { db: _db, col: _col };
}

export function getAllWorkers(): WorkerRecord[] {
  const { col } = getDB();
  return col.chain().simplesort('created_at', { desc: true }).data().map(stripLoki);
}

export function getWorkerById(id: string): WorkerRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function insertWorker(
  worker: Omit<WorkerRecord, '$loki' | 'meta'>
): WorkerRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...worker }) as WorkerRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function deleteWorker(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: WorkerRecord): WorkerRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as WorkerRecord;
}
