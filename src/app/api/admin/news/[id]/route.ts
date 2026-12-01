import { NextRequest, NextResponse } from 'next/server';
import { deleteNews, getNewsById, updateNews } from '@/lib/data';
import { ensureAdmin, parseNewsInput, refreshSite } from '@/lib/admin-api';

interface Ctx {
  params: Promise<{ id: string }>;
}

/** PUT /api/admin/news/[id] 更新新闻（slug 不可变） */
export async function PUT(request: NextRequest, ctx: Ctx) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const id = Number((await ctx.params).id);
  const existing = getNewsById(id);
  if (!existing) return NextResponse.json({ error: '新闻不存在' }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parseNewsInput({ ...(body ?? {}), slug: existing.slug });
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  updateNews(id, { ...parsed.data, slug: existing.slug });
  refreshSite();
  return NextResponse.json({ ok: true });
}

/** DELETE /api/admin/news/[id] 删除新闻 */
export async function DELETE(_request: NextRequest, ctx: Ctx) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const id = Number((await ctx.params).id);
  if (!getNewsById(id)) return NextResponse.json({ error: '新闻不存在' }, { status: 404 });
  deleteNews(id);
  refreshSite();
  return NextResponse.json({ ok: true });
}
