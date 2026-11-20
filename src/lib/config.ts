/**
 * 站点全局配置
 * ---------------------------------------------------------------
 * 齐志公益独立官网运营配置中心：
 * 捐赠外链、联系方式、统计数字、备案号、合作伙伴、数字化产品入口、
 * 招募入口等均集中在此维护，后续替换真实信息时只需修改本文件。
 */

export interface BannerSlide {
  image: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  /** 是否外部链接（新开标签页） */
  external?: boolean;
}

export interface ImpactItem {
  label: string;
  value: number;
  suffix: string;
  /** 备注，如「持续更新」 */
  note?: string;
}

/** 儿童数字化产品入口 */
export interface DigitalProduct {
  name: string;
  desc: string;
  /** 外链地址（占位，替换为真实产品地址） */
  url: string;
  /** 图标 key，见 digital-products.tsx 的映射 */
  icon: 'rocket' | 'clock' | 'sprout' | 'smile' | 'book-open';
  /** 暖色主题 */
  theme: 'orange' | 'amber' | 'green' | 'rose' | 'yellow';
}

export interface RecruitEntry {
  title: string;
  desc: string;
  highlights: string[];
  url: string;
  external?: boolean;
  cta: string;
}

/**
 * 解析站点绝对 URL（仅用于 SEO：canonical / OpenGraph / JSON-LD）
 * 优先级：SITE_URL > COZE_PROJECT_DOMAIN_DEFAULT > 生产兜底 www.qizhi020.com
 * 环境变量可能带也可能不带协议头，这里统一归一化。
 */
