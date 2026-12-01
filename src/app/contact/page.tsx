import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/site/contact-form';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { siteConfig } from '@/lib/config';
import { getSiteConfig } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '联系我们',
  description: `联系${siteConfig.name}：${siteConfig.address}，期待与您携手同行公益之路。`,
};

const OFFICE_HOURS = '周一至周五 9:00 – 18:00';

export default function ContactPage() {
  const siteConfig = getSiteConfig();
  const CONTACT_ITEMS = [
    { icon: MapPin, label: '机构地址', value: siteConfig.address },
    { icon: Phone, label: '联系电话', value: siteConfig.phone },
    { icon: Mail, label: '电子邮箱', value: siteConfig.emails.join(' / ') },
    { icon: Clock, label: '办公时间', value: OFFICE_HOURS },
  ];
  return (
    <>
      <PageHero
        title="联系我们"
        crumb="联系我们"
        subtitle="无论是一份捐赠、一次合作，还是一句鼓励，我们都期待听到您的声音"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6" aria-label="联系方式与留言">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* 左侧：联系信息 + 地图占位 */}
          <div className="space-y-6 lg:col-span-2">
            <Reveal>
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <h2 className="font-serif text-xl font-bold text-foreground">联系方式</h2>
                <ul className="mt-5 space-y-5">
                  {CONTACT_ITEMS.map((item) => (
                    <li key={item.label} className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <item.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-xs text-muted-foreground">{item.label}</p>
                        <p className="mt-1 text-sm font-medium text-foreground">{item.value}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* 地图占位 */}
            <Reveal delay={120}>
              <div
                className="flex h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 bg-[#fdf3e4] text-center"
                role="img"
                aria-label="机构位置地图占位"
              >
                <MapPin className="h-8 w-8 text-primary" aria-hidden />
                <p className="text-sm font-medium text-foreground">{siteConfig.address}</p>
                <p className="text-xs text-muted-foreground">地图加载区域（可接入高德/百度地图）</p>
              </div>
            </Reveal>
          </div>

          {/* 右侧：留言表单 */}
          <Reveal delay={200} className="lg:col-span-3">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
