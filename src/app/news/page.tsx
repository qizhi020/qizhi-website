import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, Newspaper } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Pagination } from '@/components/site/pagination';
import { getNewsCategories, listNews } from '@/lib/data';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '新闻动态',
  description: '齐志公益最新动态：项目进展、机构新闻与公益故事。',
};

const PAGE_SIZE = 6;

interface PageProps {
  searchParams: Promise<{ page?: string; category?: string }>;
}

export default async function NewsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const category = params.category || undefined;

  const { list, total } = listNews({ page, pageSize: PAGE_SIZE, category });
  const categories = getNewsCategories();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHero
        title="新闻动态"
        crumb="新闻动态"
        subtitle="记录公益路上的每一步，见证每一份善意的落地生根"
      />

      <section className="mx-auto max-w-5xl px-4 py-12 md:px-6" aria-label="新闻列表">
        {/* 分类筛选 */}
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="新闻分类">
          <Link
            href="/news"
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition-colors',
              !category
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-foreground/70 hover:bg-accent hover:text-primary',
            )}
          >
            全部
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={`/news?category=${encodeURIComponent(c)}`}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                category === c
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground/70 hover:bg-accent hover:text-primary',
              )}
            >
              {c}
            </Link>
          ))}
        </div>

        {/* 新闻列表 */}
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-muted-foreground">
            <Newspaper className="h-10 w-10" aria-hidden />
            <p>该分类下暂无新闻</p>
          </div>
        ) : (
          <ul className="space-y-5">
            {list.map((news) => (
              <li key={news.slug}>
                <Link
                  href={`/news/${news.slug}`}
                  className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(222,91,35,0.3)] sm:flex-row sm:gap-6 sm:p-5"
                >
                  <div className="relative shrink-0 overflow-hidden rounded-xl sm:w-56">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={news.cover_image}
                      alt={news.title}
                      className="aspect-video h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-clay">
                        {news.category}
                      </span>
                      <time
                        dateTime={news.published_at}
                        className="flex items-center gap-1 text-muted-foreground"
                      >
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {news.published_at}
                      </time>
                    </div>
                    <h2 className="mt-2.5 line-clamp-2 font-serif text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                      {news.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {news.summary}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          basePath="/news"
          extraQuery={category ? { category } : undefined}
        />
      </section>
    </>
  );
}
