import Loki from "lokijs";
import path from "path";
import fs from "fs";

export interface TxnRecord {
  $loki?: number;
  meta?: object;
  id: string;
  amount: number;
  description: string;
  method: "upi" | "card" | "bank";
  status: "success" | "failed" | "pending";
  payee: string;
  created_at: string;
  updated_at: string;
}

const DB_DIR = path.join(process.cwd(), ".data");
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, "transactions.db");

let _db: Loki | null = null;
let _col: Collection<TxnRecord> | null = null;

function getDB(): { db: Loki; col: Collection<TxnRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<TxnRecord>("transactions");
      if (!_col) {
        _col = _db!.addCollection<TxnRecord>("transactions", {
          indices: ["id", "status", "method"],
        });
      }
    },
  });

  // Synchronous init fallback
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      _db.loadJSON(raw);
    } catch {}
  }

  _col = _db.getCollection<TxnRecord>("transactions");
  if (!_col) {
    _col = _db.addCollection<TxnRecord>("transactions", {
      indices: ["id", "status", "method"],
    });
  }

  return { db: _db, col: _col };
}

export function getAllTransactions(): TxnRecord[] {
  const { col } = getDB();
  return col
    .chain()
    .simplesort("created_at", { desc: true })
    .data()
    .map(stripLoki);
}

export function getTransactionById(id: string): TxnRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function insertTransaction(txn: Omit<TxnRecord, "$loki" | "meta">): TxnRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...txn }) as TxnRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function updateTransactionStatus(
  id: string,
  status: TxnRecord["status"]
): TxnRecord | null {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return null;
  rec.status = status;
  rec.updated_at = new Date().toISOString();
  col.update(rec);
  db.saveDatabase();
  return stripLoki(rec);
}

export function getStats() {
  const { col } = getDB();
  const all = col.find();
  const total = all.length;
  const success = all.filter((t) => t.status === "success").length;
  const failed = all.filter((t) => t.status === "failed").length;
  const pending = all.filter((t) => t.status === "pending").length;
  const revenue = all
    .filter((t) => t.status === "success")
    .reduce((s, t) => s + t.amount, 0);
  const byMethod = {
    upi: all.filter((t) => t.method === "upi").length,
    card: all.filter((t) => t.method === "card").length,
    bank: all.filter((t) => t.method === "bank").length,
  };
  return { total, success, failed, pending, revenue, byMethod };
}

function stripLoki(r: TxnRecord): TxnRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as TxnRecord;
}
