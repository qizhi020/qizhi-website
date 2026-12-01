import { cache } from 'react';
import { getDb } from './db';
import {
  siteConfig,
  type BannerSlide,
  type DigitalProduct,
  type ImpactItem,
  type RecruitEntry,
  type SiteConfig,
} from './config';

/**
 * 站点设置（后台「站点设置」页可编辑的内容）
 * - 默认值来自 src/lib/config.ts；后台保存后整体存入 SQLite settings 表
 * - getSiteConfig() 返回「默认配置 + 数据库设置」合并结果，前台组件统一走这里
 */

export interface SiteSettings {
  /** 联系方式 */
  address: string;
  phone: string;
  emails: string[];
  wechatNote: string;
  icp: string;
  /** 慈善资质（页脚小字） */
  charity: { note: string; creditCode: string };
  /** 捐赠入口 */
  donation: { monthlyUrl: string; oneTimeUrl: string; note: string };
  /** 项目成果数据带 */
  impact: ImpactItem[];
  /** 首页轮播 */
  banners: BannerSlide[];
  /** 儿童数字化产品矩阵 */
  digitalProducts: DigitalProduct[];
  /** 招募入口 */
  recruit: { monthlyPartner: RecruitEntry; volunteer: RecruitEntry };
  /** 合作伙伴 */
  partners: { name: string; note?: string }[];
}

const SETTINGS_KEY = 'site';

/** 默认设置：取自 config.ts（深拷贝，避免运行时互相引用） */
export function defaultSiteSettings(): SiteSettings {
  return JSON.parse(
    JSON.stringify({
      address: siteConfig.address,
      phone: siteConfig.phone,
      emails: siteConfig.emails,
      wechatNote: siteConfig.wechatNote,
      icp: siteConfig.icp,
      charity: siteConfig.charity,
      donation: siteConfig.donation,
      impact: siteConfig.impact,
      banners: siteConfig.banners,
      digitalProducts: siteConfig.digitalProducts,
      recruit: siteConfig.recruit,
      partners: siteConfig.partners,
    }),
  ) as SiteSettings;
}

/** 惰性确保设置表存在（开发环境 HMR 复用旧连接时也能生效，无需重建数据库） */
function ensureTable() {
  getDb().exec(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);
}

function readStored(): Partial<SiteSettings> | null {
  ensureTable();
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(SETTINGS_KEY) as
    | { value: string }
    | undefined;
  if (!row) return null;
  try {
    return JSON.parse(row.value) as Partial<SiteSettings>;
  } catch {
    return null;
  }
}

/** 当前生效的站点设置：数据库值优先，缺省字段回退默认配置 */
export function getSiteSettings(): SiteSettings {
  const stored = readStored();
  const defaults = defaultSiteSettings();
  if (!stored) return defaults;
  return {
    ...defaults,
    ...stored,
    charity: { ...defaults.charity, ...stored.charity },
    donation: { ...defaults.donation, ...stored.donation },
    recruit: {
      monthlyPartner: { ...defaults.recruit.monthlyPartner, ...stored.recruit?.monthlyPartner },
      volunteer: { ...defaults.recruit.volunteer, ...stored.recruit?.volunteer },
    },
  };
}

export function saveSiteSettings(settings: SiteSettings): void {
  ensureTable();
  getDb()
    .prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    )
    .run(SETTINGS_KEY, JSON.stringify(settings));
}

/** 前台使用的完整站点配置（静态配置 + 数据库站点设置），按请求去重 */
export const getSiteConfig = cache((): SiteConfig => {
  return { ...siteConfig, ...getSiteSettings() };
});

/* ---------------- 后台保存时的参数校验 ---------------- */

type ParseResult = { data: SiteSettings } | { error: string };

const ICONS = ['rocket', 'clock', 'sprout', 'smile', 'book-open'] as const;
const THEMES = ['orange', 'amber', 'green', 'rose', 'yellow'] as const;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function str(v: unknown, max = 500): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function validUrl(v: string): boolean {
  return v === '' || v.startsWith('/') || v.startsWith('https://');
}

function strList(v: unknown, max: number, itemMax = 200): string[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, max).map((x) => str(x, itemMax)).filter(Boolean);
}

