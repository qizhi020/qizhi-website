import { NextResponse } from 'next/server';
import { listProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

/** GET /api/projects?featured=1 项目列表 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const featured = searchParams.get('featured') === '1';
  const list = listProjects({ featured });
  return NextResponse.json({ success: true, data: list });
}
