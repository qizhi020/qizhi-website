import Link from 'next/link';
import { ArrowRight, CheckCircle2, HandHeart, Users } from 'lucide-react';
import { getSiteConfig } from '@/lib/site-settings';
import { Reveal } from './reveal';

/** 月捐合伙人 / 志愿者招募入口卡片 */
export function RecruitCTA() {
  const siteConfig = getSiteConfig();
  const { monthlyPartner, volunteer } = siteConfig.recruit;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* 月捐合伙人 */}
      <Reveal>
        <div className="flex h-full flex-col rounded-2xl bg-gradient-to-br from-primary to-clay p-7 text-white shadow-lg md:p-9">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <HandHeart className="h-6 w-6" aria-hidden />
          </span>
          <h3 className="mt-5 font-serif text-2xl font-bold">{monthlyPartner.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/85 md:text-base">
            {monthlyPartner.desc}
          </p>
          <ul className="mt-5 flex-1 space-y-2.5">
            {monthlyPartner.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-white/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          {monthlyPartner.external ? (
            <a
              href={monthlyPartner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-primary shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {monthlyPartner.cta}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          ) : (
            <Link
              href={monthlyPartner.url}
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-primary shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {monthlyPartner.cta}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
          <p className="mt-4 text-xs text-white/70">{siteConfig.donation.note}</p>
        </div>
      </Reveal>

      {/* 志愿者招募 */}
      <Reveal delay={120}>
        <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-7 shadow-sm md:p-9">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-clay">
            <Users className="h-6 w-6" aria-hidden />
          </span>
          <h3 className="mt-5 font-serif text-2xl font-bold text-foreground">{volunteer.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
            {volunteer.desc}
          </p>
          <ul className="mt-5 flex-1 space-y-2.5">
            {volunteer.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          {volunteer.external ? (
            <a
              href={volunteer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-clay"
            >
              {volunteer.cta}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          ) : (
            <Link
              href={volunteer.url}
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-clay"
            >
              {volunteer.cta}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </Reveal>
    </div>
  );
}
