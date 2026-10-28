import { BookOpen, HandHeart, Library, School, Users } from 'lucide-react';
import { BannerCarousel } from '@/components/site/banner-carousel';
import { CountUp } from '@/components/site/count-up';
import { DonationButtons } from '@/components/site/donation-cta';
import { NewsCard } from '@/components/site/news-card';
import { PartnerWall } from '@/components/site/partner-wall';
import { ProjectCard } from '@/components/site/project-card';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { siteConfig } from '@/lib/config';
import { listLatestNews, listProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

const IMPACT_ICONS = [Library, School, Users, BookOpen] as const;

/** 捐赠数据带（历史累计 / 本年累计 / 上月累计） */
function DonationBand() {
  const items = [
    { label: '历史累计捐赠', value: siteConfig.stats.totalDonation },
    { label: '本年累计捐赠', value: siteConfig.stats.yearDonation },
    { label: '上月累计捐赠', value: siteConfig.stats.lastMonthDonation },
  ];
  return (
    <section
      className="bg-gradient-to-r from-primary via-[#e8703a] to-honey text-white"
      aria-label="捐赠数据"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="grid gap-8 text-center md:grid-cols-3 md:gap-6">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col items-center">
              <p className="text-sm font-medium tracking-wide text-white/85">{item.label}</p>
              <CountUp
                value={item.value}
                prefix="¥"
                className="mt-2 font-serif text-3xl font-bold md:text-4xl"
              />
            </div>
          ))}
        </div>
        <DonationButtons variant="dark" className="mt-10" />
      </div>
    </section>
  );
}

/** 项目成果数据带 */
function ImpactBand() {
  return (
    <section className="bg-deep text-white" aria-label="项目成果">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 md:grid-cols-4 md:px-6">
        {siteConfig.impact.map((item, index) => {
          const Icon = IMPACT_ICONS[index % IMPACT_ICONS.length];
          return (
            <Reveal key={item.label} delay={index * 100} className="flex flex-col items-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-honey/20 text-honey">
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <CountUp
                value={item.value}
                suffix={item.suffix}
                className="mt-3 font-serif text-3xl font-bold text-honey md:text-4xl"
              />
              <p className="mt-1.5 text-sm text-white/75">{item.label}</p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  const projects = listProjects({ featured: true });
  const latestNews = listLatestNews(3);

  return (
    <>
      {/* ① 大幅轮播 Banner */}
      <BannerCarousel slides={siteConfig.banners} />

      {/* ② 捐赠数据 + ③ 捐赠入口 */}
      <DonationBand />

      {/* ④ 公益项目卡片网格 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="公益项目">
        <SectionHeading
          tag="公益项目"
          title="用爱浇灌每一次成长"
          description="从乡村阅读到心灵守护，每一个项目都承载着对孩子最真挚的关爱"
          moreHref="/projects"
          moreText="查看全部项目"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 3) * 100}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ⑤ 项目成果数据带 */}
      <ImpactBand />

      {/* ⑥ 最新动态 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="最新动态">
        <SectionHeading
          tag="新闻动态"
          title="公益路上，步履不停"
          moreHref="/news"
          moreText="更多动态"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((news, index) => (
            <Reveal key={news.slug} delay={(index % 3) * 100}>
              <NewsCard news={news} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ⑦ 合作伙伴 Logo 墙 */}
      <section className="bg-[#fdf3e4]" aria-label="合作伙伴">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <SectionHeading
            tag="合作伙伴"
            title="携手同行，让爱传递"
            description="感谢每一位同行者，与我们一起守护孩子们的成长"
          />
          <PartnerWall partners={siteConfig.partners} />
        </div>
      </section>

      {/* 底部公益主张 CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-primary to-clay px-6 py-12 text-center text-white shadow-xl md:py-16">
            <HandHeart className="mx-auto h-10 w-10 text-honey" aria-hidden />
            <h2 className="mt-4 font-serif text-2xl font-bold md:text-3xl">
              您的每一份善意，都是孩子未来的光
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 md:text-base">
              加入月捐，用持续的陪伴守护困境儿童的心灵健康与阅读梦想
            </p>
            <DonationButtons variant="dark" className="mt-8" showNote={false} />
          </div>
        </Reveal>
      </section>
    </>
  );
}
