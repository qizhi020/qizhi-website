import { redirect } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, FolderKanban, Newspaper, Mail, ExternalLink, Settings } from 'lucide-react';
import { isAdminLoggedIn } from '@/lib/admin-auth';
import { LogoutButton } from '@/components/admin/logout-button';

export const dynamic = 'force-dynamic';

const navItems = [
  { href: '/admin', label: '管理首页', icon: LayoutDashboard },
  { href: '/admin/projects', label: '公益项目', icon: FolderKanban },
  { href: '/admin/news', label: '新闻动态', icon: Newspaper },
  { href: '/admin/messages', label: '访客留言', icon: Mail },
  { href: '/admin/settings', label: '站点设置', icon: Settings },
];

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdminLoggedIn())) redirect('/admin/login');

  return (
    <div className="min-h-screen bg-[#faf6ef] lg:flex">
      <aside className="bg-[#2E1F14] text-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-56 lg:flex-col">
        <div className="flex items-center gap-3 px-5 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-mark.png" alt="齐志公益" className="h-10 w-10 rounded-full bg-white p-1" />
          <div>
            <p className="font-serif text-base font-semibold">齐志公益</p>
            <p className="text-xs text-[#b9a894]">内容管理后台</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-[#e8dccf] transition hover:bg-white/10 hover:text-white"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden space-y-3 px-5 pb-6 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 text-sm text-[#b9a894] transition hover:text-white"
          >
            <ExternalLink className="h-4 w-4" /> 查看网站前台
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col lg:pl-56">
        <div className="flex items-center justify-end gap-4 border-b border-border bg-white px-4 py-2.5 lg:hidden">
          <Link href="/" target="_blank" className="text-sm text-muted-foreground">查看前台</Link>
          <LogoutButton className="w-auto" />
        </div>
        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
