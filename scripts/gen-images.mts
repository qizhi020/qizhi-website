/**
 * 批量生成官网所需图片素材（暖色公益主题）
 * 运行: npx tsx scripts/gen-images.mts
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

const style = 'warm documentary photography, soft golden hour light, warm orange and cream color palette, hopeful and gentle atmosphere, high quality, no text, no watermark';

const tasks: ImageTask[] = [
  // ===== Banner 16:9 =====
  { file: 'banners/banner-1.jpg', size: '2560x1440', prompt: `A cozy rural primary school classroom in China, children sitting at wooden desks reading picture books together, golden morning sunlight streaming through windows, bookshelves full of colorful books, back view and side view, ${style}` },
  { file: 'banners/banner-2.jpg', size: '2560x1440', prompt: `A kind young female volunteer crouching down talking gently with a smiling child holding a picture book, warm outdoor playground in a small town, soft sunset backlight, caring moment, ${style}` },
  { file: 'banners/banner-3.jpg', size: '2560x1440', prompt: `Group of happy children running on a green mountain meadow with paper windmills, summer camp scene, blue sky with soft clouds, distant mountains, joyful energy, wide shot, ${style}` },
  // ===== 项目封面 16:9 =====
  { file: 'projects/empower.jpg', size: '2560x1440', prompt: `Children at a summer camp doing creative crafts and raising hands in a bright classroom, colorful paper art on tables, teamwork, ${style}` },
  { file: 'projects/humiao.jpg', size: '2560x1440', prompt: `A gift box with a warm handwritten card and a small toy beside it on a wooden table, cozy warm light, charity care concept, close-up, ${style}` },
  { file: 'projects/reading.jpg', size: '2560x1440', prompt: `A small cozy library corner in a rural school, wooden bookshelves filled with colorful children books, a reading nook with cushions by a bright window, no people, ${style}` },
  { file: 'projects/mind.jpg', size: '2560x1440', prompt: `Colorful emotion cards with simple cute face illustrations spread on a warm wooden table, child psychology education tools, soft warm light, flat lay top view, no people` },
  { file: 'projects/lego.jpg', size: '2560x1440', prompt: `Colorful plastic building blocks scattered on a bright table, children hands building a small house with blocks, playful and creative, close-up on hands and blocks, ${style}` },
  { file: 'projects/ip.jpg', size: '2560x1440', prompt: `Cute cartoon illustration of two cheerful mascot characters, a boy and a girl, reading a book together under a big tree, flat illustration style, warm orange and cream colors, childrens animation style, no text` },
  // ===== 新闻配图 16:9 =====
  { file: 'news/news-1.jpg', size: '2560x1440', prompt: `Volunteers in orange vests unpacking boxes of books in a rural school hallway, donation day, candid documentary moment, ${style}` },
  { file: 'news/news-2.jpg', size: '2560x1440', prompt: `A parents education seminar in a bright community hall, speaker at front with audience listening, warm professional event photography, ${style}` },
  { file: 'news/news-3.jpg', size: '2560x1440', prompt: `A certificate award ceremony moment, hands receiving an honor plaque on a warm stage, charity organization annual event, bokeh lights, ${style}` },
  { file: 'news/news-4.jpg', size: '2560x1440', prompt: `Children drawing colorful pictures of hearts and suns at a long table in a community center, art therapy activity, top side view, ${style}` },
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
      const response = await client.generate({ prompt: t.prompt, size: t.size || '2K', watermark: false });
      const helper = client.getResponseHelper(response);
      if (helper.success && helper.imageUrls[0]) {
        await download(helper.imageUrls[0], t.file);
        ok++;
      } else {
        fail++;
        console.error(`[fail] ${t.file}: ${helper.errorMessages.join(';')}`);
      }
    } catch (e) {
      fail++;
      console.error(`[error] ${t.file}:`, e instanceof Error ? e.message : e);
    }
  }
  console.log(`DONE ok=${ok} fail=${fail}`);
}

main();
