import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';
import { listNewsSeoEntries, listProjects } from '@/lib/data';

/** sitemap 实时读取轻量索引，确保后台新增文章无需重新构建即可被搜索引擎发现。 */
export const dynamic = 'force-dynamic';

function absoluteUrl(path: string): string {
  return new URL(path, `${siteConfig.siteUrl}/`).toString();
}

function toIsoDate(value: string): string | undefined {
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00Z`
    : value.includes('T')
      ? value
      : `${value.replace(' ', 'T')}Z`;
  const timestamp = Date.parse(normalized);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/about'), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/projects'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/news'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/contact'), changeFrequency: 'monthly', priority: 0.6 },
  ];

  const projects: MetadataRoute.Sitemap = listProjects().map((project) => ({
    url: absoluteUrl(`/projects/${project.slug}`),
    lastModified: toIsoDate(project.created_at),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const news: MetadataRoute.Sitemap = listNewsSeoEntries().map((entry) => ({
    url: absoluteUrl(`/news/${entry.slug}`),
    lastModified: toIsoDate(entry.published_at),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticPages, ...projects, ...news];
}
