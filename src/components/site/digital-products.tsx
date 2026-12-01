import Link from 'next/link';
import { ArrowUpRight, BookOpen, Clock, Rocket, Smile, Sprout } from 'lucide-react';
import { type DigitalProduct } from '@/lib/config';
import { getSiteConfig } from '@/lib/site-settings';
import { Reveal } from './reveal';

const ICONS: Record<DigitalProduct['icon'], typeof Rocket> = {
  rocket: Rocket,
  clock: Clock,
  sprout: Sprout,
  smile: Smile,
  'book-open': BookOpen,
};

/** 暖色系渐变（禁用冷色） */
const THEMES: Record<DigitalProduct['theme'], string> = {
  orange: 'from-[#DE5B23] to-[#F07B3F]',
  amber: 'from-[#ED9A25] to-[#F5B74E]',
  green: 'from-[#7A9E46] to-[#9DBC68]',
  rose: 'from-[#D9635B] to-[#E8897E]',
  yellow: 'from-[#D9A62E] to-[#EFC65C]',
};

/** 判断是否为外部链接（外链新标签页打开，站内路由用 Link 无刷新跳转） */
function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** 儿童数字化产品矩阵：一排彩色入口卡片（站内路由或外链均可配置） */
export function DigitalProducts() {
  const siteConfig = getSiteConfig();
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {siteConfig.digitalProducts.map((product, index) => {
        const Icon = ICONS[product.icon];
        const cardClass = `group flex h-full flex-col rounded-2xl bg-gradient-to-br ${THEMES[product.theme]} p-5 text-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-16px_rgba(222,91,35,0.45)]`;
        const cardBody = (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <h3 className="mt-4 font-serif text-lg font-bold">{product.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-white/85">{product.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-white/90 transition-colors group-hover:text-white">
              立即进入
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </>
        );
        return (
          <Reveal key={product.name} delay={index * 80}>
            {isExternal(product.url) ? (
              <a href={product.url} target="_blank" rel="noopener noreferrer" className={cardClass}>
                {cardBody}
              </a>
            ) : (
              <Link href={product.url} className={cardClass}>
                {cardBody}
              </Link>
            )}
          </Reveal>
        );
      })}
    </div>
  );
}
