import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { listNews } from '@/lib/data';
import { DeleteButton } from '@/components/admin/delete-button';

export const dynamic = 'force-dynamic';

export default function AdminNewsPage() {
  const news = listNews({ page: 1, pageSize: 500 }).list;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">新闻动态</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {news.length} 条新闻，勾选头条可推送到首页公益头条区</p>
        </div>
        <Link
          href="/admin/news/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-clay"
        >
          <PlusCircle className="h-4 w-4" /> 发布新闻
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border bg-[#faf6ef] text-left text-muted-foreground">
              <th className="px-4 py-3 font-medium">标题</th>
              <th className="px-4 py-3 font-medium">分类</th>
              <th className="px-4 py-3 font-medium">发布日期</th>
              <th className="px-4 py-3 font-medium">头条</th>
              <th className="px-4 py-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {news.map((n) => (
              <tr key={n.id} className="border-b border-border last:border-0">
                <td className="max-w-[320px] px-4 py-3">
                  <p className="truncate font-medium text-foreground">{n.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">/news/{n.slug}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{n.category}</td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">{n.published_at}</td>
                <td className="px-4 py-3">
                  {n.is_headline === 1 ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">头条</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/news/${n.slug}`} target="_blank" className="text-muted-foreground hover:underline">
                      查看
                    </Link>
                    <Link href={`/admin/news/${n.id}`} className="text-clay hover:underline">
                      编辑
                    </Link>
                    <DeleteButton
                      endpoint={`/api/admin/news/${n.id}`}
                      confirmText={`确定删除新闻「${n.title}」吗？删除后前台将立即移除，且不可恢复。`}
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
