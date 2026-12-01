import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { seedIfEmpty } from './seed';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'qizhi.db');

// 开发模式下 HMR 会重复执行模块，使用 globalThis 缓存连接避免重复打开
const globalForDb = globalThis as unknown as { __qizhiDb?: DatabaseSync };

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '公益项目',
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '机构动态',
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      is_headline INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (date('now', 'localtime')),
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // 轻量迁移：为早期版本 news 表补充 is_headline 列
  const newsCols = db.prepare(`PRAGMA table_info(news)`).all() as unknown as { name: string }[];
  if (!newsCols.some((c) => c.name === 'is_headline')) {
    db.exec(`ALTER TABLE news ADD COLUMN is_headline INTEGER NOT NULL DEFAULT 0`);
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__qizhiDb) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    // 生产构建时多个 worker 进程会并发初始化数据库，等待其它进程释放写锁，避免 database is locked (SQLITE_BUSY)
    db.exec('PRAGMA busy_timeout = 15000;');
    db.exec('PRAGMA journal_mode = WAL;');
    initSchema(db);
    seedIfEmpty(db);
    globalForDb.__qizhiDb = db;
  }
  return globalForDb.__qizhiDb;
}
