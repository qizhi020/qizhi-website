import { getSiteSettings } from '@/lib/site-settings';
import { SiteSettingsForm } from '@/components/admin/site-settings-form';

export const dynamic = 'force-dynamic';

export default function AdminSettingsPage() {
  const settings = getSiteSettings();

  return (
    <div>
      <h1 className="font-serif text-2xl font-semibold text-foreground">站点设置</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        联系方式、统计数字、轮播图、捐赠入口、数字产品、招募与合作伙伴；保存后前台立即更新。
      </p>
      <div className="mt-6">
        <SiteSettingsForm initial={settings} />
      </div>
    </div>
  );
}
