/**
 * 广州公益网（gongyi020.com，Discuz）内容导出工具。
 *
 * 抓取公开栏目与帖子，正文转为齐志公益网轻量标记格式，配图一并下载，
 * 最终生成 zip 压缩包（articles/*.json + images/* + manifest.json）。
 *
 * 用法：
 *   npx tsx scripts/export-gongyi-content.mts                      # 默认 100 篇
 *   npx tsx scripts/export-gongyi-content.mts --max 20 --forum-pages 2
 *   npx tsx scripts/export-gongyi-content.mts --max 2 --out /tmp/sample.zip --delay 300
 *
 * 注意：仅导出你有权使用的内容；频率默认 800ms/篇，请勿对源站造成压力。
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { strToU8, zipSync } from 'fflate';

const BASE = 'https://www.gongyi020.com';

interface Args {
  max: number;
  forumPages: number;
  out: string;
  delay: number;
  imagesPerArticle: number;
}

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const get = (name: string, fallback: number | string): string => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : String(fallback);
  };
  return {
    max: Number(get('max', 100)),
    forumPages: Number(get('forum-pages', 1)),
    out: get('out', 'exports/gongyi020-content.zip'),
    delay: Number(get('delay', 800)),
    imagesPerArticle: Number(get('images-per-article', 12)),
  };
}

const args = parseArgs();

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; QizhiContentExport/1.0)', Referer: `${BASE}/` },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const buf = await res.arrayBuffer();
  const head = Buffer.from(buf.slice(0, 2000)).toString('latin1');
  const charset = /charset=["']?([\w-]+)/i.exec(head)?.[1]?.toLowerCase() || 'utf-8';
  return new TextDecoder(charset === 'gb2312' ? 'gbk' : charset).decode(buf);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Discuz 发表于 xxx → YYYY-MM-DD */
function parseDate(raw: string): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const exact = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
  if (exact) return `${exact[1]}-${pad(Number(exact[2]))}-${pad(Number(exact[3]))}`;
  if (raw.includes('前天')) return fmt(new Date(now.getTime() - 2 * 86400000));
  if (raw.includes('昨天')) return fmt(new Date(now.getTime() - 86400000));
  return fmt(now);
}

interface ArticleImage {
  source: string;
  /** zip 内路径 & 导入后 public 下的相对路径（/images/gongyi020/content/...） */
  file: string;
  publicPath: string;
}

interface Article {
  tid: string;
  sourceUrl: string;
  title: string;
  forum: string;
  publishedAt: string;
  summary: string;
  content: string;
  coverImage: string;
  images: ArticleImage[];
}

const zipFiles: Record<string, Uint8Array> = {};
const failures: { url: string; reason: string }[] = [];

