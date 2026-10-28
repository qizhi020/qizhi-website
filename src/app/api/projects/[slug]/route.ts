import { NextResponse } from 'next/server';
import { getProjectBySlug, getProjectNeighbors } from '@/lib/data';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** GET /api/projects/[slug] 项目详情 */
export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return NextResponse.json({ success: false, error: '项目不存在' }, { status: 404 });
  }
  const neighbors = getProjectNeighbors(slug);
  return NextResponse.json({ success: true, data: { ...project, neighbors } });
}
