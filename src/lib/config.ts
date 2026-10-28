/**
 * 站点全局配置
 * ---------------------------------------------------------------
 * 捐赠外链、联系方式、统计数字、备案号、合作伙伴等均集中在此维护，
 * 后续替换真实信息时只需修改本文件。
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

  /** 联系方式（占位信息，请替换为机构真实信息） */
  address: '广东省广州市越秀区', // TODO: 补充详细办公地址
  phone: '020-8352 6666', // TODO: 占位电话，替换为真实联系电话
  email: 'qizhigongyi@example.org', // TODO: 占位邮箱，替换为真实邮箱
  icp: '粤ICP备XXXXXXXX号', // TODO: 备案号占位，上线前替换

  /** 捐赠跳转（站内不做交易，跳合规公募平台） */
  donation: {
    /** 「参与月捐」外链（TODO: 替换为联劝网/爱德基金会真实月捐链接） */
    monthlyUrl: 'https://example.com/monthly',
    /** 「立即捐赠 / 一次性捐赠」外链（TODO: 替换为真实捐赠链接） */
    oneTimeUrl: 'https://example.com/donate',
    /** 按钮旁的合规说明 */
    note: '善款由具备公开募捐资格的合作基金会接收',
  },

  /** 首页捐赠数据（可配置） */
  stats: {
    totalDonation: 3860000, // 历史累计捐赠（元）
    yearDonation: 528000, // 本年累计捐赠（元）
    lastMonthDonation: 46800, // 上月累计捐赠（元）
  },

  /** 项目成果数据带（可配置） */
  impact: [
    { label: '公益书屋', value: 40, suffix: '间' },
    { label: '受益学校', value: 56, suffix: '所' },
    { label: '受益师生', value: 38000, suffix: '人' },
    { label: '捐赠图书', value: 120000, suffix: '册' },
  ] as ImpactItem[],

  /** 首页轮播 Banner */
  banners: [
    {
      image: '/images/banners/banner-1.jpg',
      title: '牵手阅读 · 点亮乡村阅读之光',
      subtitle: '自2015年起建成约40间公益书屋，捐赠图书及物资价值超300万元',
      ctaText: '了解公益项目',
      ctaHref: '/projects',
    },
    {
      image: '/images/banners/banner-2.jpg',
      title: '为儿童成长赋能 · 守护心灵健康',
      subtitle: '让每一个孩子都被看见、被倾听、被关爱',
      ctaText: '参与月捐',
      ctaHref: 'https://example.com/monthly',
      external: true,
    },
    {
      image: '/images/banners/banner-3.jpg',
      title: '护苗计划 · 守护每一次向阳生长',
      subtitle: '微心愿、品格教育、个案管理，陪伴困境儿童健康成长',
      ctaText: '立即捐赠',
      ctaHref: 'https://example.com/donate',
      external: true,
    },
  ] as BannerSlide[],

  /** 合作伙伴 Logo 墙（文字占位，可替换为真实 Logo 图） */
  partners: [
    '乐高集团',
    '联劝公益',
    '爱德基金会',
    '广东省慈善总会',
    '广州市慈善会',
    '越秀区志愿者协会',
    '华南师范大学志愿服务队',
    '羊城社区公益联盟',
  ],

  /** 页脚公众号说明 */
  wechatNote: '扫码关注「齐志公益」微信公众号',
} as const;

export type SiteConfig = typeof siteConfig;
