import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, X, Download, Share2, Check } from 'lucide-react';
import type { PlanRecord, ProviderRecord } from '../../lib/data';

interface Props {
  providers: ProviderRecord[];
  plans: PlanRecord[];
}

export default function PlanComparator({ providers, plans }: Props) {
  const activePlans = useMemo(
    () => plans.filter((p) => !p.isHistorical && p.priceCNY !== null),
    [plans]
  );

  // 默认预置 3 个典型代表套餐
  const defaultIds = useMemo(() => {
    const pick = ['jilianyun--2', 'guangnianti--2', 'sujie--2'];
    const valid = pick.filter((id) => activePlans.some((p) => p.id === id));
    return valid.length >= 2 ? valid : activePlans.slice(0, 3).map((p) => p.id);
  }, [activePlans]);

  const [selectedIds, setSelectedIds] = useState<string[]>(defaultIds);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qPlans = params.get('plans');
    if (qPlans) {
      const ids = qPlans
        .split(',')
        .map((s) => s.trim())
        .filter((id) => activePlans.some((p) => p.id === id))
        .slice(0, 4);
      if (ids.length >= 2) {
        setSelectedIds(ids);
      }
    }
  }, [activePlans]);

  const providerMap = useMemo(() => {
    const m = new Map<string, ProviderRecord>();
    providers.forEach((p) => m.set(p.slug, p));
    return m;
  }, [providers]);

  const selectedPlans = useMemo(
    () =>
      selectedIds
        .map((id) => activePlans.find((p) => p.id === id))
        .filter((p): p is PlanRecord => Boolean(p)),
    [selectedIds, activePlans]
  );

  const updatePlanAt = (index: number, newId: string) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[index] = newId;
      return next;
    });
  };

  const addSlot = () => {
    if (selectedIds.length >= 4) return;
    const candidate = activePlans.find((p) => !selectedIds.includes(p.id));
    if (candidate) setSelectedIds((prev) => [...prev, candidate.id]);
  };

  const removeSlot = (index: number) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds((prev) => prev.filter((_, i) => i !== index));
  };

  const copyShareUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}?plans=${encodeURIComponent(
      selectedIds.join(',')
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const exportCsv = () => {
    const headers = ['品牌', '套餐', '计费周期', '实付标价', '折算月价', '流量规格', '每GB成本', '设备限制', '线路架构'];
    const rows = selectedPlans.map((pl) => [
      pl.providerName,
      pl.name,
      pl.billingCycle,
      pl.priceRaw,
      pl.monthlyEquivalentCNY !== null ? `¥${pl.monthlyEquivalentCNY}` : '不适用',
      pl.trafficRaw,
      pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(4)}` : '—',
      pl.deviceLimitText,
      pl.lineTypes.join('/'),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `linkwise-plan-compare-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      {/* 套餐选择插槽 */}
      <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold m-0">自选对比套餐插槽（支持 2 至 4 个并发对照）</h2>
            <p className="text-xs text-[var(--text-secondary)] m-0 mt-0.5">
              切换任意插槽套餐即可实时比较月付、年付与不限时包的实际成本差异。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length < 4 && (
              <button type="button" onClick={addSlot} className="lw-btn-secondary !py-1.5 !px-3 !text-xs">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>增加对比席位</span>
              </button>
            )}
            <button type="button" onClick={copyShareUrl} className="lw-btn-secondary !py-1.5 !px-3 !text-xs">
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[var(--accent-forest)]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? '已复制对比链接' : '复制分享链接'}</span>
            </button>
            <button type="button" onClick={exportCsv} className="lw-btn-secondary !py-1.5 !px-3 !text-xs">
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>导出CSV账单表</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {selectedIds.map((id, idx) => (
            <div key={`slot-${idx}`} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                <span>方案 #{idx + 1}</span>
                {selectedIds.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(idx)}
                    className="text-[var(--danger-ink)] bg-transparent border-0 cursor-pointer p-0.5"
                    aria-label={`移除对比席位 ${idx + 1}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <select
                value={id}
                onChange={(e) => updatePlanAt(idx, e.target.value)}
                aria-label={`选择第 ${idx + 1} 个对比套餐`}
                className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                {activePlans.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.providerName} · {pl.name} ({pl.priceRaw.split('（')[0]})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* 横向对比参数表 */}
      <motion.div
        layout
        transition={{ duration: 0.2 }}
        tabIndex={0}
        role="region"
        aria-label="横向套餐对比表格"
        className="lw-table-wrap"
      >
        <table className="lw-table">
          <thead>
            <tr>
              <th className="w-40">评估维度</th>
              {selectedPlans.map((pl, idx) => (
                <th key={`${pl.id}-${idx}`}>
                  <a href={`/providers/${pl.providerSlug}/`} className="text-[var(--text-primary)] hover:underline">
                    {pl.providerName}
                  </a>
                  <div className="text-xs font-normal text-[var(--text-secondary)]">{pl.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>计费与重置口径</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="font-mono-num text-xs">
                  {pl.billingCycle === 'monthly'
                    ? '按月订阅 · 每月重置'
                    : pl.billingCycle === 'yearly'
                    ? pl.trafficCycle === 'yearly_total'
                      ? '按年订阅 · 年总配额'
                      : '按年订阅 · 每月重置'
                    : pl.billingCycle === 'one_time'
                    ? '一次性买断 · 永久不限时'
                    : '试用体验'}
                </td>
              ))}
            </tr>
            <tr>
              <th>首期实付标价</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="font-mono-num font-extrabold text-base">
                  {pl.priceCNY !== null ? `¥${pl.priceCNY.toFixed(2)}` : pl.priceRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th>月均折合费用</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="font-mono-num text-sm">
                  {pl.monthlyEquivalentCNY !== null
                    ? `¥${pl.monthlyEquivalentCNY.toFixed(2)}/月`
                    : '不适用（一次性买断不可折算月付）'}
                </td>
              ))}
            </tr>
            <tr>
              <th>标称流量配额</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="font-mono-num font-bold">
                  {pl.trafficRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th>每 GB 单位成本</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="font-mono-num font-extrabold text-[var(--accent-forest)]">
                  {pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(4)} / GB` : '—'}
                </td>
              ))}
            </tr>
            <tr>
              <th>流量倍率规则</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="text-xs">{pl.trafficMultiplierText}</td>
              ))}
            </tr>
            <tr>
              <th>在线设备限制</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="text-xs font-medium">{pl.deviceLimitText}</td>
              ))}
            </tr>
            <tr>
              <th>限速说明</th>
              {selectedPlans.map((pl, i) => (
                <td key={i} className="text-xs">{pl.speedLimitText}</td>
              ))}
            </tr>
            <tr>
              <th>线路与协议</th>
              {selectedPlans.map((pl, i) => {
                const prov = providerMap.get(pl.providerSlug);
                return (
                  <td key={i} className="text-xs">
                    <div className="font-semibold">{pl.lineTypes.join(' / ')}</div>
                    <div className="text-[var(--text-secondary)] mt-0.5">{prov?.protocols.join(' · ')}</div>
                  </td>
                );
              })}
            </tr>
            <tr>
              <th>优惠码</th>
              {selectedPlans.map((pl, i) => {
                const prov = providerMap.get(pl.providerSlug);
                return (
                  <td key={i} className="font-mono-num text-xs">
                    {prov?.couponCode ? `${prov.couponCode} (${prov.couponDescription})` : prov?.couponDescription || '无'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <th>官方档案与链接</th>
              {selectedPlans.map((pl, i) => {
                const prov = providerMap.get(pl.providerSlug);
                return (
                  <td key={i}>
                    <div className="flex flex-wrap gap-2">
                      <a href={`/providers/${pl.providerSlug}/`} className="lw-btn-secondary !py-1 !px-2.5 !text-xs">
                        查看档案
                      </a>
                      {prov?.allowOutboundPromo && prov.registerUrl && (
                        <a
                          href={prov.registerUrl}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          className="lw-btn-primary !py-1 !px-2.5 !text-xs"
                        >
                          官网直达
                        </a>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
