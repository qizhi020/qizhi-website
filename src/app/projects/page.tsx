import type { Metadata } from 'next';
import { PageHero } from '@/components/site/page-hero';
import { ProjectCard } from '@/components/site/project-card';
import { Reveal } from '@/components/site/reveal';
import { listProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '公益项目',
  description:
    '齐志公益核心公益项目：为儿童成长赋能（含原护苗计划、守护儿童心灵健康）、牵手阅读·齐志公益书屋、乐乐箱、儿童数字化赋能、齐宝和志宝。',
};

export default function ProjectsPage() {
  const projects = listProjects();

  return (
    <>
      <PageHero
        title="公益项目"
        crumb="公益项目"
        subtitle="从乡村阅读到心灵守护，我们用专业与坚持，陪伴每一个孩子慢慢长大"
      />
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6" aria-label="公益项目列表">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 3) * 100}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
