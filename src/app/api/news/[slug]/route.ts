import { NextResponse } from 'next/server';
import { getNewsBySlug, getNewsNeighbors } from '@/lib/data';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** GET /api/news/[slug] 新闻详情 */
export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const news = getNewsBySlug(slug);
  if (!news) {
    return NextResponse.json({ success: false, error: '新闻不存在' }, { status: 404 });
  }
  const neighbors = getNewsNeighbors(slug);
  return NextResponse.json({ success: true, data: { ...news, neighbors } });
}