/** 下载正文图片，返回站内 public 路径 */
async function downloadImage(rawUrl: string, tid: string, index: number): Promise<ArticleImage | null> {
  try {
    const u = new URL(rawUrl, BASE);
    if (!/(^|\.)gongyi020\.com$/.test(u.host)) return null;
    const res = await fetch(u.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0', Referer: `${BASE}/` },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length < 300) return null;
    const ext = (path.extname(u.pathname).toLowerCase().match(/^\.(jpe?g|png|gif|webp)$/)?.[0]) || '.jpg';
    const file = `images/${tid}/${String(index).padStart(2, '0')}${ext}`;
    zipFiles[file] = buf;
    return { source: u.toString(), file, publicPath: `/images/gongyi020/content/${tid}/${String(index).padStart(2, '0')}${ext}` };
  } catch (err) {
    failures.push({ url: rawUrl, reason: (err as Error).message });
    return null;
  }
}

/** 把帖子正文 DOM 序列化为轻量标记文本，图片转为 ![](publicPath) 行 */
async function serializePost(
  $: cheerio.CheerioAPI,
  root: cheerio.Cheerio<any>,
  tid: string,
  images: ArticleImage[],
  imagesPerArticle: number,
): Promise<string> {
  let out = '';
  const walk = async (el: any): Promise<void> => {
    if (el.type === 'text') {
      out += $(el).text();
      return;
    }
    if (el.type !== 'tag') return;
    const name = (el.tagName || '').toLowerCase();
    if (name === 'script' || name === 'style') return;
    if (name === 'br') {
      out += '\n';
      return;
    }
    if (name === 'img') {
      const src = $(el).attr('file') || $(el).attr('zoomfile') || $(el).attr('src') || '';
      const alt = $(el).attr('alt') || '配图';
      if (src && /data\/attachment\/forum|img\.gongyi020\.com/.test(src) && images.length < imagesPerArticle) {
        const img = await downloadImage(src, tid, images.length + 1);
        if (img) {
          images.push(img);
          out += `\n![${alt}](${img.publicPath})\n`;
        }
      }
      return;
    }
    for (const child of el.children || []) await walk(child);
    if (['p', 'div', 'section', 'h1', 'h2', 'h3', 'h4', 'li', 'tr', 'blockquote'].includes(name)) out += '\n';
  };
  for (const child of root[0]?.children || []) await walk(child);
  // 清理：压缩空行、去掉 Discuz 残留
  return out
    .replace(/\r/g, '')
    .replace(/\*\*/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => !/^(收藏|分享|回复|举报|电梯直达|楼主|只看该作者)/.test(l))
    .join('\n')
    .trim();
}

async function exportArticle(tid: string, url: string, forumHint: string): Promise<Article> {
  const html = await fetchHtml(url);
  const $ = cheerio.load(html);
  const title = ($('#thread_subject').first().text() || $('h1').first().text() || $('title').text().split(' - ')[0]).trim();
  const post = $('td.t_f').first();
  if (!title || !post.length) throw new Error('未找到标题或正文（可能是无权限页面）');
  const forum = forumHint || $('.z a[href*="forum-"]').first().text().trim() || '未分类';
  const dateText = $('div.authi em').first().text() || $('em[id^="authorposton"]').first().text();
  const images: ArticleImage[] = [];
  const content = await serializePost($, post, tid, images, args.imagesPerArticle);
  const plainLines = content.split('\n').filter((l) => l && !l.startsWith('!['));
  const summary = (plainLines.find((l) => l.length >= 20) || title).slice(0, 120);
  return {
    tid,
    sourceUrl: url,
    title: title.slice(0, 120),
    forum,
    publishedAt: parseDate(dateText),
    summary,
    content,
    coverImage: images[0]?.publicPath || '/images/news/news-1.jpg',
    images,
  };
}

async function main() {
  console.log(`开始导出：最多 ${args.max} 篇，栏目翻页 ${args.forumPages}，输出 ${args.out}`);
  const home = await fetchHtml(`${BASE}/`);
  const $home = cheerio.load(home);
  const forumIds = new Set<string>();
  const threads = new Map<string, { url: string; forum: string }>();
  $home('a[href]').each((_, el) => {
    const href = $home(el).attr('href') || '';
    const f = /forum-(\d+)-\d+\.html/.exec(href);
    if (f) forumIds.add(f[1]);
    const t = /thread-(\d+)-\d+-\d+\.html/.exec(href);
    if (t && !threads.has(t[1])) threads.set(t[1], { url: `${BASE}/thread-${t[1]}-1-1.html`, forum: '' });
  });
  console.log(`首页发现栏目 ${forumIds.size} 个、文章 ${threads.size} 篇`);

  for (const fid of forumIds) {
    for (let page = 1; page <= args.forumPages; page++) {
      const url = `${BASE}/forum-${fid}-${page}.html`;
      try {
        const html = await fetchHtml(url);
        const $ = cheerio.load(html);
        const forumName = ($('h1').first().text() || $('title').text().split(' - ')[0] || '').trim();
        let count = 0;
        $('a[href*="thread-"]').each((_, el) => {
          const href = $(el).attr('href') || '';
          const t = /thread-(\d+)-\d+-\d+\.html/.exec(href);
          if (t && !threads.has(t[1])) {
            threads.set(t[1], { url: `${BASE}/thread-${t[1]}-1-1.html`, forum: forumName });
            count++;
          }
        });
        console.log(`栏目 ${fid} 第 ${page} 页「${forumName}」新增 ${count} 篇`);
      } catch (err) {
        failures.push({ url, reason: (err as Error).message });
      }
      await sleep(300);
    }
  }

  // 按 tid 倒序（新的在前），截取上限
  const selected = [...threads.entries()].sort((a, b) => Number(b[0]) - Number(a[0])).slice(0, args.max);
  console.log(`\n待导出文章 ${selected.length} 篇`);

  const articles: Article[] = [];
  for (const [tid, info] of selected) {
    try {
      const article = await exportArticle(tid, info.url, info.forum);
      articles.push(article);
      zipFiles[`articles/${tid}.json`] = strToU8(JSON.stringify(article, null, 2));
      console.log(`ok [${article.publishedAt}] [${article.forum}] ${article.title}（图 ${article.images.length}）`);
    } catch (err) {
      failures.push({ url: info.url, reason: (err as Error).message });
      console.error(`FAIL ${info.url}: ${(err as Error).message}`);
    }
    await sleep(args.delay);
  }

  zipFiles['manifest.json'] = strToU8(
    JSON.stringify(
      {
        source: BASE,
        exportedAt: new Date().toISOString(),
        articleCount: articles.length,
        imageCount: Object.keys(zipFiles).filter((k) => k.startsWith('images/')).length,
        failures,
      },
      null,
      2,
    ),
  );

  const zipped = zipSync(zipFiles, { level: 6 });
  const outPath = path.resolve(args.out);
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, zipped);
  console.log(`\n导出完成：${articles.length} 篇文章，${Object.keys(zipFiles).length - articles.length - 1} 张图片`);
  console.log(`压缩包：${outPath}（${(zipped.length / 1024 / 1024).toFixed(2)} MB）`);
  console.log(`失败 ${failures.length} 项，详见包内 manifest.json`);
}

await main();
