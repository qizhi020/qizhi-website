import type { Metadata, Viewport } from 'next';
import { SiteHeader } from '@/components/site/header';
import { SiteFooter } from '@/components/site/footer';
import { siteConfig } from '@/lib/config';
import { getSiteConfig } from '@/lib/site-settings';
import './globals.css';

/**
 * 独立官网 SEO 设置（www.qizhi020.com）
 * - metadataBase 决定 canonical / OG 等绝对链接的域名，跟随 siteConfig.siteUrl
 *   （生产环境固定为 https://www.qizhi020.com，可用 SITE_URL 环境变量覆盖）
 * - 站内页面链接均为相对路径，不依赖任何具体域名
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.shortName} - ${siteConfig.name}`,
    template: `%s - ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name }],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    title: `${siteConfig.shortName} - ${siteConfig.name}`,
    description: siteConfig.description,
    url: '/',
    siteName: `${siteConfig.shortName}（${siteConfig.name}）`,
    locale: 'zh_CN',
    type: 'website',
    images: [{ url: '/images/banners/banner-1.jpg', width: 2560, height: 1440, alt: siteConfig.slogan }],
  },
};

export const viewport: Viewport = {
  themeColor: '#de5b23',
};

/** 结构化数据：帮助搜索引擎理解机构身份（独立官网品牌） */
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NGO',
  name: siteConfig.name,
  alternateName: siteConfig.shortName,
  url: siteConfig.siteUrl,
  slogan: siteConfig.slogan,
  description: siteConfig.description,
  foundingDate: '2014-02',
  email: siteConfig.emails[0],
  telephone: siteConfig.phone,
  address: {
    '@type': 'PostalAddress',
    addressRegion: '广东省',
    addressLocality: '广州市越秀区',
    addressCountry: 'CN',
  },
  nonprofitStatus: 'NonprofitType',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <SiteHeader donation={getSiteConfig().donation} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
