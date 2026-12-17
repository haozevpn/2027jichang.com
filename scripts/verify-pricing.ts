import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import type { PlanRecord } from '../src/lib/data.ts';

export interface PricingAuditResult {
  totalPlans: number;
  anomalies: string[];
  baselineDiffCount: number;
  diffDetails: string[];
}

export function verifyPricing(): PricingAuditResult {
  const plans: PlanRecord[] = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, 'data', 'plans.json'), 'utf8')
  );
  const history = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, 'data', 'content-history.json'), 'utf8')
  ) as { providerSnapshots: { slug: string; minPureMonthlyCNY: number | null; planCount: number }[] };

  const anomalies: string[] = [];

  for (const pl of plans) {
    if (pl.billingCycle === 'one_time' && pl.monthlyEquivalentCNY !== null) {
      anomalies.push(`${pl.id}: 一次性不限时套餐错误设置了月均价格 (${pl.monthlyEquivalentCNY})`);
    }
    if (pl.billingCycle === 'one_time' && pl.monthlyEffectiveTrafficGB !== null) {
      anomalies.push(`${pl.id}: 一次性不限时套餐错误换算了月度流量 (${pl.monthlyEffectiveTrafficGB})`);
    }
    if (pl.priceCNY !== null && pl.priceCNY <= 0 && pl.billingCycle !== 'trial') {
      anomalies.push(`${pl.id}: 非试用套餐价格异常 (${pl.priceCNY})`);
    }
    if (pl.pricePerGB !== null && pl.priceCNY !== null && pl.trafficGB) {
      const denom =
        pl.billingCycle === 'yearly' && pl.trafficCycle === 'monthly_reset'
          ? pl.trafficGB * 12
          : pl.trafficGB;
      const expected = Number((pl.priceCNY / denom).toFixed(4));
      if (Math.abs(expected - pl.pricePerGB) > 0.002) {
        anomalies.push(`${pl.id}: 每GB单价公式不匹配 (stored=${pl.pricePerGB}, expected=${expected})`);
      }
    }
  }

  // 与历史基线快照对照
  const diffDetails: string[] = [];
  const byProv = new Map<string, PlanRecord[]>();
  for (const pl of plans) {
    const arr = byProv.get(pl.providerSlug) || [];
    arr.push(pl);
    byProv.set(pl.providerSlug, arr);
  }

  for (const snap of history.providerSnapshots) {
    const curPlans = byProv.get(snap.slug) || [];
    if (curPlans.length !== snap.planCount) {
      diffDetails.push(`${snap.slug}: 套餐数量变更 (${snap.planCount} -> ${curPlans.length})`);
    }
    const monthlyPrices = curPlans
      .filter((p) => p.billingCycle === 'monthly' && p.priceCNY !== null)
      .map((p) => p.priceCNY as number);
    const curMin = monthlyPrices.length ? Math.min(...monthlyPrices) : null;
    if (curMin !== snap.minPureMonthlyCNY) {
      diffDetails.push(`${snap.slug}: 最低月付价格变更 (${snap.minPureMonthlyCNY} -> ${curMin})`);
    }
  }

  return {
    totalPlans: plans.length,
    anomalies,
    baselineDiffCount: diffDetails.length,
    diffDetails,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = verifyPricing();
  console.log(`套餐数学与基线校验: 共 ${res.totalPlans} 档，口径异常 ${res.anomalies.length} 项，基线价格变动 ${res.baselineDiffCount} 项`);
  if (res.anomalies.length > 0) {
    console.error(res.anomalies);
    process.exit(1);
  }
}
