'use client';

import { useEffect, useState } from 'react';
import type { NewsItem } from '@/lib/data';
import { NewsCard } from './news-card';
import { cn } from '@/lib/utils';

interface ActivityGalleryProps {
  /** Tab 分类（不含「全部」） */
  categories: string[];
}

const ALL = '全部';

/** 活动花絮：分类 Tab 筛选 + 图文卡片网格（数据取自 /api/news） */
export function ActivityGallery({ categories }: ActivityGalleryProps) {
  const tabs = [ALL, ...categories];
  const [active, setActive] = useState(ALL);
  const [list, setList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ page: '1', pageSize: '6' });
    if (active !== ALL) params.set('category', active);
    fetch(`/api/news?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (!cancelled && res.success) setList(res.data.list as NewsItem[]);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return (
    <div>
      {/* Tab 筛选 */}
      <div
        role="tablist"
        aria-label="活动花絮分类"
        className="mb-8 flex flex-wrap justify-center gap-2.5"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300',
              active === tab
                ? 'border-primary bg-primary text-white shadow-[0_8px_20px_-8px_rgba(222,91,35,0.6)]'
                : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-primary',
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 卡片网格 */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-border bg-muted"
              aria-hidden
            />
          ))}
        </div>
      ) : list.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((news) => (
            <NewsCard key={news.slug} news={news} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-muted-foreground">该分类下暂无内容</p>
      )}
    </div>
  );
}
