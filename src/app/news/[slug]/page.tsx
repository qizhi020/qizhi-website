import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { RichContent } from '@/components/site/rich-content';
import { getNewsBySlug, getNewsNeighbors, listNewsSeoEntries } from '@/lib/data';
import { siteConfig } from '@/lib/config';

/** 构建时生成全部文章；后台新增的文章在首次访问时按需静态生成。 */
export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return listNewsSeoEntries().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const news = getNewsBySlug(slug);
  if (!news) return { title: '新闻不存在', robots: { index: false, follow: false } };
  const canonical = `/news/${news.slug}`;
  return {
    title: news.title,
    description: news.summary,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'article',
      url: canonical,
      title: news.title,
      description: news.summary,
      images: news.cover_image ? [{ url: news.cover_image, alt: news.title }] : undefined,
      publishedTime: news.published_at,
      authors: [siteConfig.name],
      section: news.category,
      tags: [news.category],
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const news = getNewsBySlug(slug);
  if (!news) notFound();
  const neighbors = getNewsNeighbors(slug);
  const articleUrl = `${siteConfig.siteUrl}/news/${news.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: news.title,
    description: news.summary,
    image: news.cover_image
      ? [new URL(news.cover_image, `${siteConfig.siteUrl}/`).toString()]
      : undefined,
    datePublished: news.published_at,
    inLanguage: 'zh-CN',
    isAccessibleForFree: true,
    mainEntityOfPage: articleUrl,
    author: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.siteUrl },
    publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.siteUrl },
  };

  return (
    <>
      <PageHero title={news.title} crumb="新闻动态" subtitle={news.summary} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <article className="mx-auto max-w-4xl px-4 py-12 md:px-6">
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-clay">
            {news.category}
          </span>
          <time
            dateTime={news.published_at}
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <CalendarDays className="h-4 w-4" aria-hidden />
            {news.published_at}
          </time>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={news.cover_image}
          alt={news.title}
          className="mt-5 aspect-video w-full rounded-2xl border border-border object-cover shadow-sm"
        />

        <div className="mt-8">
          <RichContent content={news.content} />
        </div>

        {/* 上一篇 / 下一篇 */}
        <nav
          className="mt-12 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:justify-between"
          aria-label="新闻导航"
        >
          {neighbors.prev ? (
            <Link
              href={`/news/${neighbors.prev.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden />
              <span className="max-w-[16rem]">
                上一篇
                <span className="mt-0.5 block truncate font-medium text-foreground">
                  {neighbors.prev.title}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {neighbors.next ? (
            <Link
              href={`/news/${neighbors.next.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary sm:text-right"
            >
              <span className="max-w-[16rem]">
                下一篇
                <span className="mt-0.5 block truncate font-medium text-foreground">
                  {neighbors.next.title}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </>
  );
}
