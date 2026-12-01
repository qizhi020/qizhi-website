import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminLoggedIn } from './admin-auth';
import type { ProjectInput, NewsInput } from './data';

/** 后台 API 共用：鉴权、参数解析、缓存刷新 */

export async function ensureAdmin(): Promise<NextResponse | null> {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: '未登录或会话已过期' }, { status: 401 });
  }
  return null;
}

/** 内容变更后刷新全站页面缓存，保存即发布 */
export function refreshSite(): void {
  revalidatePath('/', 'layout');
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function asNumber(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,80}$/;

type ParseResult<T> = { data: T } | { error: string };

function parseBase(body: unknown): { base?: { slug: string; title: string; category: string; summary: string; content: string; cover_image: string }; error?: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const base = {
    slug: asString(b.slug),
    title: asString(b.title),
    category: asString(b.category) || '机构动态',
    summary: asString(b.summary),
    content: asString(b.content),
    cover_image: asString(b.cover_image),
  };
  if (!SLUG_RE.test(base.slug)) return { error: '标识（slug）需为 2-81 位小写字母、数字或连字符，如 my-news-2026' };
  if (!base.title) return { error: '标题不能为空' };
  if (base.cover_image && !base.cover_image.startsWith('/') && !base.cover_image.startsWith('https://')) {
    return { error: '封面图需为站内路径（/images/...）或 https:// 外链' };
  }
  return { base };
}

export function parseProjectInput(body: unknown): ParseResult<ProjectInput> {
  const { base, error } = parseBase(body);
  if (error || !base) return { error: error || '参数错误' };
  const b = (body ?? {}) as Record<string, unknown>;
  return {
    data: {
      ...base,
      is_featured: b.is_featured ? 1 : 0,
      sort_order: asNumber(b.sort_order),
    },
  };
}

export function parseNewsInput(body: unknown): ParseResult<NewsInput> {
  const { base, error } = parseBase(body);
  if (error || !base) return { error: error || '参数错误' };
  const b = (body ?? {}) as Record<string, unknown>;
  const publishedAt = asString(b.published_at) || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) return { error: '发布日期格式应为 YYYY-MM-DD' };
  return {
    data: {
      ...base,
      is_headline: b.is_headline ? 1 : 0,
      published_at: publishedAt,
    },
  };
}
