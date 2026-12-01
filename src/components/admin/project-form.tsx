'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Project } from '@/lib/data';
import { CoverImageField } from './cover-image-field';

const inputCls =
  'w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

interface Props {
  initial?: Project;
}

export function ProjectForm({ initial }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [form, setForm] = useState({
    slug: initial?.slug ?? '',
    title: initial?.title ?? '',
    category: initial?.category ?? '公益项目',
    summary: initial?.summary ?? '',
    content: initial?.content ?? '',
    cover_image: initial?.cover_image ?? '',
    is_featured: initial ? initial.is_featured === 1 : true,
    sort_order: initial?.sort_order ?? 0,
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
      const res = await fetch(isEdit ? `/api/admin/projects/${initial!.id}` : '/api/admin/projects', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || '保存失败');
        return;
      }
      router.push('/admin/projects');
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
            placeholder="如 reading-room"
            className={inputCls + ' disabled:bg-black/5 disabled:text-muted-foreground'}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {isEdit ? '已发布内容的标识不可修改，避免旧链接失效' : '小写字母/数字/连字符，创建后不可修改'}
          </p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">项目分类</label>
          <input
            type="text"
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className={inputCls}
            placeholder="如 月捐项目 / 阅读推广"
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">项目标题</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">摘要（列表卡片展示）</label>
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
          placeholder={'## 项目背景\n正文段落……\n\n## 项目内容\n### 小标题\n- 列表项'}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          格式：`## ` 大标题、`### ` 小标题、`- ` 列表项，空行分段
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_featured}
            onChange={(e) => set('is_featured', e.target.checked)}
            className="h-4 w-4 accent-[#DE5B23]"
          />
          首页推荐（展示在首页项目区与页脚）
        </label>
        <label className="flex items-center gap-2 text-sm">
          排序值
          <input
            type="number"
            value={form.sort_order}
            onChange={(e) => set('sort_order', Number(e.target.value))}
            className="w-24 rounded-lg border border-border px-3 py-2 text-sm"
          />
          <span className="text-xs text-muted-foreground">越小越靠前</span>
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3 border-t border-border pt-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-clay disabled:opacity-60"
        >
          {saving ? '保存中…' : isEdit ? '保存修改' : '发布项目'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/projects')}
          className="rounded-lg border border-border px-6 py-2.5 text-sm transition hover:bg-accent"
        >
          取消
        </button>
      </div>
    </form>
  );
}
