import type { Metadata } from 'next';
import { Award, BadgeCheck, Eye, HandHeart, HeartHandshake, ShieldCheck, Target, User } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: '关于齐志',
  description:
    '广州市越秀区齐志社会工作服务中心成立于2014年2月，是越秀区首家慈善组织、AAA级社会组织，专注困境儿童心理健康成长关爱服务。',
};

const MISSION_CARDS = [
  {
    icon: Target,
    title: '使命',
    text: '为困境儿童提供心理健康成长关爱服务，致力于改善乡村孩子阅读条件、提升社区儿童心理健康水平。',
  },
  {
    icon: Eye,
    title: '愿景',
    text: '让每一个孩子都被看见、被倾听、被关爱，在阅读与陪伴中拥有向阳生长的力量。',
  },
  {
    icon: HeartHandshake,
    title: '价值观',
    text: '以儿童为中心，以专业为根基，以坚持为信念，让每一份善意都落到实处。',
  },
];

const TIMELINE = [
  { year: '2014', event: '机构成立，正式注册为广州市越秀区齐志社会工作服务中心' },
  { year: '2015', event: '发起「牵手阅读·齐志公益书屋」项目，首间公益书屋在山区学校落成' },
  { year: '2020', event: '获广州市越秀区民政局认定为慈善组织，成为越秀区首家慈善组织' },
  { year: '2021', event: '获评AAA级社会组织，机构规范化建设迈上新台阶' },
  { year: '2022', event: '携手乐高集团落地「乐乐箱儿童玩乐发展计划」，服务困境与流动儿童' },
  { year: '2024', event: '公益书屋建成约40间，连续第五年获评广州地区慈善组织荣誉' },
  { year: '2025', event: '素养动画《齐宝和志宝的成长奇遇记》上线，儿童数字化产品矩阵初步成型' },
  { year: '2026', event: '第46间「齐志公益书屋」在怀集闸岗落成，月捐合伙人计划启动' },
];

const HONORS = [
  { icon: BadgeCheck, title: '越秀区首家慈善组织', desc: '2020年获广州市越秀区民政局认定' },
  { icon: Award, title: 'AAA级社会组织', desc: '社会组织等级评估最高等级之一' },
  { icon: ShieldCheck, title: '公益性捐赠税前扣除资格', desc: '捐赠可依法享受税前扣除优惠' },
  { icon: HandHeart, title: '连续五年获评慈善组织荣誉', desc: '广州地区慈善组织相关荣誉' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="关于齐志"
        crumb="关于齐志"
        subtitle="十年深耕，用专业与温暖守护困境儿童的成长"
      />

      {/* 机构简介 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="机构简介">
        <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
          <Reveal className="lg:col-span-3">
            <SectionHeading align="left" tag="机构简介" title="以专业社工服务，守护儿童心灵" />
            <div className="space-y-4 text-[15px] leading-loose text-foreground/85 md:text-base">
              <p>
                {siteConfig.name}（简称"{siteConfig.shortName}"）成立于{siteConfig.founded}，是一家专注于儿童公益领域的社会工作服务机构。
              </p>
              <p>
                机构聚焦困境儿童心理健康成长关爱服务：一方面，通过「牵手阅读·齐志公益书屋」改善乡村孩子的阅读条件，自2015年起已在广东欠发达山区学校建成约40间公益书屋，捐赠图书及物资价值超300万元；另一方面，通过「守护儿童心灵健康」「为儿童成长赋能」「护苗计划」等项目，提升社区儿童心理健康水平。
              </p>
              <p>
                机构还携手乐高集团开展「乐乐箱儿童玩乐发展计划」，并打造原创儿童IP「齐宝和志宝」，推出动画《齐宝和志宝的成长奇遇记》，用孩子喜爱的方式传播心理健康知识。
              </p>
            </div>
          </Reveal>
          <Reveal delay={150} className="lg:col-span-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-foreground">机构档案</h3>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-muted-foreground">成立时间</dt>
                  <dd className="font-medium text-foreground">{siteConfig.founded}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-muted-foreground">理事长</dt>
                  <dd className="flex items-center gap-1.5 font-medium text-foreground">
                    <User className="h-4 w-4 text-primary" aria-hidden />
                    {siteConfig.leader}
                  </dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-muted-foreground">机构性质</dt>
                  <dd className="font-medium text-foreground">慈善组织 · AAA级社会组织</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-muted-foreground">机构地址</dt>
                  <dd className="font-medium text-foreground">{siteConfig.address}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
                {['慈善组织', 'AAA级', '税前扣除资格', '连续五年荣誉'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-clay"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 使命愿景 */}
      <section className="bg-[#fdf3e4]" aria-label="使命愿景">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <SectionHeading tag="使命愿景" title="因何而立，向何而行" />
          <div className="grid gap-6 md:grid-cols-3">
            {MISSION_CARDS.map((card, index) => (
              <Reveal key={card.title} delay={index * 100}>
                <div className="h-full rounded-2xl border border-border bg-card p-7 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <card.icon className="h-7 w-7" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-foreground">{card.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{card.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 发展历程 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-label="发展历程">
        <SectionHeading tag="发展历程" title="一步一个脚印的公益之路" />
        <ol className="relative mx-auto max-w-3xl border-l-2 border-honey/50 pl-8">
          {TIMELINE.map((item, index) => (
            <li key={item.year} className="relative pb-10 last:pb-0">
              <span
                className="absolute -left-[41px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-honey bg-cream"
                aria-hidden
              >
                <span className="h-2 w-2 rounded-full bg-primary" />
              </span>
              <Reveal delay={index * 60}>
                <p className="font-serif text-lg font-bold text-primary">{item.year}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85 md:text-base">
                  {item.event}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* 荣誉资质 */}
      <section className="bg-deep" aria-label="荣誉资质">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="mb-10 text-center">
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wider text-honey">
              荣誉资质
            </span>
            <h2 className="mt-3 font-serif text-2xl font-bold text-white md:text-3xl">
              规范运作，值得信赖
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HONORS.map((honor, index) => (
              <Reveal key={honor.title} delay={index * 100}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center transition-colors hover:border-honey/40">
                  <honor.icon className="mx-auto h-8 w-8 text-honey" aria-hidden />
                  <h3 className="mt-4 font-serif text-base font-bold text-white">{honor.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{honor.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
