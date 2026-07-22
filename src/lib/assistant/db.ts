import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface TaskRecord {
  $loki?: number;
  meta?: object;
  id: string;
  kind: 'reminder' | 'note';
  text: string;
  when: string | null;
  done: boolean;
  created_at: string;
  updated_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'assistant-tasks.db');

let _db: Loki | null = null;
let _col: Collection<TaskRecord> | null = null;

function getDB(): { db: Loki; col: Collection<TaskRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, { autosave: true, autosaveInterval: 2000 });

  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db.loadJSON(raw);
    } catch {
      // start fresh if the file is corrupt/empty
    }
  }

  _col = _db.getCollection<TaskRecord>('tasks');
  if (!_col) {
    _col = _db.addCollection<TaskRecord>('tasks', {
      indices: ['id', 'kind', 'done'],
    });
  }

  return { db: _db, col: _col };
}

export function listTasks(kind?: 'reminder' | 'note'): TaskRecord[] {
  const { col } = getDB();
  const query = kind ? { kind } : {};
  return col
    .chain()
    .find(query)
    .simplesort('created_at', { desc: true })
    .data()
    .map(stripLoki);
}

export function addTask(input: {
  kind: 'reminder' | 'note';
  text: string;
  when?: string | null;
}): TaskRecord {
  const { db, col } = getDB();
  const now = new Date().toISOString();
  const record: Omit<TaskRecord, '$loki' | 'meta'> = {
    id: `${input.kind}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: input.kind,
    text: input.text,
    when: input.when ?? null,
    done: false,
    created_at: now,
    updated_at: now,
  };
  const inserted = col.insert({ ...record }) as TaskRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function findTaskByText(query: string): TaskRecord | null {
  const { col } = getDB();
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  const all = col.find();
  const match = all.find((t) => t.text.toLowerCase().includes(needle));
  return match ? stripLoki(match) : null;
}

export function markTaskDone(id: string): TaskRecord | null {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return null;
  rec.done = true;
  rec.updated_at = new Date().toISOString();
  col.update(rec);
  db.saveDatabase();
  return stripLoki(rec);
}

export function deleteTask(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: TaskRecord): TaskRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as TaskRecord;
}
