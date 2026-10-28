/**
 * 第二批配图：融合广州公益网风格新增板块所需素材
 * 运行: npx tsx scripts/gen-images-2.mts
 */
import { ImageGenerationClient, Config } from 'coze-coding-dev-sdk';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'public', 'images');

interface ImageTask {
  file: string;
  prompt: string;
  size?: string;
}

const style =
  'warm documentary photography, soft golden hour light, warm orange and cream color palette, hopeful and gentle atmosphere, high quality, no text, no watermark';

const tasks: ImageTask[] = [
  {
    file: 'news/news-room46.jpg',
    size: '2560x1440',
    prompt: `A brand new small library room in a rural mountain primary school in China, fresh wooden bookshelves filled with colorful new children books, bright window light, a few children in school uniforms browsing books seen from behind, ${style}`,
  },
  {
    file: 'news/news-volunteer.jpg',
    size: '2560x1440',
    prompt: `A team of Chinese charity volunteers wearing bright orange-red vests playing outdoor games with happy children on a school playground, charity festival day, candid joyful moment, wide shot, ${style}`,
  },
  {
    file: 'news/news-english.jpg',
    size: '2560x1440',
    prompt: `A cozy weekend English tutoring class, a young Chinese university student volunteer teaching a small group of elementary children with picture cards around a table, bright community classroom, side and back views, ${style}`,
  },
  {
    file: 'news/news-digital.jpg',
    size: '2560x1440',
    prompt: `A child watching a colorful educational cartoon animation on a tablet at a wooden desk, warm home light, picture books and emotion cards nearby, over-the-shoulder view, ${style}`,
  },
  {
    file: 'news/news-festival.jpg',
    size: '2560x1440',
    prompt: `An outdoor charity fair in a Chinese city square with warm orange themed booths and balloons, families and volunteers walking around, festive community event, afternoon sunlight, ${style}`,
  },
];

async function download(url: string, file: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const full = path.join(outDir, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, buf);
  console.log(`[saved] ${file} (${(buf.length / 1024).toFixed(0)}KB)`);
}

async function main() {
  const client = new ImageGenerationClient(new Config());
  let ok = 0;
  let fail = 0;
  for (const t of tasks) {
    try {
      const response = await client.generate({
        prompt: t.prompt,
        size: t.size || '2K',
        watermark: false,
      });
      const helper = client.getResponseHelper(response);
      if (helper.success && helper.imageUrls[0]) {
        await download(helper.imageUrls[0], t.file);
        ok++;
      } else {
        fail++;
        console.error(`[fail] ${t.file}:`, helper.errorMessages);
      }
    } catch (err) {
      fail++;
      console.error(`[fail] ${t.file}:`, err);
    }
  }
  console.log(`done. ok=${ok} fail=${fail}`);
}

main();
