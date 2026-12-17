import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import type { CouponRecord, ProviderRecord } from '../src/lib/data.ts';

export interface CouponCheckReport {
  totalCoupons: number;
  withExplicitCode: number;
  warnings: string[];
}

export function checkCoupons(): CouponCheckReport {
  const coupons: CouponRecord[] = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, 'data', 'coupons.json'), 'utf8')
  );
  const providers: ProviderRecord[] = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, 'data', 'providers.json'), 'utf8')
  );
  const provMap = new Map(providers.map((p) => [p.slug, p]));
  const warnings: string[] = [];

  for (const c of coupons) {
    const p = provMap.get(c.providerSlug);
    if (!p || p.serviceStatus === 'defunct' || p.serviceStatus === 'high_risk') {
      warnings.push(`${c.providerName}: 优惠关联了不可用或高危品牌`);
    }
    if (c.code && c.discountPercent === null) {
      warnings.push(`${c.providerName} (${c.code}): 优惠码缺少明确折扣百分比，需在页面标注以结算页为准`);
    }
  }

  return {
    totalCoupons: coupons.length,
    withExplicitCode: coupons.filter((c) => Boolean(c.code)).length,
    warnings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const rep = checkCoupons();
  console.log(`优惠码检查完成: 共 ${rep.totalCoupons} 条（明确折扣码 ${rep.withExplicitCode} 个），提示 ${rep.warnings.length} 条`);
  rep.warnings.forEach((w) => console.log(' -', w));
}
