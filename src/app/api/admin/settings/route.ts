import { NextResponse } from 'next/server';
import { ensureAdmin, refreshSite } from '@/lib/admin-api';
import { getSiteSettings, parseSiteSettings, saveSiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

/** GET /api/admin/settings 读取当前生效的站点设置 */
export async function GET() {
  const guard = await ensureAdmin();
  if (guard) return guard;
  return NextResponse.json({ success: true, data: getSiteSettings() });
}

/** PUT /api/admin/settings 保存站点设置（整体覆盖，保存即发布） */
export async function PUT(request: Request) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const body = await request.json().catch(() => null);
  const parsed = parseSiteSettings(body);
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  saveSiteSettings(parsed.data);
  refreshSite();
  return NextResponse.json({ ok: true });
}
