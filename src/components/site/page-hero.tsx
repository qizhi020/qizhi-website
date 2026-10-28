import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  /** 面包屑当前页名称 */
  crumb: string;
}

/** 内页页头：暖色渐变 + 面包屑 + 标题 */
export function PageHero({ title, subtitle, crumb }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#f8e2c8] via-[#fdf3e4] to-cream">
      {/* 装饰圆形 */}
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-honey/20 blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-primary/10 blur-2xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground" aria-label="面包屑">
          <Link href="/" className="transition-colors hover:text-primary">
            首页
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden />
          <span className="text-clay">{crumb}</span>
        </nav>
        <h1 className="mt-4 font-serif text-3xl font-bold text-foreground md:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
