import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, Scale, ExternalLink } from 'lucide-react';
import type { PlanRecord, ProviderRecord } from '../../lib/data';

interface Props {
  plans: PlanRecord[];
  providers: ProviderRecord[];
}

export default function PlanPriceMatrix({ plans, providers }: Props) {
  const [cycleFilter, setCycleFilter] = useState<'monthly' | 'yearly' | 'one_time' | 'all'>('monthly');
  const [sortBy, setSortBy] = useState<'price_asc' | 'unit_asc' | 'traffic_desc'>('price_asc');
  const [limit, setLimit] = useState<number>(18);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const providerMap = useMemo(() => {
    const m = new Map<string, ProviderRecord>();
    providers.forEach((p) => m.set(p.slug, p));
    return m;
  }, [providers]);

  const filtered = useMemo(() => {
    const list = plans.filter((pl) => {
      if (pl.isHistorical) return false;
      if (cycleFilter === 'all') return pl.priceCNY !== null;
      return pl.billingCycle === cycleFilter && pl.priceCNY !== null;
    });

    list.sort((a, b) => {
      if (sortBy === 'price_asc') {
        const va = a.monthlyEquivalentCNY ?? a.priceCNY ?? 9999;
        const vb = b.monthlyEquivalentCNY ?? b.priceCNY ?? 9999;
        return va - vb;
      }
      if (sortBy === 'unit_asc') {
        return (a.pricePerGB ?? 9999) - (b.pricePerGB ?? 9999);
      }
      return (b.monthlyEffectiveTrafficGB ?? b.trafficGB ?? 0) - (a.monthlyEffectiveTrafficGB ?? a.trafficGB ?? 0);
    });

    return list;
  }, [plans, cycleFilter, sortBy]);

  const visibleRows = filtered.slice(0, limit);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="按计费周期切换">
          {(
            [
              ['monthly', '纯月付套餐'],
              ['yearly', '年付套餐'],
              ['one_time', '一次性不限时流量包'],
              ['all', '全部在售'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={cycleFilter === key}
              onClick={() => setCycleFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                cycleFilter === key
                  ? 'bg-[#20221F] text-[#FFBE36] border-[#20221F]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>客观排序（不受合作席位影响）：</span>
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="选择客观排序方式"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="price_asc">价格由低到高</option>
            <option value="unit_asc">每GB成本由低到高</option>
            <option value="traffic_desc">流量额度由高到低</option>
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-2.5 text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            已勾选 {selectedIds.length} / 4 个套餐用于横向对比
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="underline text-[var(--text-secondary)] cursor-pointer bg-transparent border-0"
            >
              清空
            </button>
            <a
              href={`/compare/?plans=${encodeURIComponent(selectedIds.join(','))}`}
              className="inline-flex items-center gap-1 rounded-md bg-[#20221F] px-3 py-1 font-bold text-[#FFBE36] no-underline"
            >
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
              <span>立即对比选中套餐</span>
            </a>
          </div>
        </div>
      )}

      <div tabIndex={0} role="region" aria-label="主流机场客观套餐价格表" className="lw-table-wrap">
        <table className="lw-table">
          <thead>
            <tr>
              <th>对比</th>
              <th>机场品牌</th>
              <th>套餐名称</th>
              <th>计费与流量周期</th>
              <th>实付价格</th>
              <th>流量配额</th>
              <th>每GB成本</th>
              <th>线路与设备</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((pl) => {
              const prov = providerMap.get(pl.providerSlug);
              const isSelected = selectedIds.includes(pl.id);
              return (
                <motion.tr
                  key={pl.id}
                  layout="position"
                  className={isSelected ? 'bg-[var(--accent-amber-soft)]/50' : ''}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(pl.id)}
                      aria-label={`选择 ${pl.providerName} ${pl.name} 进行对比`}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </td>
                  <th className="font-bold whitespace-nowrap">
                    <a href={`/providers/${pl.providerSlug}/`} className="text-[var(--text-primary)] hover:text-[var(--accent-forest)] no-underline">
                      {pl.providerName}
                    </a>
                    {prov?.partnerRank && (
                      <span className="ml-1.5 text-[10px] font-mono-num rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[var(--text-secondary)]">
                        合作
                      </span>
                    )}
                  </th>
                  <td className="font-medium whitespace-nowrap">{pl.name}</td>
                  <td className="text-xs whitespace-nowrap">
                    <span className="inline-block rounded px-1.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono-num">
                      {pl.billingCycle === 'monthly'
                        ? '月付·每月重置'
                        : pl.billingCycle === 'yearly'
                        ? pl.trafficCycle === 'yearly_total'
                          ? '年付·年总流量'
                          : '年付·每月重置'
                        : '一次性·永久不限时'}
                    </span>
                  </td>
                  <td className="font-mono-num font-bold whitespace-nowrap">
                    {pl.priceCNY !== null ? `¥${pl.priceCNY.toFixed(2)}` : pl.priceRaw}
                    {pl.billingCycle === 'yearly' && pl.monthlyEquivalentCNY !== null && (
                      <span className="block text-[11px] font-normal text-[var(--text-secondary)]">
                        折合 ¥{pl.monthlyEquivalentCNY.toFixed(2)}/月
                      </span>
                    )}
                  </td>
                  <td className="font-mono-num whitespace-nowrap">{pl.trafficRaw}</td>
                  <td className="font-mono-num font-bold text-[var(--accent-forest)] whitespace-nowrap">
                    {pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(3)}/GB` : '—'}
                  </td>
                  <td className="text-xs text-[var(--text-secondary)] min-w-[170px]">
                    <div>{pl.lineTypes.join(' / ')}</div>
                    <div>{pl.deviceLimitText}</div>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <a href={`/providers/${pl.providerSlug}/`} className="text-xs font-semibold text-[var(--accent-forest)] hover:underline">
                        详情
                      </a>
                      {prov?.allowOutboundPromo && prov.registerUrl && (
                        <a
                          href={prov.registerUrl}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          aria-label={`前往 ${pl.providerName} 官网`}
                        >
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span className="font-mono-num">
          当前显示 {visibleRows.length} / 匹配总计 {filtered.length} 档真实在售套餐（严格区分月度重置、年度总量与一次性不限时）
        </span>
        {filtered.length > limit && (
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 24)}
            className="lw-btn-secondary !py-1.5 !px-3 !text-xs"
          >
            展开更多套餐 (+24)
          </button>
        )}
      </div>
    </div>
  );
}
