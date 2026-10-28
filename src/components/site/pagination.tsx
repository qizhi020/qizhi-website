import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  /** 额外查询参数，如 { category: '项目动态' } */
  extraQuery?: Record<string, string>;
}

/** 分页组件（链接形式，利于 SEO 与服务端渲染） */
export function Pagination({ page, totalPages, basePath, extraQuery }: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (targetPage: number) => {
    const params = new URLSearchParams(extraQuery);
    if (targetPage > 1) params.set('page', String(targetPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  const linkClass = (active: boolean) =>
    cn(
      'flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors',
      active ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-accent hover:text-primary',
    );

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="分页">
      {page > 1 ? (
        <Link href={buildHref(page - 1)} className={linkClass(false)} aria-label="上一页">
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(linkClass(false), 'cursor-not-allowed opacity-40')} aria-hidden>
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}
      {pages.map((p) => (
        <Link key={p} href={buildHref(p)} className={linkClass(p === page)} aria-current={p === page ? 'page' : undefined}>
          {p}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={buildHref(page + 1)} className={linkClass(false)} aria-label="下一页">
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(linkClass(false), 'cursor-not-allowed opacity-40')} aria-hidden>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
