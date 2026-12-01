import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { listProjects } from '@/lib/data';
import { DeleteButton } from '@/components/admin/delete-button';

export const dynamic = 'force-dynamic';

export default function AdminProjectsPage() {
  const projects = listProjects();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">公益项目</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {projects.length} 个项目，保存修改后前台立即更新</p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-clay"
        >
          <PlusCircle className="h-4 w-4" /> 新建项目
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-[#faf6ef] text-left text-muted-foreground">
              <th className="px-4 py-3 font-medium">项目</th>
              <th className="px-4 py-3 font-medium">分类</th>
              <th className="px-4 py-3 font-medium">首页推荐</th>
              <th className="px-4 py-3 font-medium">排序</th>
              <th className="px-4 py-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{p.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">/projects/{p.slug}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{p.category || '—'}</td>
                <td className="px-4 py-3">
                  {p.is_featured === 1 ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-clay">推荐中</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">否</span>
                  )}
                </td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">{p.sort_order}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/projects/${p.slug}`} target="_blank" className="text-muted-foreground hover:underline">
                      查看
                    </Link>
                    <Link href={`/admin/projects/${p.id}`} className="text-clay hover:underline">
                      编辑
                    </Link>
                    <DeleteButton
                      endpoint={`/api/admin/projects/${p.id}`}
                      confirmText={`确定删除项目「${p.title}」吗？删除后前台将立即移除，且不可恢复。`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
