import { NextRequest, NextResponse } from 'next/server';
import { createProject, getProjectBySlug } from '@/lib/data';
import { ensureAdmin, parseProjectInput, refreshSite } from '@/lib/admin-api';

/** POST /api/admin/projects 新建公益项目 */
export async function POST(request: NextRequest) {
  const guard = await ensureAdmin();
  if (guard) return guard;

  const parsed = parseProjectInput(await request.json().catch(() => null));
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (getProjectBySlug(parsed.data.slug)) {
    return NextResponse.json({ error: '该标识（slug）已存在，请换一个' }, { status: 409 });
  }

  const id = createProject(parsed.data);
  refreshSite();
  return NextResponse.json({ ok: true, id });
}
