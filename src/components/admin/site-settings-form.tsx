'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import type { SiteSettings } from '@/lib/site-settings';
import type { BannerSlide, DigitalProduct, ImpactItem, RecruitEntry } from '@/lib/config';
import { CoverImageField } from './cover-image-field';

const inputCls =
  'w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-medium text-muted-foreground">{children}</label>;
}

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-white p-5">
      <h2 className="font-serif text-lg font-semibold text-foreground">{title}</h2>
      {desc && <p className="mt-1 text-xs text-muted-foreground">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const isExternalUrl = (url: string) => /^https?:\/\//.test(url);

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initial);
  const [emailsText, setEmailsText] = useState(initial.emails.join('\n'));
  const [highlightsText, setHighlightsText] = useState({
    monthlyPartner: initial.recruit.monthlyPartner.highlights.join('\n'),
    volunteer: initial.recruit.volunteer.highlights.join('\n'),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const patch = (p: Partial<SiteSettings>) => setForm((prev) => ({ ...prev, ...p }));

  const updateItem = <K extends 'impact' | 'banners' | 'digitalProducts' | 'partners'>(
    key: K,
    index: number,
    item: SiteSettings[K][number],
  ) => {
    const list = [...form[key]] as SiteSettings[K];
    list[index] = item;
    patch({ [key]: list } as Partial<SiteSettings>);
  };

  const removeItem = (key: 'impact' | 'banners' | 'digitalProducts' | 'partners', index: number) => {
    patch({ [key]: form[key].filter((_, i) => i !== index) } as Partial<SiteSettings>);
  };

  const patchRecruit = (key: 'monthlyPartner' | 'volunteer', entry: RecruitEntry) =>
    setForm((prev) => ({ ...prev, recruit: { ...prev.recruit, [key]: entry } }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const payload: SiteSettings = {
      ...form,
      emails: emailsText.split('\n').map((s) => s.trim()).filter(Boolean),
      banners: form.banners.map((b) => ({ ...b, external: isExternalUrl(b.ctaHref) })),
      recruit: {
        monthlyPartner: {
          ...form.recruit.monthlyPartner,
          highlights: highlightsText.monthlyPartner.split('\n').map((s) => s.trim()).filter(Boolean),
          external: isExternalUrl(form.recruit.monthlyPartner.url),
        },
        volunteer: {
          ...form.recruit.volunteer,
          highlights: highlightsText.volunteer.split('\n').map((s) => s.trim()).filter(Boolean),
          external: isExternalUrl(form.recruit.volunteer.url),
        },
      },
    };
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ ok: false, text: data.error || '保存失败' });
        return;
      }
      setMessage({ ok: true, text: '已保存，前台已立即更新' });
      router.refresh();
    } catch {
      setMessage({ ok: false, text: '网络错误，请重试' });
    } finally {
      setSaving(false);
    }
  };

  const recruitSection = (key: 'monthlyPartner' | 'volunteer', title: string) => {
    const entry = form.recruit[key];
    return (
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label>标题</Label>
            <input className={inputCls} value={entry.title} onChange={(e) => patchRecruit(key, { ...entry, title: e.target.value })} />
          </div>
          <div>
            <Label>按钮文字</Label>
            <input className={inputCls} value={entry.cta} onChange={(e) => patchRecruit(key, { ...entry, cta: e.target.value })} />
          </div>
        </div>
        <div className="mt-3">
          <Label>描述</Label>
          <input className={inputCls} value={entry.desc} onChange={(e) => patchRecruit(key, { ...entry, desc: e.target.value })} />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label>跳转链接（站内 / 或 https:// 外链）</Label>
            <input className={inputCls} value={entry.url} onChange={(e) => patchRecruit(key, { ...entry, url: e.target.value })} />
          </div>
          <div>
            <Label>亮点（每行一条）</Label>
            <textarea
              rows={3}
              className={inputCls}
              value={highlightsText[key]}
              onChange={(e) => setHighlightsText((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-5">
      <Section title="联系方式" desc="展示在页脚、联系我们与关于齐志页面">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>机构地址</Label>
            <input className={inputCls} value={form.address} onChange={(e) => patch({ address: e.target.value })} />
          </div>
          <div>
            <Label>联系电话</Label>
            <input className={inputCls} value={form.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>电子邮箱（每行一个）</Label>
            <textarea rows={2} className={inputCls} value={emailsText} onChange={(e) => setEmailsText(e.target.value)} />
          </div>
          <div>
            <Label>公众号二维码旁说明</Label>
            <textarea rows={2} className={inputCls} value={form.wechatNote} onChange={(e) => patch({ wechatNote: e.target.value })} />
          </div>
        </div>
      </Section>

      <Section title="成果统计数字" desc="首页深色数据带，数字带滚动动画；建议保持 4 项">
        {form.impact.map((item: ImpactItem, i) => (
          <div key={i} className="grid grid-cols-[1fr_110px_80px_1fr_32px] items-end gap-2 max-sm:grid-cols-2">
            <div>
              <Label>名称</Label>
              <input className={inputCls} value={item.label} onChange={(e) => updateItem('impact', i, { ...item, label: e.target.value })} />
            </div>
            <div>
              <Label>数值</Label>
              <input
                type="number"
                className={inputCls}
                value={item.value}
                onChange={(e) => updateItem('impact', i, { ...item, value: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>单位</Label>
              <input className={inputCls} value={item.suffix} onChange={(e) => updateItem('impact', i, { ...item, suffix: e.target.value })} />
            </div>
            <div>
              <Label>备注（可选，如「持续更新」）</Label>
              <input className={inputCls} value={item.note ?? ''} onChange={(e) => updateItem('impact', i, { ...item, note: e.target.value })} />
            </div>
            <button type="button" aria-label="删除该项" onClick={() => removeItem('impact', i)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ impact: [...form.impact, { label: '', value: 0, suffix: '' }] })}
          className="inline-flex items-center gap-1.5 text-sm text-clay hover:underline"
        >
          <Plus className="h-4 w-4" /> 添加一项
        </button>
      </Section>

      <Section title="首页轮播图" desc="建议横版大图（2560×1440）；按钮链接支持站内路径或 https:// 外链">
        {form.banners.map((b: BannerSlide, i) => (
          <div key={i} className="rounded-lg border border-border p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">第 {i + 1} 张</p>
              <button type="button" onClick={() => removeItem('banners', i)} className="text-xs text-red-600 hover:underline">
                删除此张
              </button>
            </div>
            <CoverImageField value={b.image} onChange={(v) => updateItem('banners', i, { ...b, image: v })} />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <Label>主标题</Label>
                <input className={inputCls} value={b.title} onChange={(e) => updateItem('banners', i, { ...b, title: e.target.value })} />
              </div>
              <div>
                <Label>副标题</Label>
                <input className={inputCls} value={b.subtitle} onChange={(e) => updateItem('banners', i, { ...b, subtitle: e.target.value })} />
              </div>
              <div>
                <Label>按钮文字</Label>
                <input className={inputCls} value={b.ctaText} onChange={(e) => updateItem('banners', i, { ...b, ctaText: e.target.value })} />
              </div>
              <div>
                <Label>按钮链接</Label>
                <input className={inputCls} value={b.ctaHref} onChange={(e) => updateItem('banners', i, { ...b, ctaHref: e.target.value })} />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ banners: [...form.banners, { image: '', title: '', subtitle: '', ctaText: '了解更多', ctaHref: '/projects' }] })}
          className="inline-flex items-center gap-1.5 text-sm text-clay hover:underline"
        >
          <Plus className="h-4 w-4" /> 添加轮播图
        </button>
      </Section>

      <Section title="捐赠与资质" desc="捐赠按钮跳转地址；接入公募平台后替换为 https:// 外链即可">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>「参与月捐」链接</Label>
            <input
              className={inputCls}
              value={form.donation.monthlyUrl}
              onChange={(e) => patch({ donation: { ...form.donation, monthlyUrl: e.target.value } })}
            />
          </div>
          <div>
            <Label>「立即捐赠」链接</Label>
            <input
              className={inputCls}
              value={form.donation.oneTimeUrl}
              onChange={(e) => patch({ donation: { ...form.donation, oneTimeUrl: e.target.value } })}
            />
          </div>
        </div>
        <div>
          <Label>捐赠按钮旁合规说明</Label>
          <input
            className={inputCls}
            value={form.donation.note}
            onChange={(e) => patch({ donation: { ...form.donation, note: e.target.value } })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>慈善组织资质说明（页脚 / 捐赠区徽章）</Label>
            <input
              className={inputCls}
              value={form.charity.note}
              onChange={(e) => patch({ charity: { ...form.charity, note: e.target.value } })}
            />
          </div>
          <div>
            <Label>统一社会信用代码</Label>
            <input
              className={inputCls}
              value={form.charity.creditCode}
              onChange={(e) => patch({ charity: { ...form.charity, creditCode: e.target.value } })}
            />
          </div>
        </div>
        <div>
          <Label>ICP 备案号</Label>
          <input className={inputCls} value={form.icp} onChange={(e) => patch({ icp: e.target.value })} />
        </div>
      </Section>

      <Section title="儿童数字化产品矩阵" desc="首页彩色入口卡片；图标与配色从预设中选择">
        {form.digitalProducts.map((p: DigitalProduct, i) => (
          <div key={i} className="rounded-lg border border-border p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>产品名称</Label>
                <input className={inputCls} value={p.name} onChange={(e) => updateItem('digitalProducts', i, { ...p, name: e.target.value })} />
              </div>
              <div>
                <Label>链接</Label>
                <input className={inputCls} value={p.url} onChange={(e) => updateItem('digitalProducts', i, { ...p, url: e.target.value })} />
              </div>
            </div>
            <div className="mt-3">
              <Label>描述</Label>
              <input className={inputCls} value={p.desc} onChange={(e) => updateItem('digitalProducts', i, { ...p, desc: e.target.value })} />
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <Label>图标</Label>
                <select
                  className={inputCls + ' w-36'}
                  value={p.icon}
                  onChange={(e) => updateItem('digitalProducts', i, { ...p, icon: e.target.value as DigitalProduct['icon'] })}
                >
                  <option value="rocket">火箭</option>
                  <option value="clock">时钟</option>
                  <option value="sprout">嫩芽</option>
                  <option value="smile">笑脸</option>
                  <option value="book-open">书本</option>
                </select>
              </div>
              <div>
                <Label>配色</Label>
                <select
                  className={inputCls + ' w-36'}
                  value={p.theme}
                  onChange={(e) => updateItem('digitalProducts', i, { ...p, theme: e.target.value as DigitalProduct['theme'] })}
                >
                  <option value="orange">暖橙</option>
                  <option value="amber">杏黄</option>
                  <option value="green">暖绿</option>
                  <option value="rose">暖粉</option>
                  <option value="yellow">暖黄</option>
                </select>
              </div>
              <button type="button" onClick={() => removeItem('digitalProducts', i)} className="ml-auto text-xs text-red-600 hover:underline">
                删除此产品
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ digitalProducts: [...form.digitalProducts, { name: '', desc: '', url: '/projects', icon: 'rocket', theme: 'orange' }] })}
          className="inline-flex items-center gap-1.5 text-sm text-clay hover:underline"
        >
          <Plus className="h-4 w-4" /> 添加产品
        </button>
      </Section>

      <Section title="招募入口" desc="首页「月捐合伙人 / 志愿者招募」两张卡片">
        {recruitSection('monthlyPartner', '月捐合伙人')}
        {recruitSection('volunteer', '志愿者招募')}
      </Section>

      <Section title="合作伙伴" desc="首页合作伙伴墙，按顺序展示">
        {form.partners.map((p, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="flex-1">
              <Label>名称</Label>
              <input className={inputCls} value={p.name} onChange={(e) => updateItem('partners', i, { ...p, name: e.target.value })} />
            </div>
            <div className="flex-1">
              <Label>备注（可选）</Label>
              <input className={inputCls} value={p.note ?? ''} onChange={(e) => updateItem('partners', i, { ...p, note: e.target.value })} />
            </div>
            <button type="button" aria-label="删除该伙伴" onClick={() => removeItem('partners', i)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ partners: [...form.partners, { name: '', note: '' }] })}
          className="inline-flex items-center gap-1.5 text-sm text-clay hover:underline"
        >
          <Plus className="h-4 w-4" /> 添加合作伙伴
        </button>
      </Section>

      <div className="sticky bottom-4 flex items-center gap-4 rounded-xl border border-border bg-white/95 p-4 shadow-lg backdrop-blur">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-8 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-clay disabled:opacity-60"
        >
          {saving ? '保存中…' : '保存站点设置'}
        </button>
        {message && <p className={message.ok ? 'text-sm text-green-700' : 'text-sm text-red-600'}>{message.text}</p>}
      </div>
    </form>
  );
}
