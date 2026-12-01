'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton({ className = 'w-full' }: { className?: string }) {
  const router = useRouter();
  const onLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };
  return (
    <button
      onClick={onLogout}
      className={`rounded-lg border border-white/20 bg-[#2E1F14] px-3 py-2 text-sm text-[#e8dccf] transition hover:bg-white/10 ${className}`}
    >
      退出登录
    </button>
  );
}
