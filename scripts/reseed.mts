/**
 * 一次性重置脚本：为 news 表补列 + 清空项目/新闻并重新灌入种子数据
 * 运行: npx tsx scripts/reseed.mts
 */
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
const { seedIfEmpty } = await import(
  path.join(process.cwd(), 'src/lib/seed.ts')
);

const db = new DatabaseSync(path.join(process.cwd(), 'data', 'qizhi.db'));
db.exec('PRAGMA journal_mode = WAL;');

// 迁移：补充 is_headline 列（若不存在）
const cols = db.prepare('PRAGMA table_info(news)').all() as unknown as { name: string }[];
if (!cols.some((c) => c.name === 'is_headline')) {
  db.exec('ALTER TABLE news ADD COLUMN is_headline INTEGER NOT NULL DEFAULT 0');
  console.log('[migrate] added news.is_headline');
}

db.exec('DELETE FROM projects; DELETE FROM news;');
seedIfEmpty(db);
db.close();
console.log('reseed done');
