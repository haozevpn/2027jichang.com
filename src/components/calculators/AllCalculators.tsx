import { type SyntheticEvent, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Activity, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import type { CouponRecord, PlanRecord } from '../../lib/data';

/* 1. 流量消耗计算器 */
export function TrafficCalculator() {
  const [webHoursPerDay, setWebHoursPerDay] = useState(2);
  const [hd1080HoursPerWeek, setHd1080HoursPerWeek] = useState(5);
  const [uhd4kHoursPerWeek, setUhd4kHoursPerWeek] = useState(3);
  const [aiDevGBPerMonth, setAiDevGBPerMonth] = useState(12);
  const [downloadGBPerMonth, setDownloadGBPerMonth] = useState(15);
  const [multiplier, setMultiplier] = useState(1.0);

  const result = useMemo(() => {
    const webMonthly = webHoursPerDay * 30 * 0.08; // 约 80MB/小时网页+文字资料
    const hdMonthly = hd1080HoursPerWeek * 4.3 * 2.5; // 1080P ~2.5GB/h
    const uhdMonthly = uhd4kHoursPerWeek * 4.3 * 7.2; // 4K ~7.2GB/h
    const baseTotal = webMonthly + hdMonthly + uhdMonthly + aiDevGBPerMonth + downloadGBPerMonth;
    const billedTotal = baseTotal * multiplier;
    const recommendedTier =
      billedTotal <= 60
        ? '60GB 轻享/年付入门档'
        : billedTotal <= 120
        ? '100GB–150GB 主力基础月付档'
        : billedTotal <= 260
        ? '200GB–300GB 进阶主力档'
        : '500GB–1000GB 大流量重度档';
    return {
      webMonthly,
      hdMonthly,
      uhdMonthly,
      baseTotal,
      billedTotal,
      recommendedTier,
    };
  }, [webHoursPerDay, hd1080HoursPerWeek, uhd4kHoursPerWeek, aiDevGBPerMonth, downloadGBPerMonth, multiplier]);

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">每日网页检索与即时通讯 (小时/天)</span>
          <input
            type="number"
            min={0}
            max={24}
            step={0.5}
            value={webHoursPerDay}
            onChange={(e) => setWebHoursPerDay(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">每周 1080P 高清视频时长 (小时/周)</span>
          <input
            type="number"
            min={0}
            max={120}
            step={1}
            value={hd1080HoursPerWeek}
            onChange={(e) => setHd1080HoursPerWeek(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">每周 4K 流媒体时长 (小时/周)</span>
          <input
            type="number"
            min={0}
            max={120}
            step={1}
            value={uhd4kHoursPerWeek}
            onChange={(e) => setUhd4kHoursPerWeek(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">AI 工具与代码仓库月交互 (GB/月)</span>
          <input
            type="number"
            min={0}
            max={500}
            value={aiDevGBPerMonth}
            onChange={(e) => setAiDevGBPerMonth(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">大文件/镜像下载或云盘同步 (GB/月)</span>
          <input
            type="number"
            min={0}
            max={2000}
            value={downloadGBPerMonth}
            onChange={(e) => setDownloadGBPerMonth(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">节点流量扣费倍率 (1.0x / 1.5x / 2.0x)</span>
          <select
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          >
            <option value={1}>1.0x（普通专线无倍率）</option>
            <option value={1.5}>1.5x（部分高价落地节点）</option>
            <option value={2}>2.0x（双倍计费节点）</option>
            <option value={3}>3.0x（稀有家宽/原生专线）</option>
          </select>
        </label>
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#20221F] text-[#F7F5EF] p-4"
      >
        <div>
          <div className="text-xs text-[#A9ACA5]">真实裸传输月流量</div>
          <div className="font-mono-num text-2xl font-extrabold mt-0.5">{result.baseTotal.toFixed(1)} GB</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">折算面板计费配额 (×{multiplier.toFixed(1)})</div>
          <div className="font-mono-num text-2xl font-extrabold text-[#FFBE36] mt-0.5">
            {result.billedTotal.toFixed(1)} GB/月
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">匹配套餐档位建议</div>
          <div className="text-sm font-bold text-[#6BA784] mt-1">{result.recommendedTier}</div>
        </div>
      </motion.div>
    </div>
  );
}

/* 2. 优惠码价格计算器 */
export function DiscountCalculator({ coupons, plans }: { coupons: CouponRecord[]; plans: PlanRecord[] }) {
  const [selectedCouponId, setSelectedCouponId] = useState(coupons[0]?.id || 'custom');
  const [originalPrice, setOriginalPrice] = useState(19.88);
  const [discountRate, setDiscountRate] = useState(80);
  const [isFirstOrderOnly, setIsFirstOrderOnly] = useState(true);
  const [months, setMonths] = useState(6);

  const applyPreset = (id: string) => {
    setSelectedCouponId(id);
    const c = coupons.find((x) => x.id === id);
    if (c) {
      setDiscountRate(c.discountPercent ?? 90);
      setIsFirstOrderOnly(/首单/.test(c.scope));
      const p = plans.find((pl) => pl.providerSlug === c.providerSlug && pl.billingCycle === 'monthly' && pl.priceCNY);
      if (p?.priceCNY) setOriginalPrice(p.priceCNY);
    }
  };

  const firstPayment = (originalPrice * discountRate) / 100;
  const savedPerOrder = originalPrice - firstPayment;
  const multiMonthCost = isFirstOrderOnly
    ? firstPayment + originalPrice * Math.max(0, months - 1)
    : firstPayment * months;
  const fullPriceMultiMonth = originalPrice * months;

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">载入站内真实优惠码模板</span>
          <select
            value={selectedCouponId}
            onChange={(e) => applyPreset(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-semibold"
          >
            {coupons.map((c) => (
              <option key={c.id} value={c.id}>
                {c.providerName} · {c.code || '多周期阶梯'} ({c.description})
              </option>
            ))}
            <option value="custom">自定义金额与折扣</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">套餐标牌原价 (CNY)</span>
          <input
            type="number"
            min={1}
            step={0.1}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">折扣比例 (80 = 8折)</span>
          <input
            type="number"
            min={10}
            max={100}
            value={discountRate}
            onChange={(e) => setDiscountRate(Math.min(100, Math.max(10, Number(e.target.value) || 100)))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">续费周期跨度 (月)</span>
          <input
            type="number"
            min={1}
            max={24}
            value={months}
            onChange={(e) => setMonths(Math.min(24, Math.max(1, Number(e.target.value) || 1)))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <input
          id="first-order-only"
          type="checkbox"
          checked={isFirstOrderOnly}
          onChange={(e) => setIsFirstOrderOnly(e.target.checked)}
        />
        <label htmlFor="first-order-only" className="font-medium cursor-pointer">
          仅限首单生效（第 2 个月起按标牌原价续费，例如 yjx888 等首单券）
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#20221F] text-[#F7F5EF] p-4">
        <div>
          <div className="text-xs text-[#A9ACA5]">首期用码实付</div>
          <div className="font-mono-num text-2xl font-extrabold text-[#FFBE36]">¥{firstPayment.toFixed(2)}</div>
          <div className="text-[11px] text-[#A9ACA5] mt-0.5">首期立省 ¥{savedPerOrder.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">{months} 个月实际累计总支付</div>
          <div className="font-mono-num text-2xl font-extrabold">¥{multiMonthCost.toFixed(2)}</div>
          <div className="text-[11px] text-[#A9ACA5] mt-0.5">全价原累计 ¥{fullPriceMultiMonth.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">平均等效月单价</div>
          <div className="font-mono-num text-2xl font-extrabold text-[#6BA784]">
            ¥{(multiMonthCost / months).toFixed(2)}/月
          </div>
          <div className="text-[11px] text-[#A9ACA5] mt-0.5">
            {isFirstOrderOnly ? '含首单折减与原价续费均摊' : '全周期均享受折后续费'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3. 每GB流量成本计算器（严格隔离月付/年付/一次性不限时口径） */
export function UnitCostCalculator() {
  const [cycleType, setCycleType] = useState<'monthly' | 'yearly_monthly_reset' | 'yearly_total' | 'one_time'>('monthly');
  const [totalPrice, setTotalPrice] = useState(15.5);
  const [trafficAmount, setTrafficAmount] = useState(100);
  const [actualUsageRatio, setActualUsageRatio] = useState(100);
  const [multiplier, setMultiplier] = useState(1.0);

  const calc = useMemo(() => {
    const totalNominalGB =
      cycleType === 'yearly_monthly_reset' ? trafficAmount * 12 : trafficAmount;
    const effectiveGB = (totalNominalGB * (actualUsageRatio / 100)) / multiplier;
    const nominalUnit = totalNominalGB > 0 ? totalPrice / totalNominalGB : 0;
    const realUnit = effectiveGB > 0 ? totalPrice / effectiveGB : 0;
    const monthlyCost =
      cycleType === 'monthly'
        ? totalPrice
        : cycleType === 'one_time'
        ? null
        : totalPrice / 12;

    return {
      totalNominalGB,
      effectiveGB,
      nominalUnit,
      realUnit,
      monthlyCost,
    };
  }, [cycleType, totalPrice, trafficAmount, actualUsageRatio, multiplier]);

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">套餐计费与流量口径</span>
          <select
            value={cycleType}
            onChange={(e) => setCycleType(e.target.value as typeof cycleType)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-semibold"
          >
            <option value="monthly">月付套餐（每月重置）</option>
            <option value="yearly_monthly_reset">年付套餐（每月重置配额）</option>
            <option value="yearly_total">年付套餐（全年总配额）</option>
            <option value="one_time">一次性不限时流量包（不可折算月费）</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">套餐实付总价 (CNY)</span>
          <input
            type="number"
            min={0.1}
            step={0.5}
            value={totalPrice}
            onChange={(e) => setTotalPrice(Math.max(0.1, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">
            {cycleType === 'yearly_monthly_reset' ? '每月标称流量 (GB/月)' : '标称总流量 (GB)'}
          </span>
          <input
            type="number"
            min={1}
            value={trafficAmount}
            onChange={(e) => setTrafficAmount(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">实际月均利用率 (%)</span>
          <input
            type="number"
            min={10}
            max={100}
            value={actualUsageRatio}
            onChange={(e) => setActualUsageRatio(Math.min(100, Math.max(10, Number(e.target.value) || 100)))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">常用节点倍率</span>
          <input
            type="number"
            min={0.5}
            max={10}
            step={0.5}
            value={multiplier}
            onChange={(e) => setMultiplier(Math.max(0.5, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 rounded-xl bg-[#20221F] text-[#F7F5EF] p-4">
        <div>
          <div className="text-xs text-[#A9ACA5]">周期内标称总流量</div>
          <div className="font-mono-num text-xl font-extrabold">{calc.totalNominalGB} GB</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">标牌名义单价</div>
          <div className="font-mono-num text-xl font-extrabold">¥{calc.nominalUnit.toFixed(4)}/GB</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">折算浪费与倍率真实单价</div>
          <div className="font-mono-num text-xl font-extrabold text-[#FFBE36]">¥{calc.realUnit.toFixed(4)}/GB</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">月均现金流支出</div>
          <div className="font-mono-num text-base font-bold text-[#6BA784] mt-1">
            {calc.monthlyCost !== null ? `¥${calc.monthlyCost.toFixed(2)}/月` : '不适用(一次性用完为止)'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 4. 年度订阅费用计算器 */
export function AnnualCostCalculator() {
  const [monthlyPrice, setMonthlyPrice] = useState(19.88);
  const [annualPrice, setAnnualPrice] = useState(190.88);
  const [backupOneTimePrice, setBackupOneTimePrice] = useState(45.0);
  const [quarterDiscount, setQuarterDiscount] = useState(90);

  const yearByMonth = monthlyPrice * 12;
  const yearByQuarter = monthlyPrice * 3 * (quarterDiscount / 100) * 4;
  const savingsVsMonthly = yearByMonth - annualPrice;
  const halfYearExitRisk = Math.max(0, annualPrice - monthlyPrice * 6);

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">标准月付单价 (CNY/月)</span>
          <input
            type="number"
            min={1}
            step={0.5}
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">同档年付优惠价 (CNY/年)</span>
          <input
            type="number"
            min={1}
            step={1}
            value={annualPrice}
            onChange={(e) => setAnnualPrice(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">季付折扣率 (% 如 90=9折)</span>
          <input
            type="number"
            min={50}
            max={100}
            value={quarterDiscount}
            onChange={(e) => setQuarterDiscount(Math.min(100, Math.max(50, Number(e.target.value) || 100)))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">备用不限时包预算 (CNY)</span>
          <input
            type="number"
            min={0}
            step={5}
            value={backupOneTimePrice}
            onChange={(e) => setBackupOneTimePrice(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
      </div>

      <div className="lw-table-wrap">
        <table className="lw-table text-xs">
          <thead>
            <tr>
              <th>付费组合策略</th>
              <th>年度总支出</th>
              <th>单次最大资金暴露</th>
              <th>较纯月付差额</th>
              <th>消费建议评估</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>A. 逐月续费 × 12 期</th>
              <td className="font-mono-num font-bold">¥{yearByMonth.toFixed(2)}</td>
              <td className="font-mono-num">¥{monthlyPrice.toFixed(2)}</td>
              <td className="font-mono-num">基准 ¥0.00</td>
              <td>单次风险最低，适合首次体验或跨平台切换</td>
            </tr>
            <tr>
              <th>B. 季付 × 4 期 ({quarterDiscount / 10}折)</th>
              <td className="font-mono-num font-bold">¥{yearByQuarter.toFixed(2)}</td>
              <td className="font-mono-num">¥{(monthlyPrice * 3 * (quarterDiscount / 100)).toFixed(2)}</td>
              <td className="font-mono-num text-[var(--accent-forest)]">省 ¥{(yearByMonth - yearByQuarter).toFixed(2)}</td>
              <td>平衡折扣与中期流动性（推荐已稳定跑满1个月后升级）</td>
            </tr>
            <tr>
              <th>C. 一次性年付</th>
              <td className="font-mono-num font-bold">¥{annualPrice.toFixed(2)}</td>
              <td className="font-mono-num text-[var(--danger-ink)]">¥{annualPrice.toFixed(2)}</td>
              <td className="font-mono-num text-[var(--accent-forest)]">省 ¥{savingsVsMonthly.toFixed(2)}</td>
              <td>若第 6 个月停服，潜在未耗净值约 ¥{halfYearExitRisk.toFixed(2)}</td>
            </tr>
            <tr>
              <th>D. 季付主力 + 不限时气囊</th>
              <td className="font-mono-num font-bold">¥{(yearByQuarter + backupOneTimePrice).toFixed(2)}</td>
              <td className="font-mono-num">¥{(monthlyPrice * 3 * (quarterDiscount / 100) + backupOneTimePrice).toFixed(2)}</td>
              <td className="font-mono-num">多 ¥{backupOneTimePrice.toFixed(2)} 冗余</td>
              <td>双服务商抗断网容灾推荐组合</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 5. 文件传输时间计算器 */
export function TransferTimeCalculator() {
  const [fileSize, setFileSize] = useState(10);
  const [unit, setUnit] = useState<'GB' | 'MB'>('GB');
  const [bandwidthMbps, setBandwidthMbps] = useState(100);
  const [efficiency, setEfficiency] = useState(0.85);

  const calc = useMemo(() => {
    const totalBits = unit === 'GB' ? fileSize * 1024 * 8 * 1e6 : fileSize * 8 * 1e6;
    const effectiveBps = bandwidthMbps * 1e6 * efficiency;
    const seconds = effectiveBps > 0 ? totalBits / effectiveBps : 0;
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const remSecs = Math.round(seconds % 60);
    const formatted =
      hrs > 0
        ? `${hrs} 小时 ${remMins} 分 ${remSecs} 秒`
        : mins > 0
        ? `${mins} 分 ${remSecs} 秒`
        : `${seconds.toFixed(1)} 秒`;
    const speedMBps = (bandwidthMbps * efficiency) / 8;
    return { formatted, speedMBps };
  }, [fileSize, unit, bandwidthMbps, efficiency]);

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">待传输文件大小</span>
          <input
            type="number"
            min={1}
            value={fileSize}
            onChange={(e) => setFileSize(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">体积单位</span>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'GB' | 'MB')}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
          >
            <option value="GB">GB (1024 MB)</option>
            <option value="MB">MB</option>
          </select>
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">有效可用带宽 (Mbps)</span>
          <input
            type="number"
            min={1}
            max={10000}
            value={bandwidthMbps}
            onChange={(e) => setBandwidthMbps(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-bold text-[var(--text-secondary)]">协议开销折减系数</span>
          <select
            value={efficiency}
            onChange={(e) => setEfficiency(Number(e.target.value))}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-num text-sm"
          >
            <option value={1}>100% 理论上限（无损耗）</option>
            <option value={0.85}>85% 标准 TLS/代理隧道有效率</option>
            <option value={0.7}>70% 晚高峰跨境波动估计</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#20221F] text-[#F7F5EF] p-4">
        <div>
          <div className="text-xs text-[#A9ACA5]">折算实际下载速率</div>
          <div className="font-mono-num text-2xl font-extrabold text-[#6BA784]">{calc.speedMBps.toFixed(2)} MB/s</div>
        </div>
        <div>
          <div className="text-xs text-[#A9ACA5]">预计完整传输耗时</div>
          <div className="font-mono-num text-2xl font-extrabold text-[#FFBE36]">{calc.formatted}</div>
        </div>
      </div>
    </div>
  );
}

/* 6. 网络延迟记录工具（严格诚实披露浏览器无ICMP权限，支持本地HTTP基准测试与人工样本统计） */
interface LatencySample {
  id: string;
  label: string;
  ms: number;
  time: string;
  method: string;
}

export function LatencyRecorderTool() {
  const [samples, setSamples] = useState<LatencySample[]>([]);
  const [nodeName, setNodeName] = useState('香港 IEPL 晚高峰样本');
  const [manualMs, setManualMs] = useState(42);
  const [testing, setTesting] = useState(false);

  const runBrowserHttpProbe = async () => {
    setTesting(true);
    try {
      const start = performance.now();
      await fetch(`${window.location.origin}/favicon.svg?_t=${Date.now()}`, { cache: 'no-store' });
      const rtt = Math.round(performance.now() - start);
      setSamples((prev) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          label: '本地站点 HTTP 同源连接基线',
          ms: rtt,
          time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          method: 'Browser Fetch RTT',
        },
        ...prev,
      ]);
    } catch {
      // ignore offline error
    } finally {
      setTesting(false);
    }
  };

  const addManualSample = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nodeName.trim() || manualMs <= 0) return;
    setSamples((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        label: nodeName.trim(),
        ms: Number(manualMs),
        time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        method: '用户端实测录入 (URLTest/TCPing)',
      },
      ...prev,
    ]);
  };

  const stats = useMemo(() => {
    if (samples.length === 0) return null;
    const sorted = [...samples].map((s) => s.ms).sort((a, b) => a - b);
    const avg = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    const p50 = sorted[Math.floor((sorted.length - 1) * 0.5)];
    const p95 = sorted[Math.floor((sorted.length - 1) * 0.95)];
    const jitter = sorted[sorted.length - 1] - sorted[0];
    return { avg, p50, p95, jitter };
  }, [samples]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4 flex items-start gap-3 text-xs">
        <AlertTriangle className="w-5 h-5 text-[var(--accent-amber-ink)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <strong className="text-sm text-[var(--text-primary)]">
            技术局限透明声明：浏览器沙盒无法发送底层 ICMP Ping，也无法替代跨境节点握手测试
          </strong>
          <p className="text-[var(--text-secondary)] m-0 leading-relaxed">
            本工具仅提供两项诚实功能：① 执行一次本地浏览器同源 HTTP `fetch()` RTT 基准测量；② 供您录入自己在 Clash Verge Rev / Shadowrocket 中实际测得的 URLTest/TCPing 样本，自动计算 P50 中位数、P95 尾延迟与抖动极差。绝不伪造各机场延迟数字。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 space-y-3">
          <h2 className="text-sm font-extrabold m-0">方式 A：本机 HTTP 同源基线测量</h2>
          <p className="text-xs text-[var(--text-secondary)] m-0">
            测量当前设备到站点缓存/主机的单次 HTTP 请求耗时，用于校准本地端渲染与网络基础响应。
          </p>
          <button
            type="button"
            disabled={testing}
            onClick={runBrowserHttpProbe}
            className="lw-btn-primary !text-xs"
          >
            <Activity className="w-4 h-4" aria-hidden="true" />
            <span>{testing ? '正在测量中...' : '记录一次本机 HTTP RTT'}</span>
          </button>
        </div>

        <form onSubmit={addManualSample} className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 space-y-3">
          <h2 className="text-sm font-extrabold m-0">方式 B：录入客户端真实延迟样本</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={nodeName}
              onChange={(e) => setNodeName(e.target.value)}
              placeholder="节点或时段备注"
              aria-label="节点名称或时段备注"
              className="sm:col-span-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              min={1}
              max={10000}
              value={manualMs}
              onChange={(e) => setManualMs(Number(e.target.value) || 0)}
              aria-label="实测毫秒数"
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono-num text-xs"
            />
          </div>
          <button type="submit" className="lw-btn-secondary !py-1.5 !px-3 !text-xs">
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>添加样本到实验台帐</span>
          </button>
        </form>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#20221F] text-[#F7F5EF] p-4 font-mono-num">
          <div>
            <div className="text-[11px] font-sans text-[#A9ACA5]">均值 (Avg)</div>
            <div className="text-lg font-extrabold">{stats.avg.toFixed(1)} ms</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-[#A9ACA5]">P50 中位延迟</div>
            <div className="text-lg font-extrabold text-[#6BA784]">{stats.p50} ms</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-[#A9ACA5]">P95 尾延迟</div>
            <div className="text-lg font-extrabold text-[#FFBE36]">{stats.p95} ms</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-[#A9ACA5]">全距抖动 (Max-Min)</div>
            <div className="text-lg font-extrabold">{stats.jitter} ms</div>
          </div>
        </div>
      )}

      {samples.length > 0 && (
        <div className="lw-table-wrap">
          <table className="lw-table text-xs">
            <thead>
              <tr>
                <th>记录时刻</th>
                <th>节点/样本标签</th>
                <th>测量方式</th>
                <th>耗时 (ms)</th>
                <th>移除</th>
              </tr>
            </thead>
            <tbody>
              {samples.map((s) => (
                <tr key={s.id}>
                  <td className="font-mono-num">{s.time}</td>
                  <td className="font-semibold">{s.label}</td>
                  <td className="text-[var(--text-secondary)]">{s.method}</td>
                  <td className="font-mono-num font-bold text-[var(--accent-forest)]">{s.ms} ms</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setSamples((prev) => prev.filter((x) => x.id !== s.id))}
                      className="text-[var(--danger-ink)] bg-transparent border-0 cursor-pointer"
                      aria-label="删除样本"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {samples.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <CheckCircle2 className="w-4 h-4 text-[var(--accent-forest)]" aria-hidden="true" />
          <span>尚未记录样本，可点击上方按钮执行本机 HTTP 测试或手动录入客户端测得延迟。</span>
        </div>
      )}
    </div>
  );
}
