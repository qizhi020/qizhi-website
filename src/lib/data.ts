import { getDb } from './db';
import { siteConfig } from './config';

/** 数据访问层：页面与 API 路由共用 */

export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image: string;
  is_featured: number;
  sort_order: number;
  created_at: string;
}

export interface NewsItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image: string;
  is_headline: number;
  published_at: string;
  created_at: string;
}

export interface Neighbor {
  slug: string;
  title: string;
}

/* ---------------- 项目 ---------------- */

export function listProjects(opts?: { featured?: boolean }): Project[] {
  const db = getDb();
  const sql = opts?.featured
    ? 'SELECT * FROM projects WHERE is_featured = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM projects ORDER BY sort_order ASC, id ASC';
  return db.prepare(sql).all() as unknown as Project[];
}

export function getProjectBySlug(slug: string): Project | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM projects WHERE slug = ?').get(slug);
  return (row as unknown as Project) ?? null;
}

export function getProjectNeighbors(slug: string): { prev: Neighbor | null; next: Neighbor | null } {
  const db = getDb();
  const prev = db
    .prepare(
      `SELECT slug, title FROM projects
       WHERE sort_order < (SELECT sort_order FROM projects WHERE slug = ?)
       ORDER BY sort_order DESC LIMIT 1`,
    )
    .get(slug) as unknown as Neighbor | undefined;
  const next = db
    .prepare(
      `SELECT slug, title FROM projects
       WHERE sort_order > (SELECT sort_order FROM projects WHERE slug = ?)
       ORDER BY sort_order ASC LIMIT 1`,
    )
    .get(slug) as unknown as Neighbor | undefined;
  return { prev: prev ?? null, next: next ?? null };
}

/* ---------------- 新闻 ---------------- */

export interface NewsQuery {
  page: number;
  pageSize: number;
  category?: string;
}

