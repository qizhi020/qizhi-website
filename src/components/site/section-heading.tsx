import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  /** 小标签，如「公益项目」 */
  tag: string;
  title: string;
  description?: string;
  /** 右上角「查看更多」链接 */
  moreHref?: string;
  moreText?: string;
  align?: 'center' | 'left';
  /** 门户风格：标题左侧橙红竖条（仅 align=left 时生效） */
  bar?: boolean;
}

export function SectionHeading({
  tag,
  title,
  description,
  moreHref,
  moreText = '查看更多',
  align = 'center',
  bar = false,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-10 flex flex-wrap items-end gap-4',
        centered ? 'flex-col items-center text-center' : 'justify-between',
      )}
    >
      <div
        className={cn(
          centered && 'flex flex-col items-center',
          bar && !centered && 'border-l-4 border-primary pl-4',
        )}
      >
        <span className="inline-block w-fit rounded-full bg-accent px-3 py-1 text-xs font-medium tracking-wider text-clay">
          {tag}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-bold text-foreground md:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        )}
      </div>
      {moreHref && (
        <Link
          href={moreHref}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-clay"
        >
          {moreText}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
