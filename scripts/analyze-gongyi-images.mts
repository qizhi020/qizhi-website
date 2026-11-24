/**
 * 分析广州公益网（gongyi020.com）页面图片的目录分布。
 * 用法：npx tsx scripts/analyze-gongyi-images.mts [url]
 */
import { FetchClient, Config } from 'coze-coding-dev-sdk';

const target = process.argv[2] || 'https://www.gongyi020.com/';

const client = new FetchClient(new Config());
const response = await client.fetch(target);

if (response.status_code !== 0) {
  console.error('fetch failed:', response.status_code, response.status_message);
  process.exit(1);
}

console.log('title:', response.title);
console.log('url:', response.url);

const images = response.content
  .filter((item) => item.type === 'image')
  .map((item) => item.image?.image_url)
  .filter((u): u is string => Boolean(u));

console.log('\ntotal images:', images.length);

const byDir = new Map<string, number>();
for (const u of images) {
  let key = u;
  try {
    const parsed = new URL(u, target);
    const parts = parsed.pathname.split('/');
    parts.pop();
    key = parsed.host + parts.join('/');
  } catch {
    // 保留原始 key
  }
  byDir.set(key, (byDir.get(key) || 0) + 1);
}

console.log('\n--- 目录分布 ---');
for (const [dir, count] of [...byDir.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(String(count).padStart(4), dir);
}

console.log('\n--- 全部图片原始 URL ---');
for (const u of images) console.log(u);

const links = response.content
  .filter((item) => item.type === 'link')
  .map((item) => item.url)
  .filter((u): u is string => Boolean(u));
console.log('\n--- 链接（前 40 条）---');
for (const u of links.slice(0, 40)) console.log(u);
