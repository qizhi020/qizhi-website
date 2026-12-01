import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProjectById } from '@/lib/data';
import { ProjectForm } from '@/components/admin/project-form';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminProjectEditPage({ params }: Props) {
  const { id } = await params;
  const isNew = id === 'new';
  const project = isNew ? undefined : (getProjectById(Number(id)) ?? undefined);
  if (!isNew && !project) notFound();

  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-muted-foreground hover:text-clay">
        ← 返回项目列表
      </Link>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-foreground">
        {isNew ? '新建公益项目' : `编辑：${project!.title}`}
      </h1>
      <div className="mt-5">
        <ProjectForm initial={project} />
      </div>
    </div>
  );
}
