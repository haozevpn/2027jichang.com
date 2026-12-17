import { useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, ShieldCheck, ArrowRight, Tag } from 'lucide-react';
import type { ProviderRecord, PlanRecord } from '../../lib/data';

interface Props {
  partners: ProviderRecord[];
  plans: PlanRecord[];
}

export default function PartnerRibbon({ partners, plans }: Props) {
  const [viewCycle, setViewCycle] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1 rounded bg-[#20221F] px-2 py-0.5 font-mono-num text-[#FFBE36] font-bold">
            商业合作披露
          </span>
          <span>
            以下 1–8 号展位为固定合作展示顺序，不代表客观实测排名；客观按价格与单价排序请见下方数据中心。
          </span>
        </div>

        <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5 self-start">
          <button
            type="button"
            onClick={() => setViewCycle('monthly')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewCycle === 'monthly'
                ? 'bg-[#20221F] text-[#FFBE36]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            月付基准价
          </button>
          <button
            type="button"
            onClick={() => setViewCycle('yearly')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewCycle === 'yearly'
                ? 'bg-[#20221F] text-[#FFBE36]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            年付折算价
          </button>
        </div>
      </div>

      {/* 横向工业品牌信息带列表（逐行信息带，非三列卡片模板） */}
      <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
        {partners.map((p, idx) => {
          const pPlans = plans.filter((pl) => pl.providerSlug === p.slug && !pl.isHistorical);
          const monthlyPlans = pPlans
            .filter((pl) => pl.billingCycle === 'monthly' && pl.priceCNY !== null)
            .sort((a, b) => (a.priceCNY ?? 999) - (b.priceCNY ?? 999));
          const yearlyPlans = pPlans
            .filter((pl) => pl.billingCycle === 'yearly' && pl.priceCNY !== null)
            .sort((a, b) => (a.priceCNY ?? 9999) - (b.priceCNY ?? 9999));

          const displayPlan = viewCycle === 'monthly' ? monthlyPlans[0] || yearlyPlans[0] : yearlyPlans[0] || monthlyPlans[0];

          return (
            <motion.article
              key={p.slug}
              initial={{ opacity: 0.9, y: 4 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.24) }}
              className="group p-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {/* 左侧：序位、Logo与品牌核心定位 */}
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 lg:w-[44%]">
                <div className="flex flex-col items-center justify-center w-10 shrink-0">
                  <span className="font-mono-num text-[11px] font-bold text-[var(--accent-amber-ink)] bg-[var(--accent-amber-soft)] px-1.5 py-0.5 rounded">
                    0{p.partnerRank}
                  </span>
                  <span className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-mono-num">合作</span>
                </div>

                <img
                  src={p.logo}
                  alt={`${p.name} Logo`}
                  width={44}
                  height={44}
                  loading="lazy"
                  className="w-11 h-11 rounded-lg object-cover border border-[var(--border-hairline)] shrink-0 bg-white"
                />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/providers/${p.slug}/`}
                      className="text-base font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent-forest)] no-underline"
                    >
                      {p.name}
                    </a>
                    <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-mono-num bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                      {p.lineTypes.slice(0, 2).join(' / ')}
                    </span>
                    {p.couponCode && (
                      <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-mono-num bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)] font-bold">
                        <Tag className="w-3 h-3" aria-hidden="true" />
                        {p.couponCode}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-1 m-0">
                    {p.summary}
                  </p>
                </div>
              </div>

              {/* 中部：等宽数值指标带 */}
              <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:w-[34%] border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-3 lg:pt-0 lg:pl-5">
                <div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {viewCycle === 'monthly' ? '月付门槛' : '年付入门'}
                  </div>
                  <div className="font-mono-num text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                    {displayPlan ? displayPlan.priceRaw.split('（')[0] : '待核验'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-secondary)]">对应流量</div>
                  <div className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
                    {displayPlan ? displayPlan.trafficRaw : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-secondary)]">最低单价</div>
                  <div className="font-mono-num text-sm font-bold text-[var(--accent-forest)]">
                    {p.minPricePerGB !== null ? `¥${p.minPricePerGB.toFixed(3)}/GB` : '—'}
                  </div>
                </div>
              </div>

              {/* 右侧：档案与外链入口 */}
              <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0">
                <a
                  href={`/providers/${p.slug}/`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--text-primary)] no-underline"
                >
                  <span>品牌档案 ({p.planCount}档)</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                {p.allowOutboundPromo && p.registerUrl && (
                  <a
                    href={p.registerUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#20221F] px-3 py-1.5 text-xs font-bold text-[#FFBE36] hover:bg-[#323630] no-underline"
                  >
                    <span>直达官网</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
        <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-forest)] shrink-0" aria-hidden="true" />
        <span>
          全部参数标注为服务商公开宣传与资料导入记录（核验日期 {partners[0]?.verifiedDate || '2026-12-17'}），建议优先选择月付试用后再决定是否长期续费。
        </span>
      </div>
    </div>
  );
}
