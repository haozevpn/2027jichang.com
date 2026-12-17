import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { PlanRecord } from '../../lib/data';

interface Props {
  plans: PlanRecord[];
}

export default function ProviderPlanSwitcher({ plans }: Props) {
  const [cycle, setCycle] = useState<'all' | 'monthly' | 'yearly' | 'one_time'>('all');

  const filtered = useMemo(() => {
    if (cycle === 'all') return plans;
    return plans.filter((p) => p.billingCycle === cycle);
  }, [plans, cycle]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="切换套餐计费周期">
          {(
            [
              ['all', `全部套餐 (${plans.length})`],
              ['monthly', '月付'],
              ['yearly', '年付'],
              ['one_time', '一次性不限时'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={cycle === k}
              onClick={() => setCycle(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                cycle === k
                  ? 'bg-[#20221F] text-[#FFBE36] border-[#20221F]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <a
          href={`/compare/?plans=${encodeURIComponent(plans.slice(0, 2).map((p) => p.id).join(','))}`}
          className="text-xs font-bold text-[var(--accent-forest)] underline"
        >
          带入对比器比较其他品牌 →
        </a>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-5 text-xs text-[var(--text-secondary)]">
          该品牌当前核验资料下未提供该计费周期档位。
        </div>
      ) : (
        <div tabIndex={0} role="region" aria-label="品牌完整套餐价目表" className="lw-table-wrap">
          <table className="lw-table">
            <thead>
              <tr>
                <th>套餐名称</th>
                <th>计费与流量周期</th>
                <th>标牌价格</th>
                <th>流量配额</th>
                <th>每GB单位成本</th>
                <th>倍率/限速/设备</th>
                <th>特性与适用人群</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((pl) => (
                <motion.tr key={pl.id} layout="position">
                  <th className="font-bold whitespace-nowrap">{pl.name}</th>
                  <td className="text-xs whitespace-nowrap font-mono-num">
                    {pl.billingCycle === 'monthly'
                      ? '月付 · 每月重置'
                      : pl.billingCycle === 'yearly'
                      ? pl.trafficCycle === 'yearly_total'
                        ? '年付 · 年总配额'
                        : '年付 · 每月重置'
                      : pl.billingCycle === 'one_time'
                      ? '一次性 · 永久不限时'
                      : pl.billingCycle === 'trial'
                      ? '试用体验'
                      : '历史记录(禁售)'}
                  </td>
                  <td className="font-mono-num font-bold whitespace-nowrap">
                    {pl.priceRaw}
                  </td>
                  <td className="font-mono-num whitespace-nowrap">{pl.trafficRaw}</td>
                  <td className="font-mono-num font-bold text-[var(--accent-forest)] whitespace-nowrap">
                    {pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(4)}/GB` : '—'}
                  </td>
                  <td className="text-xs text-[var(--text-secondary)] min-w-[175px]">
                    <div>{pl.trafficMultiplierText}</div>
                    <div>{pl.deviceLimitText}</div>
                  </td>
                  <td className="text-xs text-[var(--text-secondary)] min-w-[200px]">{pl.featuresRaw}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
