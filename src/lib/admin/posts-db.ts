import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

export interface PostRecord {
  $loki?: number;
  meta?: object;
  id: string;
  title: string;
  content: string;
  image: string | null;
  author: string;
  created_at: string;
  updated_at: string;
}

const DB_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'posts.db');

let _db: Loki | null = null;
let _col: Collection<PostRecord> | null = null;

function getDB(): { db: Loki; col: Collection<PostRecord> } {
  if (_db && _col) return { db: _db, col: _col };

  _db = new Loki(DB_PATH, {
    autosave: true,
    autosaveInterval: 2000,
    autoload: true,
    autoloadCallback: () => {
      _col = _db!.getCollection<PostRecord>('posts');
      if (!_col) {
        _col = _db!.addCollection<PostRecord>('posts', {
          indices: ['id'],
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

  _col = _db.getCollection<PostRecord>('posts');
  if (!_col) {
    _col = _db.addCollection<PostRecord>('posts', {
      indices: ['id'],
    });
  }

  return { db: _db, col: _col };
}

export function getAllPosts(): PostRecord[] {
  const { col } = getDB();
  return col.chain().simplesort('created_at', { desc: true }).data().map(stripLoki);
}

export function getPostById(id: string): PostRecord | null {
  const { col } = getDB();
  const r = col.findOne({ id });
  return r ? stripLoki(r) : null;
}

export function insertPost(post: Omit<PostRecord, '$loki' | 'meta'>): PostRecord {
  const { db, col } = getDB();
  const inserted = col.insert({ ...post }) as PostRecord;
  db.saveDatabase();
  return stripLoki(inserted);
}

export function deletePost(id: string): boolean {
  const { db, col } = getDB();
  const rec = col.findOne({ id });
  if (!rec) return false;
  col.remove(rec);
  db.saveDatabase();
  return true;
}

function stripLoki(r: PostRecord): PostRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { $loki, meta, ...clean } = r;
  return clean as PostRecord;
}
