import { NextResponse } from 'next/server';
import { listNews, listHeadlineNews, getNewsCategories } from '@/lib/data';

export const dynamic = 'force-dynamic';

/**
 * GET /api/news?page=1&pageSize=6&category=护苗计划 新闻列表（分页/分类）
 * GET /api/news?headline=1 公益头条（is_headline 标记）
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  if (searchParams.get('headline') === '1') {
    const limit = Math.min(10, Math.max(1, Number(searchParams.get('limit')) || 3));
    return NextResponse.json({ success: true, data: listHeadlineNews(limit) });
  }

  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize')) || 6));
  const category = searchParams.get('category') || undefined;

  const { list, total } = listNews({ page, pageSize, category });
  return NextResponse.json({
    success: true,
    data: {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      categories: getNewsCategories(),
    },
  });
}
