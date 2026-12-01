/**
 * 将 Discuz MySQL 导出（mysqldump / 腾讯云 DMC，.sql / .sql.gz / 含 SQL 的 .zip）转换为
 * import-gongyi-content.mts 可识别的 zip 中间包（文章 JSON + 图片 URL 引用，不下载图片）。
 *
 * 用法：
 *   npx tsx scripts/export-discuz-sql.mts --sql /tmp/gongyi-db.zip
 *   npx tsx scripts/export-discuz-sql.mts --sql /tmp/gongyi-db.zip --since 2020-01-01 --limit 500
 *   npx tsx scripts/export-discuz-sql.mts --sql /tmp/gongyi-db.zip --forums 2,39,147
 * 仅统计预览（不生成文件）：
 *   npx tsx scripts/export-discuz-sql.mts --sql /tmp/gongyi-db.zip --stats
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import zlib from 'node:zlib';
import { zipSync, strToU8, Unzip, UnzipInflate } from 'fflate';

/** .zip 备份流式解出其中的 .sql 到临时文件，避免一次性读入内存；.sql/.sql.gz 原样返回。 */
async function materializeSql(sqlPath: string): Promise<string> {
  if (!sqlPath.endsWith('.zip')) return sqlPath;
  const tmp = path.join(os.tmpdir(), `discuz-sql-${Date.now()}.sql`);
  process.once('exit', () => fs.rmSync(tmp, { force: true }));
  const out = fs.createWriteStream(tmp);
  await new Promise<void>((resolve, reject) => {
    let found = false;
    let input: fs.ReadStream;
    const fail = (err: Error) => {
      input?.destroy();
      out.destroy();
      reject(err);
    };
    const unzip = new Unzip((entry) => {
      if (found || !entry.name.endsWith('.sql')) return;
      found = true;
      console.log(`解包备份中的 ${entry.name} …`);
      entry.ondata = (err, chunk, final) => {
        if (err) { fail(err); return; }
        if (!out.write(Buffer.from(chunk))) {
          input.pause();
          out.once('drain', () => input.resume());
        }
        if (final) out.end();
      };
      entry.start();
    });
    unzip.register(UnzipInflate);
    input = fs.createReadStream(sqlPath);
    input.on('data', (c) => unzip.push(c as Buffer));
    input.on('error', fail);
    input.on('end', () => {
      unzip.push(new Uint8Array(), true);
      if (!found) fail(new Error('zip 中未找到 .sql 文件'));
    });
    out.on('finish', () => { if (found) resolve(); });
    out.on('error', fail);
  });
  return tmp;
}

type Args = Record<string, string | boolean>;
function parseArgs(): Args {
  const out: Args = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) { out[key] = next; i++; } else out[key] = true;
  }
  return out;
}

/* ---------------- MySQL VALUES 解析 ---------------- */

function unescapeMysql(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length) {
      const n = s[++i];
      if (n === 'n') out += '\n';
      else if (n === 'r') out += '\r';
      else if (n === 't') out += '\t';
      else if (n === '0') out += '\0';
      else if (n === 'Z') out += '\x1a';
      else out += n; // \\ \' \" \% \_ 等
    } else out += c;
  }
  return out;
}

/** 解析 INSERT ... VALUES 后的全部元组，逐行调用 onRow（只读 strings/number/null）。 */
function parseValues(text: string, onRow: (row: (string | null)[]) => void): void {
  let i = 0;
  const n = text.length;
  while (i < n) {
    // 找元组起点
    while (i < n && text[i] !== '(') i++;
    if (i >= n) break;
    i++;
    const row: (string | null)[] = [];
    let field = '';
    let inStr = false;
    let quoted = false;
    for (; i < n; i++) {
      const c = text[i];
      if (inStr) {
        if (c === '\\') { field += c + (text[i + 1] ?? ''); i++; continue; }
        if (c === "'") {
          if (text[i + 1] === "'") { field += "''"; i++; continue; }
          inStr = false; continue;
        }
        field += c; continue;
      }
      if (c === "'") { inStr = true; quoted = true; continue; }
      if (c === ',' || c === ')') {
        const v = field.trim();
        if (quoted) row.push(unescapeMysql(field.replace(/''/g, "'")));
        else if (/^null$/i.test(v)) row.push(null);
        else row.push(v);
        field = ''; quoted = false;
        if (c === ')') { i++; break; }
        continue;
      }
      field += c;
    }
    if (row.length) onRow(row);
  }
}

/* ---------------- BBCode → 本站正文 ---------------- */

