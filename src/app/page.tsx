import { BookOpen, HandHeart, Library, School, ShieldCheck, Users } from 'lucide-react';
import { ActivityGallery } from '@/components/site/activity-gallery';
import { BannerCarousel } from '@/components/site/banner-carousel';
import { CountUp } from '@/components/site/count-up';
import { DigitalProducts } from '@/components/site/digital-products';
import { DonationButtons } from '@/components/site/donation-cta';
import { HeadlineNews } from '@/components/site/headline-news';
import { NewsCard } from '@/components/site/news-card';
import { PartnerWall } from '@/components/site/partner-wall';
import { ProjectCard } from '@/components/site/project-card';
import { RecruitCTA } from '@/components/site/recruit-cta';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { getSiteConfig } from '@/lib/site-settings';
import { getNewsCategories, listHeadlineNews, listLatestNews, listProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

const IMPACT_ICONS = [Library, School, Users, BookOpen] as const;

/** 捐赠支持带（CTA + 慈善资质背书） */
function DonationBand() {
  const siteConfig = getSiteConfig();
  const badges = siteConfig.charity.note.split(' · ');
  return (
    <section
      className="bg-gradient-to-r from-primary via-[#e8703a] to-honey text-white"
      aria-label="捐赠支持"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 text-center md:px-6">
        <h2 className="font-serif text-2xl font-bold md:text-3xl">您的每一份支持，都落到实处</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 md:text-base">
          您的捐赠将用于困境儿童的素养提升、心理健康关爱与乡村公益书屋建设。
          点击按钮进入月捐项目页，了解资金用途与项目进展。
        </p>
        <DonationButtons variant="dark" className="mt-8" />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs text-white/90">
          {badges.map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 backdrop-blur"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 项目成果数据带 */
function ImpactBand() {
  const siteConfig = getSiteConfig();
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
              <p className="mt-1.5 text-sm text-white/75">
                {item.label}
                {'note' in item && item.note && (
                  <span className="ml-1 text-xs text-white/50">（{item.note}）</span>
                )}
              </p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  const siteConfig = getSiteConfig();
  const projects = listProjects({ featured: true });
  const headlines = listHeadlineNews(3);
  const latestNews = listLatestNews(6);
  const activityCategories = getNewsCategories();

  return (
    <>
      {/* ① 大幅轮播 Banner */}
      <BannerCarousel slides={siteConfig.banners} />

      {/* ② 公益头条（1 大 2 小） */}
      {headlines.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 md:px-6" aria-label="公益头条">
          <SectionHeading
            tag="公益头条"
            title="聚焦齐志，看见每一份改变"
            moreHref="/news"
            moreText="更多资讯"
            align="left"
            bar
          />
          <HeadlineNews items={headlines} />
        </section>
      )}

      {/* ③ 捐赠数据 + 捐赠入口 */}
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

      {/* ⑤ 儿童数字化产品矩阵 */}
      <section className="bg-[#fdf3e4]" aria-label="儿童数字化产品矩阵">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <SectionHeading
            tag="数字化产品"
            title="儿童数字化产品矩阵"
            description="把优质的素养教育与心理支持，送到每一个孩子的指尖"
          />
          <DigitalProducts />
        </div>
      </section>

      {/* ⑥ 活动花絮（分类 Tab 筛选） */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="活动花絮">
        <SectionHeading
          tag="活动花絮"
          title="每一个瞬间，都值得记录"
          description="志愿活动、项目进展与媒体报道，见证孩子们向阳生长的每一步"
          align="center"
        />
        <ActivityGallery categories={activityCategories} />
      </section>

      {/* ⑦ 月捐合伙人 / 志愿者招募 */}
      <section className="bg-[#fdf3e4]" aria-label="加入我们">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <SectionHeading
            tag="加入我们"
            title="与齐志同行，让爱成为一种习惯"
            description="无论是一次捐赠、每月坚持，还是亲身参与志愿服务，都是守护孩子的力量"
          />
          <RecruitCTA />
        </div>
      </section>

      {/* ⑧ 项目成果数据带 */}
      <ImpactBand />

      {/* ⑨ 综合资讯 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="综合资讯">
        <SectionHeading
          tag="综合资讯"
          title="公益路上，步履不停"
          moreHref="/news"
          moreText="更多动态"
          align="left"
          bar
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((news, index) => (
            <Reveal key={news.slug} delay={(index % 3) * 100}>
              <NewsCard news={news} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ⑩ 合作伙伴 Logo 墙 */}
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
