import Link from 'next/link';
import { Heart, Mail, MapPin, Phone } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { listProjects } from '@/lib/data';

const QUICK_LINKS = [
  { href: '/', label: '首页' },
  { href: '/about', label: '关于齐志' },
  { href: '/projects', label: '公益项目' },
  { href: '/news', label: '新闻动态' },
  { href: '/contact', label: '联系我们' },
];

export function SiteFooter() {
  const projects = listProjects({ featured: true }).slice(0, 5);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-deep text-[#e8dccf]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-4">
        {/* 机构信息 */}
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Heart className="h-5 w-5 fill-current" aria-hidden />
            </span>
            <span className="font-serif text-xl font-bold text-white">
              {siteConfig.shortName}
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#b9a793]">
            {siteConfig.name}成立于{siteConfig.founded}，是越秀区首家慈善组织，专注困境儿童心理健康成长关爱服务。
          </p>
        </div>

        {/* 快速导航 */}
        <nav aria-label="页脚导航">
          <h3 className="font-serif text-base font-semibold text-white">快速导航</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[#b9a793] transition-colors hover:text-honey"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 公益项目 */}
        <nav aria-label="公益项目导航">
          <h3 className="font-serif text-base font-semibold text-white">公益项目</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="text-[#b9a793] transition-colors hover:text-honey"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 联系方式 + 公众号 */}
        <div>
          <h3 className="font-serif text-base font-semibold text-white">联系我们</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#b9a793]">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden />
              {siteConfig.address}
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden />
              {siteConfig.phone}
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden />
              <span className="flex flex-col gap-1">
                {siteConfig.emails.map((email) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    className="transition-colors hover:text-honey"
                  >
                    {email}
                  </a>
                ))}
              </span>
            </li>
          </ul>
          {/* 微信公众号二维码（真实二维码图片，替换 public/images/wechat-qr.png 即可更新） */}
          <div className="mt-5 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wechat-qr.png"
              alt="齐志公益微信公众号二维码"
              className="h-24 w-24 rounded-lg bg-white object-contain"
              loading="lazy"
            />
            <p className="text-xs leading-relaxed text-[#b9a793]">{siteConfig.wechatNote}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-5 text-center text-xs text-[#8a7968] md:px-6">
          <p>© {year} {siteConfig.name} 版权所有</p>
          {/* 工信部要求：备案号置于页面底部中央位置，并链接至备案管理系统供公众查询核对 */}
          <p>
            <a
              href={siteConfig.icpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#f2a93b]"
            >
              {siteConfig.icp}
            </a>
          </p>
          <p>{siteConfig.charity.note}</p>
          <p>{siteConfig.charity.creditCode}</p>
          <p>{siteConfig.donation.note}</p>
        </div>
      </div>
    </footer>
  );
}
