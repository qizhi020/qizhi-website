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
 *   npx tsx scripts/import-gongyi-content.mts --attachments /opt/gongyi-attachments --apply
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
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
  images: { file?: string; publicPath: string; source?: string }[];
}

const argv = process.argv.slice(2);
const getArg = (name: string, fallback: string): string => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const apply = argv.includes('--apply');
const zipPath = path.resolve(getArg('zip', 'exports/gongyi020-content.zip'));
const attachmentsArg = getArg('attachments', '');
const attachmentsRoot = attachmentsArg ? path.resolve(attachmentsArg) : '';
const fallbackCategory = getArg('category', '志愿活动');
const limit = Number(getArg('limit', '0'));
const maxImageBytes = 25 * 1024 * 1024;

const categories: readonly string[] = ['护苗计划', '齐宝和志宝', '媒体报道', '志愿活动', '关于我们'];
const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

if (attachmentsRoot) {
  try {
    const info = await stat(attachmentsRoot);
    if (!info.isDirectory()) throw new Error('不是目录');
  } catch {
    console.error(`本地附件目录不存在或不可读：${attachmentsRoot}`);
    process.exit(1);
  }
  console.log(`本地附件目录 ${attachmentsRoot}（存在时优先读取，缺失再联网）`);
}

/** 将原站 /data/attachment/ 后的路径安全映射到本地上传目录。 */
function localAttachmentPath(source: string): string | null {
  if (!attachmentsRoot) return null;
  try {
    const url = new URL(source);
    if (!['gongyi020.com', 'www.gongyi020.com'].includes(url.hostname)) return null;
    const prefix = '/data/attachment/';
    if (!url.pathname.startsWith(prefix)) return null;
    const relative = decodeURIComponent(url.pathname.slice(prefix.length));
    const resolved = path.resolve(attachmentsRoot, relative);
    const fromRoot = path.relative(attachmentsRoot, resolved);
    if (!fromRoot || fromRoot === '..' || fromRoot.startsWith(`..${path.sep}`) || path.isAbsolute(fromRoot)) return null;
    return resolved;
  } catch {
    return null;
  }
}

async function readLocalImage(source: string): Promise<Uint8Array | undefined> {
  const filePath = localAttachmentPath(source);
  if (!filePath) return undefined;
  try {
    const info = await stat(filePath);
    if (!info.isFile() || info.size <= 0 || info.size > maxImageBytes) return undefined;
    return new Uint8Array(await readFile(filePath));
  } catch {
    return undefined;
  }
}

/** 顺序下载并限速；网络错误、429 和 5xx 最多尝试 3 次，404/403 等明确错误不反复请求。 */
async function downloadImage(url: string): Promise<Uint8Array> {
  let lastError = new Error('图片下载失败');
  for (let attempt = 0; attempt < 3; attempt++) {
    let res: Response | null = null;
    try {
      res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://www.gongyi020.com/' },
        signal: AbortSignal.timeout(25000),
      });
    } catch (e) {
      lastError = e as Error;
    }
    if (!res) {
      if (attempt < 2) { await delay(1200 * (attempt + 1)); continue; }
      break;
    }
    if (!res.ok) {
      lastError = new Error(`HTTP ${res.status}`);
      if ((res.status === 429 || res.status >= 500) && attempt < 2) {
        await delay(1200 * (attempt + 1));
        continue;
      }
      break;
    }
    const len = Number(res.headers.get('content-length') || 0);
    if (len > maxImageBytes) { lastError = new Error('超过 25MB，跳过'); break; }
    const bin = new Uint8Array(await res.arrayBuffer());
    if (bin.length > maxImageBytes) { lastError = new Error('超过 25MB，跳过'); break; }
    return bin;
  }
  throw lastError;
}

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
let localImageCount = 0;
let networkImageCount = 0;
let processed = 0;

for (const key of articleKeys) {
  const article = JSON.parse(strFromU8(entries[key])) as ImportedArticle;
  const slug = `gongyi-${article.tid}`;
  const category = categories.includes(article.forum) ? article.forum : fallbackCategory;
  const existing = existsStmt.get(slug);
  if (existing) {
    skipped++;
    console.log(`跳过（已存在）${slug} ${article.title}`);
    continue;
  }
  // 已存在的文章不占批次额度，因此同一个大包可用 --limit 100 --apply 反复分批导入。
  if (limit > 0 && processed >= limit) break;
  processed++;

  console.log(`${apply ? '导入' : '预览'} [${article.publishedAt}] [${category}] ${article.title}`);
  console.log(`   来源 ${article.sourceUrl}，图片 ${article.images.length} 张，封面 ${article.coverImage}`);

  if (apply) {
    const saved = new Set<string>();
    for (const img of article.images) {
      let fromLocal = false;
      let fromNetwork = false;
      try {
        let bin: Uint8Array | undefined = img.file ? entries[img.file] : undefined;
        if (!bin && img.source) {
          bin = await readLocalImage(img.source);
          fromLocal = Boolean(bin);
        }
        if (!bin && img.source) {
          fromNetwork = true;
          bin = await downloadImage(img.source);
        }
        if (!bin || !bin.length) continue;
        const dest = path.resolve('public' + img.publicPath);
        await mkdir(path.dirname(dest), { recursive: true });
        await writeFile(dest, bin);
        saved.add(img.publicPath);
        imageCount++;
        if (fromLocal) localImageCount++;
        if (fromNetwork) networkImageCount++;
      } catch (e) {
        console.log(`   图片失败 ${img.source || img.file}: ${(e as Error).message}`);
      } finally {
        if (fromNetwork) await delay(500);
      }
    }
    const cover = saved.has(article.coverImage)
      ? article.coverImage
      : ([...saved][0] || '/images/news/news-1.jpg');
    // 移除下载失败的图片行，避免前台裂图
    const finalContent = article.content
      .split('\n')
      .filter((line) => {
        const m = line.match(/^!\[[^\]]*\]\(([^)]+)\)\s*$/);
        return !m || saved.has(m[1]);
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');
    insertStmt.run(
      slug,
      article.title,
      article.summary,
      finalContent,
      cover,
      category,
      /^\d{4}-\d{2}-\d{2}$/.test(article.publishedAt) ? article.publishedAt : new Date().toISOString().slice(0, 10),
    );
    created++;
  }
}

console.log(`\n${apply ? '导入完成' : '预览完成（未写入，加 --apply 正式导入）'}`);
console.log(`新增 ${apply ? created : processed} 篇候选，跳过已存在 ${skipped} 篇，写入图片 ${imageCount} 张`);
if (apply) {
  console.log(`图片读取：本地附件 ${localImageCount} 张，联网下载 ${networkImageCount} 张`);
  console.log('新文章首次访问时自动生成静态页，可在后台「新闻动态」中调整分类/日期/头条。');
}
