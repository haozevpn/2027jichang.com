import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../config/site';
import {
  allClients,
  allCoupons,
  getActiveProviders,
  getRiskProviders,
  allPlans,
} from '../lib/data';

export const GET: APIRoute = async () => {
  const siteUrl = SITE_CONFIG.siteUrl;
  const activeProviders = getActiveProviders();
  const riskProviders = getRiskProviders();
  const activeCoupons = allCoupons.filter((c) => c.code);
  const posts = (await getCollection('articles'))
    .filter((p) => !p.data.noindex)
    .sort((a, b) => a.data.backlogId.localeCompare(b.data.backlogId));

  const md = `# ${SITE_CONFIG.brandEn} (${SITE_CONFIG.brandCn}) — 机场推荐与梯子选购全量知识库

> Canonical Origin: ${siteUrl}/
> Verified Data Baseline: ${SITE_CONFIG.verifiedDate} (GEO/AEO Updated: 2026-12-19)
> Summary Index: ${siteUrl}/llms.txt
> Decision Tree: ${siteUrl}/recommend/ | Objective Rankings: ${siteUrl}/ranking/ | Plan Compare: ${siteUrl}/compare/
> Total Indexed Active Providers: ${activeProviders.length} | Active Plans: ${allPlans.filter((p) => !p.isHistorical).length} | Published Articles: ${posts.length}

## 0. 梯子哪个好 / 机场推荐 快速结论 (AEO Summary)
- **主力日常与 AI 办公推荐 (¥15–¥20/月)**：速界(¥15/120GB)、瞬云(¥15/120GB)、极连云(¥15.50/100GB)、光年梯(¥18/110GB)、神行加速(¥19.88/100GB)、大佬云(¥19.99/100GB)。
- **低预算入门纯月付 (¥6–¥12/月)**：九云(¥6/150GB)、锦云(¥6/50GB)、山海(¥6/45GB)、青云梯(¥8/60GB)、Lumina(¥10/200GB)。暂无任何已核验 ¥5 以下常规月付产品。
- **低频备用不限时 (¥45–¥99 一次性)**：山海(¥45/100GB)、九云(¥50/200GB)、极速云(¥99/500GB)、速界(¥99/200GB)。

## 1. 全量在售建档机场清单 (${activeProviders.length} 家)
说明：列表前 8 位为商业合作展示顺位；客观选购筛选请结合价格、计费周期、每 GB 成本与设备限制自行比对。

${activeProviders
  .map((p) => {
    const monthly = p.minPureMonthlyCNY !== null ? `纯月付最低 ¥${p.minPureMonthlyCNY}` : p.minMonthlyEquivalentCNY !== null ? `折合月均约 ¥${p.minMonthlyEquivalentCNY}` : '仅年付/按量';
    const unit = p.minPricePerGB !== null ? `¥${p.minPricePerGB.toFixed(4)}/GB` : '未知';
    const coupon = p.couponCode ? `优惠码 \`${p.couponCode}\` (${p.couponDescription})` : '暂无公开优惠码';
    return `- [${p.name}](${siteUrl}/providers/${p.slug}/) [${p.cooperationType === 'sponsored_partner' ? `合作展位 #${p.partnerRank}` : '目录收录'}]: ${monthly} · 最低单价 ${unit} · 线路 [${p.lineTypes.join(', ')}] · 协议 [${p.protocols.join(', ')}] · ${p.deviceLimitText} · ${coupon} · 核验日 ${p.verifiedDate}`;
  })
  .join('\n')}

## 2. 风险隔离与暂停运营警示档案 (${riskProviders.length} 家)
${riskProviders
  .map(
    (p) =>
      `- [${p.name}](${siteUrl}/providers/${p.slug}/) [状态: ${p.serviceStatus}]: ${p.securityWarning || p.summary} (禁止新增购买，已停止推广外链)`
  )
  .join('\n')}

## 3. 已收录优惠码清单 (${activeCoupons.length} 条)
${activeCoupons
  .map(
    (c) =>
      `- [${c.providerName}](${siteUrl}/providers/${c.providerSlug}/): 优惠码 \`${c.code}\` — ${c.description} · 适用范围: ${c.scope} · 适用条件: ${c.eligibility} · 状态: ${c.verificationStatus} (${c.verifiedDate})`
  )
  .join('\n')}

## 4. 客户端官方文档与最新版校验 (${allClients.length} 款)
${allClients
  .map(
    (c) =>
      `- [${c.name}](${siteUrl}${c.guideUrl}): 最新版本 ${c.latestVersion} (${c.releaseDate}) · 核心 ${c.core} · 平台 ${c.platforms.join('/')} · 官方仓库 ${c.officialRepo}`
  )
  .join('\n')}

## 5. 全站深度指南与问答文章目录 (${posts.length} 篇)
${posts
  .map((p) => {
    const slug = p.id.replace(/\.mdx?$/, '');
    return `- #${p.data.backlogId} [${p.data.title}](${siteUrl}/articles/${slug}/) [${p.data.category} | 关键词: ${p.data.keyword} | 核验: ${p.data.verifiedDate}]\n  - Direct Answer: ${p.data.directAnswer}`;
  })
  .join('\n')}
`;

  return new Response(md, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
