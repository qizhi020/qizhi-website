import { NextRequest, NextResponse } from 'next/server';
import { deleteProject, getProjectById, updateProject } from '@/lib/data';
import { ensureAdmin, parseProjectInput, refreshSite } from '@/lib/admin-api';

interface Ctx {
  params: Promise<{ id: string }>;
}

/** PUT /api/admin/projects/[id] 更新项目（slug 不可变，避免旧链接失效） */
export async function PUT(request: NextRequest, ctx: Ctx) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const id = Number((await ctx.params).id);
  const existing = getProjectById(id);
  if (!existing) return NextResponse.json({ error: '项目不存在' }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parseProjectInput({ ...(body ?? {}), slug: existing.slug });
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  updateProject(id, { ...parsed.data, slug: existing.slug });
  refreshSite();
  return NextResponse.json({ ok: true });
}

/** DELETE /api/admin/projects/[id] 删除项目 */
export async function DELETE(_request: NextRequest, ctx: Ctx) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const id = Number((await ctx.params).id);
  if (!getProjectById(id)) return NextResponse.json({ error: '项目不存在' }, { status: 404 });
  deleteProject(id);
  refreshSite();
  return NextResponse.json({ ok: true });
}
