import { NextResponse } from 'next/server';
import { listNews, getNewsCategories } from '@/lib/data';

export const dynamic = 'force-dynamic';

/** GET /api/news?page=1&pageSize=6&category=机构动态 新闻列表（分页/分类） */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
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
