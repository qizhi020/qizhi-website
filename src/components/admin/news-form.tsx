'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { NewsItem } from '@/lib/data';
import { siteConfig } from '@/lib/config';
import { CoverImageField } from './cover-image-field';

const inputCls =
  'w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

interface Props {
  initial?: NewsItem;
}

export function NewsForm({ initial }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [form, setForm] = useState({
    slug: initial?.slug ?? '',
    title: initial?.title ?? '',
    category: initial?.category ?? siteConfig.activityCategories[0] ?? '机构动态',
    summary: initial?.summary ?? '',
    content: initial?.content ?? '',
    cover_image: initial?.cover_image ?? '',
    is_headline: initial ? initial.is_headline === 1 : false,
    published_at: initial?.published_at ?? new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(isEdit ? `/api/admin/news/${initial!.id}` : '/api/admin/news', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || '保存失败');
        return;
      }
      router.push('/admin/news');
      router.refresh();
    } catch {
      setError('网络错误，请重试');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5 rounded-xl border border-border bg-white p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">标识（slug，用于网址）</label>
          <input
            type="text"
            required
            disabled={isEdit}
            value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
            placeholder="如 reading-room-46"
            className={inputCls + ' disabled:bg-black/5 disabled:text-muted-foreground'}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {isEdit ? '已发布内容的标识不可修改，避免旧链接失效' : '小写字母/数字/连字符，创建后不可修改'}
          </p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">发布日期</label>
          <input
            type="date"
            required
            value={form.published_at}
            onChange={(e) => set('published_at', e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">新闻标题</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">分类（对应首页活动花絮 Tab）</label>
          <input
            type="text"
            list="news-categories"
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className={inputCls}
          />
          <datalist id="news-categories">
            {siteConfig.activityCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_headline}
            onChange={(e) => set('is_headline', e.target.checked)}
            className="h-4 w-4 accent-[#DE5B23]"
          />
          设为公益头条（首页大图区，建议不超过 3 条）
        </label>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">摘要</label>
        <textarea
          rows={2}
          value={form.summary}
          onChange={(e) => set('summary', e.target.value)}
          className={inputCls}
        />
      </div>
      <CoverImageField value={form.cover_image} onChange={(v) => set('cover_image', v)} />
      <div>
        <label className="mb-1.5 block text-sm font-medium">正文内容</label>
        <textarea
          rows={14}
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          className={inputCls + ' font-mono text-[13px] leading-relaxed'}
          placeholder={'正文段落……\n\n## 小标题\n- 列表项'}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          格式：`## ` 大标题、`### ` 小标题、`- ` 列表项，空行分段
        </p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3 border-t border-border pt-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-clay disabled:opacity-60"
        >
          {saving ? '保存中…' : isEdit ? '保存修改' : '发布新闻'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/news')}
          className="rounded-lg border border-border px-6 py-2.5 text-sm transition hover:bg-accent"
        >
          取消
        </button>
      </div>
    </form>
  );
}