interface AttachmentInfo { aid: number; tid: number; path: string; isImage: boolean; filename: string; filesize: number }
interface ArticleImage { source: string; publicPath: string; file: string }

function decodeEntities(s: string): string {
  return s.replace(/&(amp|lt|gt|quot|nbsp|#\d+);/g, (m, e: string) => {
    if (e === 'amp') return '&';
    if (e === 'lt') return '<';
    if (e === 'gt') return '>';
    if (e === 'quot') return '"';
    if (e === 'nbsp') return ' ';
    if (e.startsWith('#')) { const code = Number(e.slice(1)); return Number.isFinite(code) ? String.fromCodePoint(code) : m; }
    return m;
  });
}

const IMAGE_BASE = 'https://www.gongyi020.com/data/attachment/';

function bbcodeToContent(message: string, attachments: Map<number, AttachmentInfo>, tid: number) {
  const images: ArticleImage[] = [];
  const skippedFiles: string[] = [];
  let seq = 0;
  const extOf = (p: string) => (p.match(/\.(jpe?g|png|gif|webp)$/i)?.[0] || '.jpg').toLowerCase();
  const pushImage = (source: string) => {
    if (!/^https?:\/\//.test(source)) return '';
    if (images.some((im) => im.source === source)) return '';
    seq++;
    const local = `/images/gongyi020/content/${tid}/${String(seq).padStart(2, '0')}${extOf(source)}`;
    images.push({ source, publicPath: local, file: '' });
    return `![](${local})`;
  };

  let text = message;
  // 引用块整体移除（多为楼上回复噪音）
  for (let k = 0; k < 5 && /\[quote\]/i.test(text); k++) {
    text = text.replace(/\[quote\][\s\S]*?\[\/quote\]/gi, '');
  }
  // 附件标签
  // Discuz forum_attachment 的 attachment 通常只存 202611/25/xxx.jpg，实际文件位于 forum/ 子目录。
  text = text.replace(/\[attach\](\d+)\[\/attach\]/gi, (_m, id: string) => {
    const att = attachments.get(Number(id));
    if (!att) return '';
    if (!att.isImage) { skippedFiles.push(att.filename || att.path); return ''; }
    const attachmentPath = att.path.replace(/^\/+/, '');
    const sourcePath = attachmentPath.startsWith('forum/') ? attachmentPath : `forum/${attachmentPath}`;
    return pushImage(IMAGE_BASE + sourcePath);
  });
  // 外链图片
  text = text.replace(/\[img(?:=[^\]]*)?\]([^[]+?)\[\/img\]/gi, (_m, url: string) => pushImage(decodeEntities(url.trim())));
  // 链接
  text = text.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, (_m, url: string, label: string) => {
    const t = label.trim();
    return t ? `${t}（${url.trim()}）` : url.trim();
  });
  text = text.replace(/\[url\]([\s\S]*?)\[\/url\]/gi, '$1');
  // 其余 BBCode 标签去除
  text = text.replace(/\[\/?[a-zA-Z][a-zA-Z0-9]*(?:=[^\]]*)?\]/g, '');
  // HTML 残留：先提取图片，再把块级标签转换为换行
  text = text.replace(/<img[^>]+?(?:data-src|src)=["']([^"']+)["'][^>]*>/gi, (_m, url: string) => `\n${pushImage(decodeEntities(url.trim()))}\n`);
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, _lv: string, inner: string) => `\n## ${inner.replace(/<[^>]+>/g, '').trim()}\n`);
  text = text.replace(/<li[^>]*>/gi, '\n- ');
  text = text.replace(/<\/(?:p|section|div|h[1-6]|li|ul|ol|figure|figcaption|blockquote|table|tr|td|th)>/gi, '\n');
  text = text.replace(/<[^>]+>/g, '');

  const lines = decodeEntities(text)
    .split(/\r?\n/)
    .map((l) => l.replace(/[ \t\u3000]+/g, ' ').trim())
    .filter((l) => l.length > 0 && !/^[。．.，,、\s]*$/.test(l));
  const content = lines.join('\n\n');
  const firstText = lines.find((l) => !l.startsWith('![](')) || '';
  return { content, images, skippedFiles, summary: firstText.replace(/[##*-]/g, '').slice(0, 120) };
}

/* ---------------- 主流程 ---------------- */

interface ThreadRow { tid: number; fid: number; subject: string; dateline: number }

async function main() {
  const args = parseArgs();
  const sqlPath = String(args.sql || '');
  if (!sqlPath || !fs.existsSync(sqlPath)) {
    console.log('用法: npx tsx scripts/export-discuz-sql.mts --sql <文件.sql|.sql.gz|备份.zip> [--since YYYY-MM-DD] [--limit N] [--forums 1,2] [--out path.zip] [--stats]');
    process.exit(1);
  }
  const sqlFile = await materializeSql(sqlPath);
  const sinceTs = args.since ? Math.floor(new Date(`${args.since}T00:00:00+08:00`).getTime() / 1000) : 0;
  const limit = args.limit ? Number(args.limit) : 0;
  const forumFilter = args.forums ? new Set(String(args.forums).split(',').map((s) => Number(s.trim()))) : null;
  const out = String(args.out || 'exports/discuz-content.zip');
  const statsOnly = Boolean(args.stats);

  const cols = new Map<string, string[]>(); // 短表名(forum/thread/post/attachment_0)→列
  let prefix = '';
  const forums = new Map<number, string>();
  const threads = new Map<number, ThreadRow>();
  const attachments = new Map<number, AttachmentInfo>();

  async function scan(mode: 1 | 2) {
    const input = fs.createReadStream(sqlFile);
    const stream = sqlFile.endsWith('.gz') ? input.pipe(zlib.createGunzip()) : input;
    const rl = readline.createInterface({ input: stream as NodeJS.ReadableStream, crlfDelay: Infinity });
    let captureTable = '';
    for await (const line of rl) {
      if (!line) continue;
      if (line.startsWith('CREATE TABLE `')) {
        const m = line.match(/^CREATE TABLE `([a-zA-Z0-9_]+)`/);
        captureTable = '';
        if (m) {
          const full = m[1];
          if (!prefix) {
            const pm = full.match(/^(.*)forum_(?:attachment_\d+|forum|post|thread)$/);
            if (pm) prefix = pm[1];
          }
          if (prefix && full.startsWith(`${prefix}forum_`)) {
            const short = full.slice(prefix.length + 'forum_'.length);
            if (short === 'forum' || short === 'thread' || short === 'post' || /^attachment_\d+$/.test(short)) {
              captureTable = short;
              if (!cols.has(short)) cols.set(short, []);
            }
          }
        }
        continue;
      }
      if (captureTable) {
        if (line.startsWith(') ')) { captureTable = ''; continue; }
        const cm = line.match(/^\s+`([a-zA-Z0-9_]+)`/);
        if (cm) cols.get(captureTable)!.push(cm[1]);
        continue;
      }
      if (!line.startsWith('INSERT INTO `')) continue;
      const im = line.match(/^INSERT INTO `([a-zA-Z0-9_]+)` VALUES /);
      if (!im || !prefix) continue;
      const full = im[1];
      if (!full.startsWith(`${prefix}forum_`)) continue;
      const short = full.slice(prefix.length + 'forum_'.length);
      if (mode === 1 && short !== 'forum' && short !== 'thread' && !/^attachment_\d+$/.test(short)) continue;
      if (mode === 2 && short !== 'post') continue;
      const col = cols.get(short);
      if (!col || !col.length) continue;
      const valuesText = line.slice(line.indexOf('VALUES ') + 7);
      if (mode === 1) {
        if (short === 'forum') {
          const iFid = col.indexOf('fid'), iName = col.indexOf('name'), iType = col.indexOf('type');
          parseValues(valuesText, (r) => {
            if (iType >= 0 && r[iType] !== 'forum') return;
            const fid = Number(r[iFid]);
            if (fid > 0) forums.set(fid, String(r[iName] ?? ''));
          });
        } else if (short === 'thread') {
          const idx = Object.fromEntries(['tid', 'fid', 'subject', 'dateline', 'displayorder'].map((k) => [k, col.indexOf(k)]));
          parseValues(valuesText, (r) => {
            const disp = Number(r[idx.displayorder] ?? 0);
            const tid = Number(r[idx.tid]);
            const dateline = Number(r[idx.dateline] ?? 0);
            const fid = Number(r[idx.fid]);
            const subject = String(r[idx.subject] ?? '').trim();
            if (!tid || disp < 0 || !subject || dateline <= 0) return;
            if (sinceTs && dateline < sinceTs) return;
            if (forumFilter && !forumFilter.has(fid)) return;
            threads.set(tid, { tid, fid, subject, dateline });
          });
        } else {
          const idx = Object.fromEntries(['aid', 'tid', 'attachment', 'isimage', 'filename', 'filesize'].map((k) => [k, col.indexOf(k)]));
          parseValues(valuesText, (r) => {
            const aid = Number(r[idx.aid]);
            const p = String(r[idx.attachment] ?? '');
            if (!aid || !p) return;
            attachments.set(aid, {
              aid, tid: Number(r[idx.tid] ?? 0), path: p,
              isImage: String(r[idx.isimage]) === '1' || String(r[idx.isimage]) === '-1',
              filename: String(r[idx.filename] ?? ''), filesize: Number(r[idx.filesize] ?? 0),
            });
          });
        }
      } else {
        const idx = Object.fromEntries(['tid', 'first', 'message', 'invisible'].map((k) => [k, col.indexOf(k)]));
        parseValues(valuesText, (r) => {
          const tid = Number(r[idx.tid]);
          if (String(r[idx.first]) !== '1' || String(r[idx.invisible]) !== '0') return;
          if (!threads.has(tid) || posts.has(tid)) return;
          posts.set(tid, String(r[idx.message] ?? ''));
        });
      }
    }
  }

  const posts = new Map<number, string>();
  console.log('第一遍扫描：栏目 / 帖子 / 附件索引 …');
  await scan(1);
  console.log(`识别到表前缀 ${prefix}，栏目 ${forums.size} 个，符合筛选的帖子 ${threads.size} 篇，附件 ${attachments.size} 条`);

  // 栏目分布统计
  const byForum = new Map<string, number>();
  for (const t of threads.values()) {
    const key = `${t.fid}__${forums.get(t.fid) || ''}`;
    byForum.set(key, (byForum.get(key) || 0) + 1);
  }
  console.log('栏目分布（按数量降序，前 30）：');
  [...byForum.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).forEach(([key, count]) => {
    const [fid, name] = key.split('__');
    console.log(`  fid=${fid} ${name || '（未命名/已删除栏目）'}: ${count}`);
  });
  if (statsOnly) return;

  // 限量（取最新）
  let selected = [...threads.values()].sort((a, b) => b.dateline - a.dateline);
  if (limit > 0 && selected.length > limit) selected = selected.slice(0, limit);
  const keep = new Set(selected.map((t) => t.tid));
  for (const tid of [...threads.keys()]) if (!keep.has(tid)) threads.delete(tid);
  console.log(`本次转换 ${threads.size} 篇，第二遍扫描：首楼正文 …`);
  await scan(2);
  console.log(`取得首楼正文 ${posts.size} 篇`);

  const articles = [];
  for (const t of selected) {
    const message = posts.get(t.tid);
    if (!message) continue;
    const conv = bbcodeToContent(message, attachments, t.tid);
    if (conv.content.replace(/!\[\]\([^)]*\)/g, '').trim().length < 10) continue;
    const date = new Date(t.dateline * 1000 + 8 * 3600 * 1000);
    articles.push({
      tid: t.tid,
      sourceUrl: `https://www.gongyi020.com/thread-${t.tid}-1-1.html`,
      title: t.subject,
      publishedAt: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`,
      forum: forums.get(t.fid) || '',
      content: conv.content,
      summary: conv.summary,
      coverImage: conv.images[0]?.publicPath || '/images/news/news-1.jpg',
      images: conv.images,
      skippedFiles: conv.skippedFiles,
    });
  }

  const zipEntries: Record<string, Uint8Array> = {};
  for (const a of articles) zipEntries[`articles/${a.tid}.json`] = strToU8(JSON.stringify(a));
  const manifest = {
    generatedAt: new Date().toISOString(),
    source: 'discuz-sql',
    articleCount: articles.length,
    imageReferences: articles.reduce((s, a) => s + a.images.length, 0),
    skippedNonImageAttachments: articles.reduce((s, a) => s + a.skippedFiles.length, 0),
    filters: { since: args.since || null, limit: limit || null, forums: args.forums || null },
    articles: articles.map((a) => ({ tid: a.tid, title: a.title, publishedAt: a.publishedAt, forum: a.forum, imageCount: a.images.length, textLength: a.content.length })),
  };
  zipEntries['manifest.json'] = strToU8(JSON.stringify(manifest, null, 2));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, zipSync(zipEntries, { level: 6 }));
  const sizeMB = (fs.statSync(out).size / 1024 / 1024).toFixed(1);
  console.log(`✅ 已生成 ${out}（${sizeMB}MB）：文章 ${articles.length} 篇，图片引用 ${manifest.imageReferences} 张，跳过非图片附件 ${manifest.skippedNonImageAttachments} 个`);
  console.log('下一步：npx tsx scripts/import-gongyi-content.mts --zip ' + out + ' （先预览，再加 --apply，图片将在导入时下载）');
}

main().catch((e) => { console.error(e); process.exit(1); });
