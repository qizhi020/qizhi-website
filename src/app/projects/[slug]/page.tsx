import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, HandHeart } from 'lucide-react';
import { DonationButtons } from '@/components/site/donation-cta';
import { PageHero } from '@/components/site/page-hero';
import { RichContent } from '@/components/site/rich-content';
import { getProjectBySlug, getProjectNeighbors, listProjects } from '@/lib/data';

/** 项目详情同样支持构建时静态生成与新增项目按需静态生成。 */
export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return listProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: '项目不存在', robots: { index: false, follow: false } };
  const canonical = `/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: canonical,
      title: project.title,
      description: project.summary,
      images: project.cover_image ? [{ url: project.cover_image, alt: project.title }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const neighbors = getProjectNeighbors(slug);

  return (
    <>
      <PageHero title={project.title} crumb="公益项目" subtitle={project.summary} />

      <article className="mx-auto max-w-4xl px-4 py-12 md:px-6">
        <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-medium text-clay">
          {project.category}
        </span>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.cover_image}
          alt={project.title}
          className="mt-5 aspect-video w-full rounded-2xl border border-border object-cover shadow-sm"
        />

        <div className="mt-8">
          <RichContent content={project.content} />
        </div>

        {/* 捐赠引导 */}
        <div className="mt-12 rounded-2xl bg-gradient-to-br from-primary to-clay px-6 py-10 text-center text-white">
          <HandHeart className="mx-auto h-9 w-9 text-honey" aria-hidden />
          <h2 className="mt-3 font-serif text-xl font-bold md:text-2xl">
            支持「{project.title}」
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-white/85">
            您的每一份善意，都将化为孩子们成长路上的温暖力量
          </p>
          <DonationButtons variant="dark" className="mt-6" showNote={false} />
        </div>

        {/* 上一篇 / 下一篇 */}
        <nav
          className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:justify-between"
          aria-label="项目导航"
        >
          {neighbors.prev ? (
            <Link
              href={`/projects/${neighbors.prev.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden />
              <span>
                上一个项目
                <span className="mt-0.5 block font-medium text-foreground">{neighbors.prev.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {neighbors.next ? (
            <Link
              href={`/projects/${neighbors.next.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary sm:text-right"
            >
              <span>
                下一个项目
                <span className="mt-0.5 block font-medium text-foreground">{neighbors.next.title}</span>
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
