import { redirect } from 'next/navigation';
import Link from 'next/link';
import { isAdminLoggedIn } from '@/lib/admin-auth';
import { LoginForm } from '@/components/admin/login-form';
import { siteConfig } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await isAdminLoggedIn()) redirect('/admin');

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#2E1F14] px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl bg-card p-8 shadow-2xl">
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-mark.png" alt={siteConfig.name} className="mx-auto h-14 w-14" />
            <h1 className="mt-4 font-serif text-xl font-semibold text-foreground">齐志公益 · 内容管理后台</h1>
            <p className="mt-1 text-sm text-muted-foreground">登录后可发布和修改网站内容</p>
          </div>
          <LoginForm />
        </div>
        <p className="mt-4 text-center text-xs text-[#b9a894]">
          <Link href="/" className="hover:text-white">← 返回网站首页</Link>
        </p>
      </div>
    </main>
  );
}
