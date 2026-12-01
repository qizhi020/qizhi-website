import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getNewsById } from '@/lib/data';
import { NewsForm } from '@/components/admin/news-form';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminNewsEditPage({ params }: Props) {
  const { id } = await params;
  const isNew = id === 'new';
  const news = isNew ? undefined : (getNewsById(Number(id)) ?? undefined);
  if (!isNew && !news) notFound();

  return (
    <div>
      <Link href="/admin/news" className="text-sm text-muted-foreground hover:text-clay">
        ← 返回新闻列表
      </Link>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-foreground">
        {isNew ? '发布新闻动态' : `编辑：${news!.title}`}
      </h1>
      <div className="mt-5">
        <NewsForm initial={news} />
      </div>
    </div>
  );
}
