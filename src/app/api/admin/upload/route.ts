import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { ensureAdmin } from '@/lib/admin-api';

const ALLOWED: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};
const MAX_SIZE = 5 * 1024 * 1024;

/**
 * POST /api/admin/upload 上传配图（multipart/form-data，字段名 file）
 * 保存到 public/uploads/<年月>/，返回站内路径，可直接用于封面图。
 */
export async function POST(request: NextRequest) {
  const guard = await ensureAdmin();
  if (guard) return guard;

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: '请选择要上传的图片' }, { status: 400 });
  }
  const ext = ALLOWED[file.type];
  if (!ext) {
    return NextResponse.json({ error: '仅支持 JPG / PNG / WebP / GIF 图片' }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: '图片不能超过 5MB' }, { status: 400 });
  }

  const month = new Date().toISOString().slice(0, 7).replace('-', '');
  const dir = path.join(process.cwd(), 'public', 'uploads', month);
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ ok: true, url: `/uploads/${month}/${filename}` });
}
