/**
 * 将 export-gongyi-content.mts 生成的 zip 包导入齐志公益网新闻库。
 *
 * - 文章写入 news 表，slug 固定为 gongyi-<tid>，已存在则跳过（可重复执行）
 * - 图片解包到 public/images/gongyi020/content/，与正文引用路径一致
 * - 分类：栏目名与新闻分类一致时沿用（如「护苗计划」「志愿活动」），否则用 --category
 *
 * 用法：
 *   npx tsx scripts/import-gongyi-content.mts                          # 预览，不写库
 *   npx tsx scripts/import-gongyi-content.mts --apply                  # 正式导入
 *   npx tsx scripts/import-gongyi-content.mts --zip /tmp/pack.zip --category 志愿活动 --apply
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { unzipSync, strFromU8 } from 'fflate';

interface ImportedArticle {
  tid: string;
  sourceUrl: string;
  title: string;
  forum: string;
  publishedAt: string;
  summary: string;
  content: string;
  coverImage: string;
  images: { file: string; publicPath: string }[];
}

const argv = process.argv.slice(2);
const getArg = (name: string, fallback: string): string => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const apply = argv.includes('--apply');
const zipPath = path.resolve(getArg('zip', 'exports/gongyi020-content.zip'));
const fallbackCategory = getArg('category', '志愿活动');
const limit = Number(getArg('limit', '0'));

const categories: readonly string[] = ['护苗计划', '齐宝和志宝', '媒体报道', '志愿活动', '关于我们'];

const entries = unzipSync(await readFile(zipPath));
const articleKeys = Object.keys(entries)
  .filter((k) => /^articles\/\d+\.json$/.test(k))
  .sort((a, b) => Number(b.match(/\d+/)![0]) - Number(a.match(/\d+/)![0]));

if (articleKeys.length === 0) {
  console.error('压缩包内没有 articles/*.json，请确认是导出工具生成的包');
  process.exit(1);
}

const db = new DatabaseSync(path.join(process.cwd(), 'data', 'qizhi.db'));
db.exec('PRAGMA busy_timeout = 15000;');
const existsStmt = db.prepare('SELECT id FROM news WHERE slug = ?');
const insertStmt = db.prepare(
  `INSERT INTO news (slug, title, summary, content, cover_image, category, is_headline, published_at)
   VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
);

let created = 0;
let skipped = 0;
let imageCount = 0;
let processed = 0;

for (const key of articleKeys) {
  if (limit > 0 && processed >= limit) break;
  processed++;
  const article = JSON.parse(strFromU8(entries[key])) as ImportedArticle;
  const slug = `gongyi-${article.tid}`;
  const category = categories.includes(article.forum) ? article.forum : fallbackCategory;
  const existing = existsStmt.get(slug);
  if (existing) {
    skipped++;
    console.log(`跳过（已存在）${slug} ${article.title}`);
    continue;
  }

  console.log(`${apply ? '导入' : '预览'} [${article.publishedAt}] [${category}] ${article.title}`);
  console.log(`   来源 ${article.sourceUrl}，图片 ${article.images.length} 张，封面 ${article.coverImage}`);

  if (apply) {
    for (const img of article.images) {
      const bin = entries[img.file];
      if (!bin) continue;
      const dest = path.resolve('public' + img.publicPath);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, bin);
      imageCount++;
    }
    insertStmt.run(
      slug,
      article.title,
      article.summary,
      article.content,
      article.coverImage,
      category,
      /^\d{4}-\d{2}-\d{2}$/.test(article.publishedAt) ? article.publishedAt : new Date().toISOString().slice(0, 10),
    );
    created++;
  }
}

console.log(`\n${apply ? '导入完成' : '预览完成（未写入，加 --apply 正式导入）'}`);
console.log(`新增 ${apply ? created : articleKeys.length - skipped} 篇候选，跳过已存在 ${skipped} 篇，写入图片 ${imageCount} 张`);
if (apply) console.log('前台为动态渲染，文章即刻可见，可在后台「新闻动态」中调整分类/日期/头条。');
