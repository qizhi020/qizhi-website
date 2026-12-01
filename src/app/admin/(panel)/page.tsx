import Link from 'next/link';
import { FolderKanban, Newspaper, Mail, PlusCircle } from 'lucide-react';
import { listProjects, listNews, listMessages } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  const projects = listProjects();
  const newsTotal = listNews({ page: 1, pageSize: 1 }).total;
  const messages = listMessages(200);

  const cards = [
    { label: '公益项目', count: projects.length, href: '/admin/projects', icon: FolderKanban },
    { label: '新闻动态', count: newsTotal, href: '/admin/news', icon: Newspaper },
    { label: '访客留言', count: messages.length, href: '/admin/messages', icon: Mail },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl font-semibold text-foreground">管理首页</h1>
      <p className="mt-1 text-sm text-muted-foreground">在这里发布和修改网站内容，保存后前台立即更新，无需重启服务。</p>

      {!process.env.ADMIN_PASSWORD && (
        <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          安全提醒：当前正在使用默认管理密码。请尽快在服务器环境变量中设置
          <code className="mx-1 rounded bg-amber-100 px-1">ADMIN_PASSWORD</code>
          和 <code className="mx-1 rounded bg-amber-100 px-1">ADMIN_SECRET</code> 并重启服务，详见部署文档。
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <card.icon className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-foreground">{card.count}</p>
            <p className="mt-1 text-sm text-muted-foreground">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-clay"
        >
          <PlusCircle className="h-4 w-4" /> 新建公益项目
        </Link>
        <Link
          href="/admin/news/new"
          className="inline-flex items-center gap-2 rounded-lg border border-primary/60 bg-white px-4 py-2.5 text-sm font-medium text-clay transition hover:bg-accent"
        >
          <PlusCircle className="h-4 w-4" /> 发布新闻动态
        </Link>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-white p-5">
        <h2 className="font-serif text-lg font-semibold text-foreground">如何发布和修改内容？</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>在左侧选择「公益项目」或「新闻动态」，点击「新建」填写标题、正文并上传封面图。</li>
          <li>点击「发布 / 保存修改」后内容立即上线，首页、列表页和详情页同步更新。</li>
          <li>新闻勾选「设为公益头条」后会出现在首页头条大图区（建议不超过 3 条）。</li>
          <li>项目勾选「首页推荐」后会出现在首页项目区和页脚导航；「排序值」越小越靠前。</li>
          <li>「访客留言」中可查看联系页收到的咨询，处理后可删除。</li>
          <li>「站点设置」中可修改联系方式、成果统计数字、轮播图、捐赠入口、数字产品、招募与合作伙伴，保存后立即生效。</li>
        </ol>
      </div>
    </div>
  );
}