export function listNews(query: NewsQuery): { list: NewsItem[]; total: number } {
  const db = getDb();
  const { page, pageSize, category } = query;
  const where = category ? 'WHERE category = ?' : '';
  const params: string[] = category ? [category] : [];
  const totalRow = db
    .prepare(`SELECT COUNT(*) AS c FROM news ${where}`)
    .get(...params) as unknown as { c: number };
  const list = db
    .prepare(
      `SELECT * FROM news ${where}
       ORDER BY published_at DESC, id DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, (page - 1) * pageSize) as unknown as NewsItem[];
  return { list, total: totalRow.c };
}

/** 静态文章生成与 sitemap 共用的轻量新闻索引，不读取正文。 */
export function listNewsSeoEntries(): Pick<NewsItem, 'slug' | 'published_at' | 'created_at'>[] {
  const db = getDb();
  return db
    .prepare('SELECT slug, published_at, created_at FROM news ORDER BY published_at DESC, id DESC')
    .all() as unknown as Pick<NewsItem, 'slug' | 'published_at' | 'created_at'>[];
}

export function listLatestNews(limit: number): NewsItem[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM news ORDER BY published_at DESC, id DESC LIMIT ?')
    .all(limit) as unknown as NewsItem[];
}

/** 公益头条：is_headline = 1 的新闻，按发布日期倒序 */
export function listHeadlineNews(limit: number): NewsItem[] {
  const db = getDb();
  return db
    .prepare(
      'SELECT * FROM news WHERE is_headline = 1 ORDER BY published_at DESC, id DESC LIMIT ?',
    )
    .all(limit) as unknown as NewsItem[];
}

export function getNewsCategories(): string[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT DISTINCT category FROM news')
    .all() as unknown as { category: string }[];
  const cats = rows.map((r) => r.category);
  // 按配置的「活动花絮」分类顺序排序，未配置的排最后
  const order = siteConfig.activityCategories as readonly string[];
  return cats.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
}

export function getNewsBySlug(slug: string): NewsItem | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM news WHERE slug = ?').get(slug);
  return (row as unknown as NewsItem) ?? null;
}

export function getNewsNeighbors(slug: string): { prev: Neighbor | null; next: Neighbor | null } {
  const db = getDb();
  // prev = 发布时间更早的一条；next = 发布时间更晚的一条
  const prev = db
    .prepare(
      `SELECT slug, title FROM news
       WHERE published_at < (SELECT published_at FROM news WHERE slug = ?)
       ORDER BY published_at DESC, id DESC LIMIT 1`,
    )
    .get(slug) as unknown as Neighbor | undefined;
  const next = db
    .prepare(
      `SELECT slug, title FROM news
       WHERE published_at > (SELECT published_at FROM news WHERE slug = ?)
       ORDER BY published_at ASC, id ASC LIMIT 1`,
    )
    .get(slug) as unknown as Neighbor | undefined;
  return { prev: prev ?? null, next: next ?? null };
}

/* ---------------- 留言 ---------------- */

export function createMessage(input: { name: string; contact: string; content: string }): number {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO messages (name, contact, content) VALUES (?, ?, ?)')
    .run(input.name, input.contact, input.content);
  return Number(result.lastInsertRowid);
}

/* ---------------- 后台管理 CRUD ---------------- */

export interface ProjectInput {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image: string;
  is_featured: number;
  sort_order: number;
}

export interface NewsInput {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image: string;
  is_headline: number;
  published_at: string;
}

export interface Message {
  id: number;
  name: string;
  contact: string;
  content: string;
  created_at: string;
}

export function getProjectById(id: number): Project | null {
  const row = getDb().prepare('SELECT * FROM projects WHERE id = ?').get(id);
  return (row as unknown as Project) ?? null;
}

export function createProject(input: ProjectInput): number {
  const result = getDb()
    .prepare(
      `INSERT INTO projects (slug, title, category, summary, content, cover_image, is_featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(input.slug, input.title, input.category, input.summary, input.content, input.cover_image, input.is_featured, input.sort_order);
  return Number(result.lastInsertRowid);
}

export function updateProject(id: number, input: ProjectInput): void {
  getDb()
    .prepare(
      `UPDATE projects SET title = ?, category = ?, summary = ?, content = ?, cover_image = ?, is_featured = ?, sort_order = ?
       WHERE id = ?`,
    )
    .run(input.title, input.category, input.summary, input.content, input.cover_image, input.is_featured, input.sort_order, id);
}

export function deleteProject(id: number): void {
  getDb().prepare('DELETE FROM projects WHERE id = ?').run(id);
}

export function getNewsById(id: number): NewsItem | null {
  const row = getDb().prepare('SELECT * FROM news WHERE id = ?').get(id);
  return (row as unknown as NewsItem) ?? null;
}

export function createNews(input: NewsInput): number {
  const result = getDb()
    .prepare(
      `INSERT INTO news (slug, title, category, summary, content, cover_image, is_headline, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(input.slug, input.title, input.category, input.summary, input.content, input.cover_image, input.is_headline, input.published_at);
  return Number(result.lastInsertRowid);
}

export function updateNews(id: number, input: NewsInput): void {
  getDb()
    .prepare(
      `UPDATE news SET title = ?, category = ?, summary = ?, content = ?, cover_image = ?, is_headline = ?, published_at = ?
       WHERE id = ?`,
    )
    .run(input.title, input.category, input.summary, input.content, input.cover_image, input.is_headline, input.published_at, id);
}

export function deleteNews(id: number): void {
  getDb().prepare('DELETE FROM news WHERE id = ?').run(id);
}

export function listMessages(limit = 200): Message[] {
  return getDb()
    .prepare('SELECT * FROM messages ORDER BY id DESC LIMIT ?')
    .all(limit) as unknown as Message[];
}

export function deleteMessage(id: number): void {
  getDb().prepare('DELETE FROM messages WHERE id = ?').run(id);
}
