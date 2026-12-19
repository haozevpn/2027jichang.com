export interface NavItem {
  id: string;
  label: string;
  href: string;
  category: 'recommend' | 'directory' | 'clients' | 'knowledge' | 'tools';
}

export const SITE_CONFIG = {
  brandEn: 'LINKWISE',
  brandCn: '连线指南',
  taglineCn: '每一次连接，都值得更好的选择。',
  taglineEn: 'Find the Right Connection for Your Digital Life.',
  siteUrl: (import.meta.env?.SITE_URL || process.env.SITE_URL || 'https://2027jichang.com').replace(/\/+$/, ''),
  verifiedDate: '2026-12-17',
  verifiedMonthLabel: '2026年12月',
  defaultAuthor: 'LINKWISE 编辑与数据核验组',
  contactEmail: 'editorial@2027jichang.com',
  bingVerification:
    import.meta.env?.BING_SITE_VERIFICATION ||
    import.meta.env?.PUBLIC_BING_SITE_VERIFICATION ||
    process.env.BING_SITE_VERIFICATION ||
    process.env.PUBLIC_BING_SITE_VERIFICATION ||
    '',
  googleVerification: import.meta.env?.GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION || '',
  indexNowKey:
    import.meta.env?.INDEXNOW_KEY ||
    import.meta.env?.PUBLIC_INDEXNOW_KEY ||
    process.env.INDEXNOW_KEY ||
    process.env.PUBLIC_INDEXNOW_KEY ||
    '',
  homeSeo: {
    title: '机场推荐 2026-2027 | 机场梯子排行榜：45家稳定便宜专线对比(12月) | LINKWISE连线指南',
    description:
      '2026年12月核验更新：汇集45家在售机场与194档透明套餐账本，提供梯子推荐决策指南、稳定梯子与便宜月付机场(¥6起)、IEPL/IPLC专线、不限时按量包及Clash/小火箭官方教程，严选避雷防跑路。',
    h1: '2026-2027 机场推荐与梯子排行榜：45家在售机场透明套餐对比',
  },
  partnerOrder: [
    'jilianyun',
    'guangnianti',
    'kuaili',
    'dalaoyun',
    'sujie',
    'shunyun',
    'huanqiuti',
    'shenxing',
  ] as const,
} as const;

export const OPEN_INDEX_NAV: NavItem[] = [
  { id: '01', label: '机场推荐', href: '/recommend/', category: 'recommend' },
  { id: '02', label: '机场排行榜', href: '/ranking/', category: 'recommend' },
  { id: '03', label: '稳定机场', href: '/guides/reliability/', category: 'recommend' },
  { id: '04', label: '便宜机场', href: '/guides/budget/', category: 'recommend' },
  { id: '05', label: '专线机场', href: '/guides/dedicated/', category: 'recommend' },
  { id: '06', label: '按量机场', href: '/guides/pay-as-you-go/', category: 'recommend' },
  { id: '07', label: '不限时机场', href: '/guides/no-expiry/', category: 'recommend' },
  { id: '08', label: '大流量机场', href: '/guides/high-traffic/', category: 'recommend' },
  { id: '09', label: '机场大全', href: '/providers/', category: 'directory' },
  { id: '10', label: '机场优惠', href: '/offers/', category: 'directory' },
  { id: '11', label: '套餐对比', href: '/compare/', category: 'directory' },
  { id: '12', label: 'Clash教程', href: '/clients/clash/', category: 'clients' },
  { id: '13', label: '小火箭教程', href: '/clients/shadowrocket/', category: 'clients' },
  { id: '14', label: '客户端下载', href: '/clients/downloads/', category: 'clients' },
  { id: '15', label: '线路技术', href: '/academy/routes/', category: 'knowledge' },
  { id: '16', label: '常见问题', href: '/help/', category: 'knowledge' },
  { id: '17', label: 'AI工具', href: '/digital/ai/', category: 'knowledge' },
  { id: '18', label: '海外网站', href: '/digital/websites/', category: 'knowledge' },
  { id: '19', label: '账号教程', href: '/digital/accounts/', category: 'knowledge' },
  { id: '20', label: '网络工具', href: '/tools/', category: 'tools' },
];