export function parseSiteSettings(input: unknown): ParseResult {
  if (!isRecord(input)) return { error: '参数格式错误' };
  const defaults = defaultSiteSettings();

  const address = str(input.address, 200) || defaults.address;
  const phone = str(input.phone, 100) || defaults.phone;
  const emails = strList(input.emails, 5, 100);
  const wechatNote = str(input.wechatNote, 200) || defaults.wechatNote;
  const icp = str(input.icp, 100) || defaults.icp;

  const charityIn = isRecord(input.charity) ? input.charity : {};
  const donationIn = isRecord(input.donation) ? input.donation : {};
  const donation = {
    monthlyUrl: str(donationIn.monthlyUrl, 500) || defaults.donation.monthlyUrl,
    oneTimeUrl: str(donationIn.oneTimeUrl, 500) || defaults.donation.oneTimeUrl,
    note: str(donationIn.note, 200),
  };
  if (!validUrl(donation.monthlyUrl) || !validUrl(donation.oneTimeUrl)) {
    return { error: '捐赠入口需为站内路径（/...）或 https:// 外链' };
  }

  if (!Array.isArray(input.impact) || input.impact.length < 1 || input.impact.length > 8) {
    return { error: '成果数字需保留 1-8 项' };
  }
  const impact: ImpactItem[] = [];
  for (const raw of input.impact.slice(0, 8)) {
    if (!isRecord(raw)) return { error: '成果数字格式错误' };
    const label = str(raw.label, 50);
    const value = Number(raw.value);
    if (!label || !Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
      return { error: '成果数字需填写名称和有效数值（0-10 亿）' };
    }
    const note = str(raw.note, 50);
    impact.push({ label, value: Math.round(value), suffix: str(raw.suffix, 20), ...(note ? { note } : {}) });
  }

  if (!Array.isArray(input.banners) || input.banners.length < 1 || input.banners.length > 8) {
    return { error: '轮播图需保留 1-8 张' };
  }
  const banners: BannerSlide[] = [];
  for (const raw of input.banners.slice(0, 8)) {
    if (!isRecord(raw)) return { error: '轮播图格式错误' };
    const image = str(raw.image, 500);
    const title = str(raw.title, 100);
    const ctaHref = str(raw.ctaHref, 500);
    if (!image || !title) return { error: '每张轮播图需填写图片和标题' };
    if (!validUrl(image)) return { error: '轮播图片需为站内路径或 https:// 外链' };
    if (!validUrl(ctaHref)) return { error: '轮播按钮链接需为站内路径或 https:// 外链' };
    banners.push({
      image,
      title,
      subtitle: str(raw.subtitle, 200),
      ctaText: str(raw.ctaText, 30) || '了解更多',
      ctaHref: ctaHref || '/projects',
      external: raw.external === true,
    });
  }

  if (!Array.isArray(input.digitalProducts) || input.digitalProducts.length > 8) {
    return { error: '数字产品最多 8 个' };
  }
  const digitalProducts: DigitalProduct[] = [];
  for (const raw of input.digitalProducts.slice(0, 8)) {
    if (!isRecord(raw)) return { error: '数字产品格式错误' };
    const name = str(raw.name, 50);
    const url = str(raw.url, 500);
    if (!name) return { error: '数字产品需填写名称' };
    if (!validUrl(url)) return { error: '数字产品链接需为站内路径或 https:// 外链' };
    const icon = ICONS.includes(raw.icon as (typeof ICONS)[number]) ? (raw.icon as DigitalProduct['icon']) : 'rocket';
    const theme = THEMES.includes(raw.theme as (typeof THEMES)[number]) ? (raw.theme as DigitalProduct['theme']) : 'orange';
    digitalProducts.push({ name, desc: str(raw.desc, 200), url: url || '/projects', icon, theme });
  }

  const recruitIn = isRecord(input.recruit) ? input.recruit : {};
  const parseRecruit = (raw: unknown, fb: RecruitEntry): RecruitEntry => {
    const r = isRecord(raw) ? raw : {};
    const url = str(r.url, 500);
    return {
      title: str(r.title, 50) || fb.title,
      desc: str(r.desc, 200),
      highlights: strList(r.highlights, 6, 100),
      url: validUrl(url) && url ? url : fb.url,
      external: r.external === true,
      cta: str(r.cta, 30) || fb.cta,
    };
  };
  const recruit = {
    monthlyPartner: parseRecruit(recruitIn.monthlyPartner, defaults.recruit.monthlyPartner),
    volunteer: parseRecruit(recruitIn.volunteer, defaults.recruit.volunteer),
  };

  if (!Array.isArray(input.partners) || input.partners.length > 40) {
    return { error: '合作伙伴最多 40 个' };
  }
  const partners: { name: string; note?: string }[] = [];
  for (const raw of input.partners.slice(0, 40)) {
    if (!isRecord(raw)) return { error: '合作伙伴格式错误' };
    const name = str(raw.name, 100);
    if (!name) return { error: '合作伙伴需填写名称（空白行请先删除）' };
    const note = str(raw.note, 200);
    partners.push(note ? { name, note } : { name });
  }

  return {
    data: {
      address,
      phone,
      emails: emails.length ? emails : defaults.emails,
      wechatNote,
      icp,
      charity: {
        note: str(charityIn.note, 200),
        creditCode: str(charityIn.creditCode, 100),
      },
      donation,
      impact,
      banners,
      digitalProducts,
      recruit,
      partners,
    },
  };
}
