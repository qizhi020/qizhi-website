'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HandHeart, Heart, Menu, X } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: '首页' },
  { href: '/about', label: '关于齐志' },
  { href: '/projects', label: '公益项目' },
  { href: '/news', label: '新闻动态' },
  { href: '/contact', label: '联系我们' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-6">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="齐志公益首页">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm md:h-11 md:w-11">
            <Heart className="h-5 w-5 fill-current md:h-6 md:w-6" aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-xl font-bold text-foreground md:text-2xl">
              {siteConfig.shortName}
            </span>
            <span className="hidden text-[10px] tracking-wide text-muted-foreground sm:block">
              {siteConfig.name}
            </span>
          </span>
        </Link>

        {/* PC 导航 */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors',
                isActive(item.href)
                  ? 'text-primary'
                  : 'text-foreground/80 hover:bg-accent hover:text-primary',
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-primary" />
              )}
            </Link>
          ))}
        </nav>

        {/* 捐赠按钮（外链公募平台） */}
        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={siteConfig.donation.monthlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/60 px-4 py-2 text-sm font-medium text-clay transition-colors hover:bg-accent"
          >
            <HandHeart className="h-4 w-4" aria-hidden />
            参与月捐
          </a>
          <a
            href={siteConfig.donation.oneTimeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-clay"
          >
            <Heart className="h-4 w-4 fill-current" aria-hidden />
            立即捐赠
          </a>
        </div>

        {/* 移动端汉堡按钮 */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* 移动端菜单 */}
      {menuOpen && (
        <div className="border-t border-border bg-cream lg:hidden">
          <nav className="mx-auto max-w-7xl space-y-1 px-4 py-4" aria-label="移动端导航">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'block rounded-lg px-4 py-3 text-base font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-accent text-primary'
                    : 'text-foreground/80 hover:bg-accent',
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="flex gap-3 pt-3">
              <a
                href={siteConfig.donation.monthlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-primary/60 px-4 py-2.5 text-sm font-medium text-clay"
              >
                <HandHeart className="h-4 w-4" aria-hidden />
                参与月捐
              </a>
              <a
                href={siteConfig.donation.oneTimeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                <Heart className="h-4 w-4 fill-current" aria-hidden />
                立即捐赠
              </a>
            </div>
            <p className="px-4 pt-2 text-xs text-muted-foreground">{siteConfig.donation.note}</p>
          </nav>
        </div>
      )}
    </header>
  );
}
