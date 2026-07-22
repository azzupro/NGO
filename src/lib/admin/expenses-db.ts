import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface ExpenseRecord {
  $loki?: number;
  meta?: object;
  id: string;
  title: string;
  amount: number;
  category: string | null;
  notes: string | null;
  spent_at: string;
  created_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'expenses.db');

let _db: Loki | null = null;
let _col: Collection<ExpenseRecord> | null = null;

function getDB(): { db: Loki; col: Collection<ExpenseRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<ExpenseRecord>('expenses');
      if (!_col) {
        _col = _db!.addCollection<ExpenseRecord>('expenses', {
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

  _col = _db.getCollection<ExpenseRecord>('expenses');
  if (!_col) {
    _col = _db.addCollection<ExpenseRecord>('expenses', {
      indices: ['id'],
    });
  }

  return { db: _db, col: _col };
}

export function getAllExpenses(): ExpenseRecord[] {
  const { col } = getDB();
  return col.chain().simplesort('spent_at', { desc: true }).data().map(stripLoki);
}

export function getExpenseById(id: string): ExpenseRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function getTotalExpenses(): number {
  const { col } = getDB();
  return col.data.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function insertExpense(
  expense: Omit<ExpenseRecord, '$loki' | 'meta'>
): ExpenseRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...expense }) as ExpenseRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function deleteExpense(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: ExpenseRecord): ExpenseRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as ExpenseRecord;
}
