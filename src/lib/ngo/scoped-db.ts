import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

export interface BaseRecord {
  $loki?: number;
  meta?: object;
  id: string;
  ngoId: string;
  created_at: string;
}

/**
 * Creates a small lokijs-backed collection scoped by `ngoId`, so every
 * tenant NGO (animal shelter, old age home, etc.) only ever sees its own
 * records while reusing the exact same storage + CRUD pattern.
 */
export function createScopedCollection<T extends BaseRecord>(fileName: string, collectionName: string) {
  const DB_PATH = path.join(DB_DIR, fileName);
  let _db: Loki | null = null;
  let _col: Collection<T> | null = null;

  function getDB(): { db: Loki; col: Collection<T> } {
    if (_db && _col) return { db: _db, col: _col };

    _db = new Loki(DB_PATH, {
      autosave: true,
      autosaveInterval: 2000,
      autoload: true,
      autoloadCallback: () => {
        _col = _db!.getCollection<T>(collectionName);
        if (!_col) {
          _col = _db!.addCollection<T>(collectionName, { indices: ['id', 'ngoId'] });
        }
      },
    });

    if (fs.existsSync(DB_PATH)) {
      try {
        _db.loadJSON(fs.readFileSync(DB_PATH, 'utf-8'));
      } catch {}
    }

    _col = _db.getCollection<T>(collectionName);
    if (!_col) {
      _col = _db.addCollection<T>(collectionName, { indices: ['id', 'ngoId'] });
    }

    return { db: _db, col: _col };
  }

  function stripLoki(r: T): T {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { $loki, meta, ...clean } = r;
    return clean as T;
  }

  return {
    getAllForNgo(ngoId: string): T[] {
      const { col } = getDB();
      return col
        .chain()
        .find({ ngoId } as any) // eslint-disable-line @typescript-eslint/no-explicit-any
        .simplesort('created_at', { desc: true })
        .data()
        .map(stripLoki);
    },
    getOne(ngoId: string, id: string): T | null {
      const { col } = getDB();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = col.findOne({ ngoId, id } as any);
      return r ? stripLoki(r) : null;
    },
    insert(record: Omit<T, '$loki' | 'meta'>): T {
      const { db, col } = getDB();
      const inserted = col.insert({ ...record } as T) as T;
      db.saveDatabase();
      return stripLoki(inserted);
    },
    remove(ngoId: string, id: string): boolean {
      const { db, col } = getDB();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec = col.findOne({ ngoId, id } as any);
      if (!rec) return false;
      col.remove(rec);
      db.saveDatabase();
      return true;
    },
  };
}
