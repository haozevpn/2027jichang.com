import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Filter, Scale, AlertCircle, CheckCircle2, ExternalLink, RotateCcw } from 'lucide-react';
import type { PlanRecord, ProviderRecord } from '../../lib/data';

interface Props {
  providers: ProviderRecord[];
  plans: PlanRecord[];
  initialCycle?: 'all' | 'monthly' | 'yearly' | 'one_time';
  initialMaxBudget?: number;
  initialMinTraffic?: number;
  compact?: boolean;
  selectorOnly?: boolean;
}

export default function SmartFinder({
  providers,
  plans,
  initialCycle = 'monthly',
  initialMaxBudget = 0,
  initialMinTraffic = 0,
  compact = false,
  selectorOnly = false,
}: Props) {
  const [maxBudget, setMaxBudget] = useState<number>(initialMaxBudget); // 0 = 不限
  const [minTraffic, setMinTraffic] = useState<number>(initialMinTraffic); // 0 = 不限
  const [cycle, setCycle] = useState<'all' | 'monthly' | 'yearly' | 'one_time'>(initialCycle);
  const [lineFilter, setLineFilter] = useState<'all' | 'dedicated' | 'bgp' | 'any'>('all');
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'unlimited' | 'multi5'>('all');
  const [clientFilter, setClientFilter] = useState<'all' | 'clash' | 'shadowrocket' | 'singbox'>('all');
  const [scenario, setScenario] = useState<'all' | 'ai' | 'streaming' | 'backup'>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'unit_asc' | 'traffic_desc'>('price_asc');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const cycleRef = useRef<HTMLSelectElement | null>(null);
  const budgetRef = useRef<HTMLSelectElement | null>(null);
  const trafficRef = useRef<HTMLSelectElement | null>(null);

  // 水合完成时同步读取 URL 参数或用户提前修改的原生表单值，避免水合竞态吞掉操作
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qCycle = params.get('cycle');
    const qBudget = params.get('budget');
    const qTraffic = params.get('traffic');
    const qLine = params.get('line');
    const qDevice = params.get('device');
    const qClient = params.get('client');
    const qScenario = params.get('scenario');

    if (qCycle && ['all', 'monthly', 'yearly', 'one_time'].includes(qCycle)) {
      setCycle(qCycle as typeof cycle);
    } else if (cycleRef.current && cycleRef.current.value) {
      setCycle(cycleRef.current.value as typeof cycle);
    }
    if (qBudget !== null && !Number.isNaN(Number(qBudget))) {
      setMaxBudget(Number(qBudget));
    } else if (budgetRef.current && budgetRef.current.value !== '') {
      setMaxBudget(Number(budgetRef.current.value));
    }
    if (qTraffic !== null && !Number.isNaN(Number(qTraffic))) {
      setMinTraffic(Number(qTraffic));
    } else if (trafficRef.current && trafficRef.current.value !== '') {
      setMinTraffic(Number(trafficRef.current.value));
    }
    if (qLine && ['all', 'dedicated', 'bgp'].includes(qLine)) setLineFilter(qLine as typeof lineFilter);
    if (qDevice && ['all', 'unlimited', 'multi5'].includes(qDevice)) setDeviceFilter(qDevice as typeof deviceFilter);
    if (qClient && ['all', 'clash', 'shadowrocket', 'singbox'].includes(qClient)) {
      setClientFilter(qClient as typeof clientFilter);
    }
    if (qScenario && ['all', 'ai', 'streaming', 'backup'].includes(qScenario)) {
      setScenario(qScenario as typeof scenario);
    }
    setHydrated(true);
  }, []);

  const finderUrlWithParams = useMemo(() => {
    const sp = new URLSearchParams();
    sp.set('cycle', cycle);
    sp.set('budget', String(maxBudget));
    sp.set('traffic', String(minTraffic));
    sp.set('line', lineFilter);
    sp.set('device', deviceFilter);
    sp.set('client', clientFilter);
    sp.set('scenario', scenario);
    return `/tools/finder/?${sp.toString()}`;
  }, [cycle, maxBudget, minTraffic, lineFilter, deviceFilter, clientFilter, scenario]);

  const providerMap = useMemo(() => {
    const m = new Map<string, ProviderRecord>();
    providers.forEach((p) => m.set(p.slug, p));
    return m;
  }, [providers]);

  const resetFilters = () => {
    setMaxBudget(0);
    setMinTraffic(0);
    setCycle('monthly');
    setLineFilter('all');
    setDeviceFilter('all');
    setClientFilter('all');
    setScenario('all');
    setSortBy('price_asc');
  };

  // 硬性条件筛选（绝不让缺失数据或合作身份绕过硬约束）
  const matched = useMemo(() => {
    const rows = plans
      .map((pl) => {
        const prov = providerMap.get(pl.providerSlug);
        return { plan: pl, provider: prov };
      })
      .filter(({ plan, provider }) => {
        if (!provider) return false;
        if (provider.serviceStatus !== 'active_partner' && provider.serviceStatus !== 'active_catalog') {
          return false;
        }
        if (plan.isHistorical || plan.priceCNY === null) return false;

        // 1. 付费周期硬性检查
        if (cycle !== 'all' && plan.billingCycle !== cycle) return false;

        // 2. 每月预算上限（注意：若选一次性包，按总价比较；若选月/年付，按折合月价比较，缺失月价不满足！）
        if (maxBudget > 0) {
          if (plan.billingCycle === 'one_time') {
            if ((plan.priceCNY ?? 9999) > maxBudget) return false;
          } else {
            if (plan.monthlyEquivalentCNY === null || plan.monthlyEquivalentCNY > maxBudget) return false;
          }
        }

        // 3. 预计流量需求（一次性包无月重置周期，若用户要求月度流量需按自身总配额校验）
        if (minTraffic > 0) {
          const effectiveTraffic =
            plan.billingCycle === 'one_time' ? plan.trafficGB : plan.monthlyEffectiveTrafficGB;
          if (effectiveTraffic === null || effectiveTraffic < minTraffic) return false;
        }

        // 4. 线路类型硬检查（缺失/未披露直接过滤，不伪装满足）
        if (lineFilter === 'dedicated') {
          const hasDedicated = plan.lineTypes.some((l) => /IEPL|IPLC|专线/.test(l));
          if (!hasDedicated) return false;
        } else if (lineFilter === 'bgp') {
          const hasBgp = plan.lineTypes.some((l) => /BGP|中转|Anycast/.test(l));
          if (!hasBgp) return false;
        }

        // 5. 设备数量硬检查
        if (deviceFilter === 'unlimited') {
          if (!/不限/.test(plan.deviceLimitText)) return false;
        } else if (deviceFilter === 'multi5') {
          const ok = /不限/.test(plan.deviceLimitText) || (plan.deviceLimit !== null && plan.deviceLimit >= 5);
          if (!ok) return false;
        }

        // 6. 客户端兼容性硬检查（强制自研端不满足纯通用订阅需求）
        if (clientFilter !== 'all') {
          const clientsJoined = provider.clientsSupported.join(' ').toLowerCase();
          if (clientFilter === 'clash' && !clientsJoined.includes('clash')) return false;
          if (clientFilter === 'shadowrocket' && !clientsJoined.includes('shadowrocket')) return false;
          if (clientFilter === 'singbox' && !clientsJoined.includes('sing-box')) return false;
        }

        // 7. 使用场景硬检查
        if (scenario === 'ai' && !provider.supportsAiClaim) return false;
        if (scenario === 'streaming' && !provider.supportsStreamingClaim) return false;
        if (scenario === 'backup' && plan.billingCycle !== 'one_time') return false;

        return true;
      });

    rows.sort((a, b) => {
      if (sortBy === 'price_asc') {
        const va = a.plan.monthlyEquivalentCNY ?? a.plan.priceCNY ?? 9999;
        const vb = b.plan.monthlyEquivalentCNY ?? b.plan.priceCNY ?? 9999;
        return va - vb;
      }
      if (sortBy === 'unit_asc') {
        return (a.plan.pricePerGB ?? 9999) - (b.plan.pricePerGB ?? 9999);
      }
      const ta = a.plan.monthlyEffectiveTrafficGB ?? a.plan.trafficGB ?? 0;
      const tb = b.plan.monthlyEffectiveTrafficGB ?? b.plan.trafficGB ?? 0;
      return tb - ta;
    });

    return rows;
  }, [plans, providerMap, maxBudget, minTraffic, cycle, lineFilter, deviceFilter, clientFilter, scenario, sortBy]);

  const visible = compact ? matched.slice(0, 8) : matched;

  const toggleCompare = (planId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(planId)) return prev.filter((x) => x !== planId);
      if (prev.length >= 4) return [...prev.slice(1), planId];
      return [...prev, planId];
    });
  };

  const selectedComparePlans = useMemo(() => {
    return compareIds
      .map((id) => plans.find((p) => p.id === id))
      .filter((p): p is PlanRecord => Boolean(p));
  }, [compareIds, plans]);

  return (
    <div className="space-y-5" data-lw-finder-hydrated={hydrated ? '1' : '0'}>
      {/* 控制面板 */}
      <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--accent-forest)]" aria-hidden="true" />
            <h3 className="text-base font-extrabold m-0">硬性条件过滤工作台</h3>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer bg-transparent border-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>重置条件</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">付费周期</span>
            <select
              ref={cycleRef}
              value={cycle}
              onChange={(e) => setCycle(e.target.value as typeof cycle)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="monthly">纯月付（推荐新试错）</option>
              <option value="yearly">年付订阅</option>
              <option value="one_time">一次性不限时流量包</option>
              <option value="all">全部付费周期</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">
              {cycle === 'one_time' ? '总价上限 (CNY)' : '月均预算上限 (CNY)'}
            </span>
            <select
              ref={budgetRef}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value={0}>不限预算</option>
              <option value={5}>¥5 以内（检验真实最低门槛）</option>
              <option value={10}>¥10 以内</option>
              <option value={15}>¥15 以内</option>
              <option value={20}>¥20 以内</option>
              <option value={30}>¥30 以内</option>
              <option value={50}>¥50 以内</option>
              <option value={100}>¥100 以内</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">最低流量需求 (GB)</span>
            <select
              ref={trafficRef}
              value={minTraffic}
              onChange={(e) => setMinTraffic(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value={0}>不限流量</option>
              <option value={50}>≥ 50 GB</option>
              <option value={100}>≥ 100 GB</option>
              <option value={200}>≥ 200 GB</option>
              <option value={500}>≥ 500 GB</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">线路架构</span>
            <select
              value={lineFilter}
              onChange={(e) => setLineFilter(e.target.value as typeof lineFilter)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="all">全部线路架构</option>
              <option value="dedicated">仅 IPLC / IEPL 专线宣传</option>
              <option value="bgp">BGP 中转 / Anycast</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">并发设备限制</span>
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value as typeof deviceFilter)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="all">不限设备要求</option>
              <option value="unlimited">必须明确不限设备数</option>
              <option value="multi5">至少支持 5 台及以上</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">客户端兼容性</span>
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value as typeof clientFilter)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="all">全部客户端</option>
              <option value="clash">Clash Verge Rev / Mihomo</option>
              <option value="shadowrocket">Shadowrocket (小火箭)</option>
              <option value="singbox">sing-box / Hiddify</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">使用场景侧重</span>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as typeof scenario)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="all">综合通用场景</option>
              <option value="ai">需声称支持 ChatGPT / AI</option>
              <option value="streaming">需声称支持流媒体解锁</option>
              <option value="backup">按量应急备用气囊</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">结果排序方式</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <option value="price_asc">月均/总价从低到高</option>
              <option value="unit_asc">每GB单价从低到高</option>
              <option value="traffic_desc">有效流量从高到低</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[var(--text-secondary)] border-t border-[var(--border-hairline)]">
          <span>
            当前符合全部硬性条件：<strong className="font-mono-num text-[var(--text-primary)]">{matched.length}</strong> 档套餐
            （缺失字段及风险品牌已严格排除，合作品牌不跳过筛选）
          </span>
          {(selectorOnly || (compact && matched.length > 8)) && (
            <a href={finderUrlWithParams} className="lw-btn-primary !py-1.5 !px-3.5 !text-xs">
              查看全部 {matched.length} 项匹配结果 →
            </a>
          )}
        </div>
      </div>

      {/* 横向对比快捷面板（仅非 selectorOnly 模式展示） */}
      {!selectorOnly && selectedComparePlans.length > 0 && (
        <div className="rounded-xl border-2 border-[var(--accent-amber)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Scale className="w-4 h-4 text-[var(--accent-amber-ink)]" aria-hidden="true" />
              <span>已选套餐即时横向对比 ({selectedComparePlans.length}/4)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs underline text-[var(--text-secondary)] bg-transparent border-0 cursor-pointer"
              >
                清除选择
              </button>
              {selectedComparePlans.length >= 2 && (
                <a
                  href={`/compare/?plans=${encodeURIComponent(compareIds.join(','))}`}
                  className="lw-btn-primary !py-1 !px-3 !text-xs"
                >
                  打开全屏对比页面
                </a>
              )}
            </div>
          </div>

          {selectedComparePlans.length < 2 ? (
            <p className="text-xs text-[var(--text-secondary)] m-0">
              请再勾选至少 1 个套餐（最多 4 个）即可展开参数对照。
            </p>
          ) : (
            <div className="lw-table-wrap">
              <table className="lw-table text-xs">
                <thead>
                  <tr>
                    <th>对比维度</th>
                    {selectedComparePlans.map((pl) => (
                      <th key={pl.id}>
                        {pl.providerName} · {pl.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>实付标价</th>
                    {selectedComparePlans.map((pl) => (
                      <td key={pl.id} className="font-mono-num font-bold">
                        {pl.priceRaw}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>流量规格</th>
                    {selectedComparePlans.map((pl) => (
                      <td key={pl.id} className="font-mono-num">
                        {pl.trafficRaw}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>每GB成本</th>
                    {selectedComparePlans.map((pl) => (
                      <td key={pl.id} className="font-mono-num font-bold text-[var(--accent-forest)]">
                        {pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(3)}/GB` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>并发设备</th>
                    {selectedComparePlans.map((pl) => (
                      <td key={pl.id}>{pl.deviceLimitText}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>线路宣传</th>
                    {selectedComparePlans.map((pl) => (
                      <td key={pl.id}>{pl.lineTypes.join(' / ')}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 匹配结果清单（仅在非 selectorOnly 模式下展示，首页保持纯净以免挤占品牌与价格总表视图） */}
      {!selectorOnly && (visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center space-y-2">
          <AlertCircle className="w-7 h-7 mx-auto text-[var(--accent-amber-ink)]" aria-hidden="true" />
          <h4 className="text-base font-bold m-0">当前硬性筛选条件下暂无已核验在售套餐</h4>
          <p className="text-xs text-[var(--text-secondary)] max-w-lg mx-auto m-0">
            如您选择了“¥5 以内”且为“纯月付”，目前数据库 45 家在售机场最低常规月付价格为 ¥6.00/月（九云机场、锦云、山海机场），本站严格遵循不虚构不存在的低价套餐原则。请尝试放宽预算至 ¥10 或切换筛选条件。
          </p>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
            {visible.map(({ plan, provider }) => {
              const isSelected = compareIds.includes(plan.id);
              const reasons: string[] = [];
              if (plan.billingCycle === 'monthly') reasons.push('月付低沉没风险');
              if (plan.billingCycle === 'one_time') reasons.push('一次性不过期');
              if (plan.pricePerGB !== null && plan.pricePerGB <= 0.12) reasons.push('每GB单价处于低位');
              if (/不限/.test(plan.deviceLimitText)) reasons.push('宣传不限并发设备');
              if (plan.lineTypes.some((l) => /IEPL|IPLC/.test(l))) reasons.push('含IEPL/IPLC专线标签');

              return (
                <motion.div
                  key={plan.id}
                  layout="position"
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-elevated)]"
                >
                  <div className="space-y-1.5 min-w-0 lg:w-[46%]">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`/providers/${provider!.slug}/`}
                        className="text-base font-extrabold text-[var(--text-primary)] no-underline hover:text-[var(--accent-forest)]"
                      >
                        {provider!.name}
                      </a>
                      <span className="text-sm font-semibold text-[var(--text-secondary)]">· {plan.name}</span>
                      <span className="text-[11px] font-mono-num rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[var(--text-secondary)]">
                        {plan.lineTypes.join(' / ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--accent-forest)]">
                      {reasons.slice(0, 3).map((r) => (
                        <span key={r} className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{r}</span>
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] m-0">
                      限制与核验说明：{plan.deviceLimitText} · {plan.speedLimitText} · 核验日 {plan.verifiedDate}（来源宣传未独立实测）
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 lg:w-[30%] font-mono-num">
                    <div>
                      <div className="text-[11px] text-[var(--text-secondary)] font-sans">价格口径</div>
                      <div className="text-sm font-extrabold text-[var(--text-primary)]">
                        ¥{plan.priceCNY!.toFixed(2)}
                        <span className="text-xs font-normal text-[var(--text-secondary)]">
                          /{plan.billingCycle === 'monthly' ? '月' : plan.billingCycle === 'yearly' ? '年' : '次'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-secondary)] font-sans">流量配额</div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">{plan.trafficRaw}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-secondary)] font-sans">每GB成本</div>
                      <div className="text-sm font-bold text-[var(--accent-forest)]">
                        {plan.pricePerGB !== null ? `¥${plan.pricePerGB.toFixed(3)}` : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => toggleCompare(plan.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent-amber)] text-[#20221F] border-[#E5A620]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--text-primary)]'
                      }`}
                    >
                      {isSelected ? '✓ 已选对比' : '+ 加入对比'}
                    </button>

                    <a
                      href={`/providers/${provider!.slug}/`}
                      className="lw-btn-secondary !py-1.5 !px-3 !text-xs"
                    >
                      档案
                    </a>

                    {provider!.allowOutboundPromo && provider!.registerUrl && (
                      <a
                        href={provider!.registerUrl}
                        target="_blank"
                        rel="sponsored nofollow noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#20221F] px-3 py-1.5 text-xs font-bold text-[#FFBE36] no-underline"
                      >
                        <span>官网</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      ))}
    </div>
  );
}
