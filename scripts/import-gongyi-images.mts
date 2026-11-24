/**
 * 将广州公益网首页引用的图片镜像到齐志公益独立站。
 *
 * 来源（2026-11 分析）：
 * - img.gongyi020.com/block/xx/<md5>.jpg          内容图片（新闻、头条、板块配图），按 md5 前两位分目录
 * - www.gongyi020.com/source/plugin/mini_sjdp/logo/<日期>/  数字产品入口 LOGO
 * - www.gongyi020.com/template/dean_jiaoyu_200903/          模板静态素材
 * - workbuddy-space-static.codebuddy.work/image/            数字产品宣传图（外链图床）
 *
 * 输出：public/images/gongyi020/<host前缀><原路径>，并生成 manifest.json（原URL → 本地路径）。
 * 用法：npx tsx scripts/import-gongyi-images.mts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FetchClient, Config } from 'coze-coding-dev-sdk';

const SOURCE = 'https://www.gongyi020.com/';
const OUT_ROOT = path.resolve('public/images/gongyi020');

const client = new FetchClient(new Config());
const response = await client.fetch(SOURCE);
if (response.status_code !== 0) {
  console.error('fetch failed:', response.status_code, response.status_message);
  process.exit(1);
}

const urls = new Set<string>();
for (const item of response.content) {
  if (item.type === 'image' && item.image?.image_url) {
    urls.add(item.image.image_url);
  }
  // 数字产品宣传图以链接形式出现（.jpeg/.jpg/.png），一并镜像
  if (item.type === 'link' && item.url && /\.(jpe?g|png|webp|gif)$/i.test(item.url)) {
    urls.add(item.url);
  }
}

function localPathFor(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    let prefix = '';
    if (u.host === 'img.gongyi020.com') prefix = 'img';
    else if (u.host === 'www.gongyi020.com' || u.host === 'gongyi020.com') prefix = 'www';
    else if (u.host === 'workbuddy-space-static.codebuddy.work') prefix = 'codebuddy';
    else return null; // 其他第三方域名不镜像
    return path.join(prefix, u.pathname);
  } catch {
    return null;
  }
}

const manifest: Record<string, string> = {};
let ok = 0;
let fail = 0;

for (const rawUrl of [...urls].sort()) {
  const rel = localPathFor(rawUrl);
  if (!rel) {
    console.log('skip(第三方):', rawUrl);
    continue;
  }
  const dest = path.join(OUT_ROOT, rel);
  try {
    const res = await fetch(rawUrl, {
      headers: { Referer: SOURCE, 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 200) throw new Error(`文件过小(${buf.length}B)，疑似占位或错误页`);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    manifest[rawUrl] = '/images/gongyi020/' + rel.split(path.sep).join('/');
    ok += 1;
    console.log(`ok ${(buf.length / 1024).toFixed(0)}KB`, rel);
  } catch (err) {
    fail += 1;
    console.error('FAIL', rawUrl, (err as Error).message);
  }
}

await mkdir(OUT_ROOT, { recursive: true });
await writeFile(
  path.join(OUT_ROOT, 'manifest.json'),
  JSON.stringify({ source: SOURCE, importedAt: new Date().toISOString(), images: manifest }, null, 2),
);
console.log(`\ndone: ${ok} 成功, ${fail} 失败, 共 ${urls.size} 个候选URL`);
