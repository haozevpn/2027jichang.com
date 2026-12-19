import type { APIRoute } from 'astro';
import { OPEN_INDEX_NAV } from '../config/site';
import { allArticleTasks, allClients, getActiveProviders } from '../lib/data';

export interface SearchCatalogItem {
  type: 'provider' | 'article' | 'tool' | 'client' | 'nav';
  title: string;
  subtitle: string;
  url: string;
  tags?: string[];
}

export const GET: APIRoute = async () => {
  const items: SearchCatalogItem[] = [
    ...OPEN_INDEX_NAV.map((n) => ({
      type: 'nav' as const,
      title: `${n.id} ${n.label}`,
      subtitle: `站内核心频道 · ${n.href}`,
      url: n.href,
      tags: [n.label],
    })),
    ...getActiveProviders().map((p) => ({
      type: 'provider' as const,
      title: p.name,
      subtitle: `${p.lineTypes.join('/')} · ${p.minPureMonthlyCNY ? `月付¥${p.minPureMonthlyCNY}起` : '见套餐表'} · ${p.couponCode ? `优惠码 ${p.couponCode}` : '无优惠码'}`,
      url: `/providers/${p.slug}/`,
      tags: [p.slug, ...p.lineTypes, ...p.protocols],
    })),
    ...allClients.map((c) => ({
      type: 'client' as const,
      title: `${c.name} (${c.latestVersion})`,
      subtitle: `${c.platforms.join(' / ')} · ${c.core}`,
      url: c.guideUrl,
      tags: c.platforms,
    })),
    ...[
      { name: '机场智能选购器', desc: '按预算、流量、周期与设备数过滤', url: '/tools/finder/' },
      { name: '机场套餐对比器', desc: '同时对比 2–4 个真实套餐与单价', url: '/compare/' },
      { name: '流量消耗计算器', desc: '估算视频、AI与远程办公月消耗GB', url: '/tools/traffic/' },
      { name: '优惠码价格计算器', desc: '计算首单8折与阶梯折扣实付金额', url: '/tools/discount/' },
      { name: '每GB流量成本计算器', desc: '区分月付/年付/不限时核实每GB成本', url: '/tools/unit-cost/' },
      { name: '年度订阅费用计算器', desc: '对照月付×12、年付与阶梯年总费用', url: '/tools/annual-cost/' },
      { name: '文件传输时间计算器', desc: '按有效带宽估算GB级传输耗时', url: '/tools/transfer/' },
      { name: '网络延迟记录工具', desc: '记录本地HTTP基准RTT与局限说明', url: '/tools/latency/' },
    ].map((t) => ({
      type: 'tool' as const,
      title: t.name,
      subtitle: t.desc,
      url: t.url,
      tags: ['工具', '计算器'],
    })),
    ...allArticleTasks
      .filter((t) => t.disposition === 'standalone_article')
      .map((a) => ({
        type: 'article' as const,
        title: a.publishTitle,
        subtitle: `${a.group} · 关键词: ${a.keyword}`,
        url: a.targetUrl,
        tags: [a.keyword, ...a.secondaryKeywords],
      })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
