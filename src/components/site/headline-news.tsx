import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import type { NewsItem } from '@/lib/data';

interface HeadlineNewsProps {
  items: NewsItem[];
}

/** 公益头条：1 张大图头条 + 2 条次要头条（融合广州公益网门户风格） */
export function HeadlineNews({ items }: HeadlineNewsProps) {
  if (items.length === 0) return null;
  const [main, ...rest] = items;
  const side = rest.slice(0, 2);

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* 主头条 */}
      <Link
        href={`/news/${main.slug}`}
        className="group relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-2xl shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_50px_-20px_rgba(222,91,35,0.45)] md:min-h-[400px] lg:col-span-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={main.cover_image}
          alt={main.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2e1f14]/90 via-[#2e1f14]/35 to-transparent" />
        <div className="relative p-6 md:p-8">
          <div className="flex items-center gap-3 text-xs text-white/85">
            <span className="rounded-full bg-primary px-3 py-1 font-medium text-white">
              {main.category}
            </span>
            <time dateTime={main.published_at} className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden />
              {main.published_at}
            </time>
          </div>
          <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-white transition-colors group-hover:text-honey md:text-2xl">
            {main.title}
          </h3>
          <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/80">
            {main.summary}
          </p>
        </div>
      </Link>

      {/* 次要头条 */}
      <div className="flex flex-col gap-6 lg:col-span-2">
        {side.map((news) => (
          <Link
            key={news.slug}
            href={`/news/${news.slug}`}
            className="group flex flex-1 items-stretch overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgba(222,91,35,0.35)]"
          >
            <div className="relative w-2/5 shrink-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={news.cover_image}
                alt={news.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="flex flex-1 flex-col justify-center p-4 md:p-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-clay">
                  {news.category}
                </span>
                <time dateTime={news.published_at}>{news.published_at}</time>
              </div>
              <h3 className="mt-2 line-clamp-2 font-serif text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary md:text-base">
                {news.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground md:text-sm">
                {news.summary}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
