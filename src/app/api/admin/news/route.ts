import { NextRequest, NextResponse } from 'next/server';
import { createNews, getNewsBySlug } from '@/lib/data';
import { ensureAdmin, parseNewsInput, refreshSite } from '@/lib/admin-api';

/** POST /api/admin/news 发布新闻 */
export async function POST(request: NextRequest) {
  const guard = await ensureAdmin();
  if (guard) return guard;

  const parsed = parseNewsInput(await request.json().catch(() => null));
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (getNewsBySlug(parsed.data.slug)) {
    return NextResponse.json({ error: '该标识（slug）已存在，请换一个' }, { status: 409 });
  }

  const id = createNews(parsed.data);
  refreshSite();
  return NextResponse.json({ ok: true, id });
}
