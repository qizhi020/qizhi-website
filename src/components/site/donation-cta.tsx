import Link from 'next/link';
import { HandHeart, Heart, ShieldCheck } from 'lucide-react';
import { getSiteConfig } from '@/lib/site-settings';
import { cn } from '@/lib/utils';

interface DonationButtonsProps {
  /** light: 浅色背景上；dark: 橙色/深色背景上 */
  variant?: 'light' | 'dark';
  className?: string;
  showNote?: boolean;
}

/** 判断是否为外部链接（外部链接用新标签页打开，站内路由用 Link 无刷新跳转） */
function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

interface DonateLinkProps {
  href: string;
  className: string;
  children: React.ReactNode;
}

/** 捐赠入口链接：站内路由走 Link 无刷新跳转，外链走新标签页 */
function DonateLink({ href, className, children }: DonateLinkProps) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** 捐赠入口按钮组：参与月捐 + 立即捐赠 */
export function DonationButtons({ variant = 'light', className, showNote = true }: DonationButtonsProps) {
  const siteConfig = getSiteConfig();
  const onDark = variant === 'dark';
  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div className="flex flex-wrap justify-center gap-3 md:gap-4">
        <DonateLink
          href={siteConfig.donation.monthlyUrl}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all md:text-base',
            onDark
              ? 'bg-white text-clay shadow-lg hover:-translate-y-0.5 hover:shadow-xl'
              : 'border-2 border-primary bg-white px-6 text-clay hover:-translate-y-0.5 hover:bg-accent',
          )}
        >
          <HandHeart className="h-5 w-5" aria-hidden />
          参与月捐
        </DonateLink>
        <DonateLink
          href={siteConfig.donation.oneTimeUrl}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all md:text-base',
            onDark
              ? 'border-2 border-white/80 text-white hover:-translate-y-0.5 hover:bg-white/10'
              : 'bg-primary text-primary-foreground shadow-lg hover:-translate-y-0.5 hover:bg-clay hover:shadow-xl',
          )}
        >
          <Heart className="h-5 w-5 fill-current" aria-hidden />
          立即捐赠
        </DonateLink>
      </div>
      {showNote && (
        <p
          className={cn(
            'flex items-center gap-1.5 text-xs',
            onDark ? 'text-white/85' : 'text-muted-foreground',
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          {siteConfig.donation.note}
        </p>
      )}
    </div>
  );
}