function resolveSiteUrl(): string {
  const raw = process.env.SITE_URL ?? process.env.COZE_PROJECT_DOMAIN_DEFAULT;
  if (!raw) return 'https://www.qizhi020.com';
  const withProtocol = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

export const siteConfig = {
  /** 机构信息 */
  name: '广州市越秀区齐志社会工作服务中心',
  shortName: '齐志公益',
  slogan: '为儿童成长赋能 · 守护心灵健康',
  description:
    '广州市越秀区齐志社会工作服务中心（齐志公益）成立于2014年2月，是越秀区首家慈善组织、AAA级社会组织，具有公益性捐赠税前扣除资格，专注为困境儿童提供心理健康成长关爱服务，致力于改善乡村孩子阅读条件、提升社区儿童心理健康水平。',
  keywords: [
    '齐志公益',
    '公益机构',
    '慈善组织',
    '困境儿童',
    '公益书屋',
    '儿童心理健康',
    '月捐',
    '广州公益',
  ],
  leader: '李晓辉',
  founded: '2014年2月',

  /**
   * 独立域名（官网为独立站点，不依赖任何第三方平台域名）
   * - 主域：www.qizhi020.com；裸域 qizhi020.com 在 Nginx 层 301 到 www
   * - siteUrl 仅用于 SEO 绝对链接（canonical / OpenGraph / JSON-LD）：
   *   优先取环境变量 SITE_URL，其次沙箱注入的 COZE_PROJECT_DOMAIN_DEFAULT，
   *   生产环境兜底为 https://www.qizhi020.com
   * - 站内链接一律使用相对路径，禁止写死任何域名
   */
  domain: 'www.qizhi020.com',
  apexDomain: 'qizhi020.com',
  siteUrl: resolveSiteUrl(),

  /** 联系方式（均可配置） */
  address: '广东省广州市越秀区', // TODO: 补充详细办公地址
  phone: '020-8352 6666', // TODO: 占位电话，替换为真实联系电话
  emails: ['pr@qizhi020.com', 'pr@gongyi020.com'], // 机构对外邮箱（双邮箱并列展示）
  // 工信部 ICP 备案号：2026-11-19 审核通过（qizhi020.com 服务备案号，主体为粤ICP备14025298号）
  icp: '粤ICP备14025298号-9',
  icpUrl: 'https://beian.miit.gov.cn/', // 工信部要求：页脚备案号必须链接至备案管理系统

  /** 慈善组织资质（页脚展示，占位信息请替换） */
  charity: {
    note: '广州市越秀区民政局认定慈善组织 · AAA级社会组织 · 公益性捐赠税前扣除资格',
    creditCode: '统一社会信用代码：52440104088235049H',
  },

  /**
   * 捐赠入口跳转地址
   * 当前统一指向站内月捐项目页（/projects/empower-children），使用 Link 组件站内跳转；
   * 后续接入公募平台时，替换为 https:// 开头的真实外链即可（组件会自动识别并使用新标签页打开）。
   */
  donation: {
    /** 「参与月捐」入口 */
    monthlyUrl: '/projects/empower-children',
    /** 「立即捐赠 / 一次性捐赠」入口 */
    oneTimeUrl: '/projects/empower-children',
    /** 按钮旁的合规说明 */
    note: '善款由具备公开募捐资格的合作基金会接收',
  },

  /** 项目成果数据带（可配置，持续更新） */
  impact: [
    { label: '公益书屋', value: 46, suffix: '间', note: '持续更新' },
    { label: '受益学校', value: 56, suffix: '所' },
    { label: '受益师生', value: 38000, suffix: '人' },
    { label: '捐赠图书', value: 120000, suffix: '册' },
  ] as ImpactItem[],

  /** 首页轮播 Banner */
  banners: [
    {
      image: '/images/banners/banner-1.jpg',
      title: '牵手阅读 · 点亮乡村阅读之光',
      subtitle: '自2015年起建成46间公益书屋，捐赠图书及物资价值超300万元',
      ctaText: '了解公益项目',
      ctaHref: '/projects',
    },
    {
      image: '/images/banners/banner-2.jpg',
      title: '为儿童成长赋能 · 守护心灵健康',
      subtitle: '让每一个孩子都被看见、被倾听、被关爱',
      ctaText: '参与月捐',
      ctaHref: '/projects/empower-children',
    },
    {
      image: '/images/banners/banner-3.jpg',
      title: '护苗计划 · 守护每一次向阳生长',
      subtitle: '微心愿、品格教育、个案管理，陪伴困境儿童健康成长',
      ctaText: '立即捐赠',
      ctaHref: '/projects/empower-children',
    },
  ] as BannerSlide[],

  /**
   * 儿童数字化产品矩阵
   * 一排彩色入口卡片。当前统一指向站内「儿童数字化赋能」项目页；
   * 各产品上线后，在此替换为 https:// 开头的真实外链即可（卡片会自动识别并用新标签页打开）。
   */
  digitalProducts: [
    {
      name: '儿童赋能空间站',
      desc: '困境儿童素养与心理成长的线上家园',
      url: '/projects/digital-empower',
      icon: 'rocket',
      theme: 'orange',
    },
    {
      name: '时间小管家',
      desc: '时间管理素养小游戏，玩出自律好习惯',
      url: '/projects/digital-empower',
      icon: 'clock',
      theme: 'amber',
    },
    {
      name: '科普小农场',
      desc: '在虚拟农场里上一堂生动的自然科学课',
      url: '/projects/digital-empower',
      icon: 'sprout',
      theme: 'green',
    },
    {
      name: '情绪小星球',
      desc: '跟随齐宝和志宝，探索48种情绪的奥秘',
      url: '/projects/digital-empower',
      icon: 'smile',
      theme: 'rose',
    },
    {
      name: '牵手阅读数字化平台',
      desc: '公益书屋的线上延伸，让阅读触手可及',
      url: '/projects/digital-empower',
      icon: 'book-open',
      theme: 'yellow',
    },
  ] as DigitalProduct[],

  /** 月捐合伙人 / 志愿者招募入口 */
  recruit: {
    monthlyPartner: {
      title: '月捐合伙人',
      desc: '每月一份坚持，做困境儿童成长的长期守护者',
      highlights: ['月捐30元起，随时可取消', '定期收到项目进展反馈', '专属月捐人证书与年报'],
      url: '/projects/empower-children', // 指向站内月捐项目页；后续可替换为真实月捐外链
      external: false,
      cta: '成为月捐合伙人',
    } as RecruitEntry,
    volunteer: {
      title: '志愿者招募',
      desc: '穿上橙红色马甲，与孩子一起向阳生长',
      highlights: ['阅读推广 / 活动协助 / 心理陪伴', '提供专业志愿服务培训', '记录志愿服务时长'],
      url: '/contact', // 跳联系页留言报名，也可配置外部招募链接
      cta: '报名成为志愿者',
    } as RecruitEntry,
  },

  /** 活动花絮 Tab 分类（与新闻 category 对应，顺序即展示顺序） */
  activityCategories: ['护苗计划', '齐宝和志宝', '媒体报道', '志愿活动', '关于我们'],

  /** 合作伙伴墙（机构提供真实名单，2026 更新；note 为可选备注小字；可替换为真实 Logo 图） */
  partners: [
    { name: '木棉红爱心社', note: '广东中农企业总公司 · 广州汇美思工艺品有限公司联合组建' },
    { name: '广东省千禾社区公益基金会', note: '乐乐箱活动广东合作伙伴' },
    { name: '广州鹏林照明灯具有限公司（CKC）' },
    { name: '广州市志鲲公益慈善基金会' },
    { name: '广东外语外贸大学多语课堂义教组' },
    { name: '广州东赛汽车用品有限公司' },
    { name: '广州能者国际物流服务有限公司' },
    { name: '广州慧亚数字科技有限公司' },
  ],

  /** 页脚公众号说明 */
  wechatNote: '扫码关注「齐志公益」微信公众号',
} as const;

export type SiteConfig = typeof siteConfig;
