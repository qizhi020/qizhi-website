import { HandHeart, Heart, ShieldCheck } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';

interface DonationButtonsProps {
  /** light: 浅色背景上；dark: 橙色/深色背景上 */
  variant?: 'light' | 'dark';
  className?: string;
  showNote?: boolean;
}

/** 捐赠入口按钮组：参与月捐 + 立即捐赠（外链合规公募平台） */
export function DonationButtons({ variant = 'light', className, showNote = true }: DonationButtonsProps) {
  const onDark = variant === 'dark';
  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div className="flex flex-wrap justify-center gap-3 md:gap-4">
        <a
          href={siteConfig.donation.monthlyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all md:text-base',
            onDark
              ? 'bg-white text-clay shadow-lg hover:-translate-y-0.5 hover:shadow-xl'
              : 'border-2 border-primary bg-white px-6 text-clay hover:-translate-y-0.5 hover:bg-accent',
          )}
        >
          <HandHeart className="h-5 w-5" aria-hidden />
          参与月捐
        </a>
        <a
          href={siteConfig.donation.oneTimeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all md:text-base',
            onDark
              ? 'border-2 border-white/80 text-white hover:-translate-y-0.5 hover:bg-white/10'
              : 'bg-primary text-primary-foreground shadow-lg hover:-translate-y-0.5 hover:bg-clay hover:shadow-xl',
          )}
        >
          <Heart className="h-5 w-5 fill-current" aria-hidden />
          立即捐赠
        </a>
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
