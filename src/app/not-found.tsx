import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
      <Heart className="h-12 w-12 text-primary" aria-hidden />
      <h1 className="mt-6 font-serif text-5xl font-bold text-foreground">404</h1>
      <p className="mt-4 text-muted-foreground">
        很抱歉，您访问的页面走丢了
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-clay"
      >
        返回首页
      </Link>
    </div>
  );
}
