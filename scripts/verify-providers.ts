import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import type { ProviderRecord } from '../src/lib/data.ts';

export interface ProviderCheckResult {
  slug: string;
  name: string;
  serviceStatus: string;
  url: string;
  reachable: boolean | null;
  httpStatus: number | null;
  note: string;
}

export async function verifyProviders(networkCheck = false): Promise<ProviderCheckResult[]> {
  const providersPath = path.join(PROJECT_ROOT, 'data', 'providers.json');
  const providers: ProviderRecord[] = JSON.parse(fs.readFileSync(providersPath, 'utf8'));
  const results: ProviderCheckResult[] = [];

  for (const p of providers) {
    if (p.serviceStatus === 'defunct' || p.serviceStatus === 'high_risk') {
      results.push({
        slug: p.slug,
        name: p.name,
        serviceStatus: p.serviceStatus,
        url: p.registerUrl,
        reachable: false,
        httpStatus: null,
        note: '风险隔离品牌：已停推并禁联，不发探测请求',
      });
      continue;
    }

    if (!networkCheck || !p.registerUrl) {
      results.push({
        slug: p.slug,
        name: p.name,
        serviceStatus: p.serviceStatus,
        url: p.registerUrl,
        reachable: null,
        httpStatus: null,
        note: p.allowOutboundPromo ? '结构校验通过(未开启外部网络探测)' : '暂缓开放外链待补全资料',
      });
      continue;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const resp = await fetch(p.registerUrl, {
        method: 'HEAD',
        redirect: 'manual',
        headers: { 'User-Agent': 'LINKWISE-HealthCheck/2.2' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      results.push({
        slug: p.slug,
        name: p.name,
        serviceStatus: p.serviceStatus,
        url: p.registerUrl,
        reachable: resp.status < 500,
        httpStatus: resp.status,
        note: resp.status >= 400 ? '返回4xx/5xx需人工复核落地页' : '域名响应正常',
      });
    } catch (err) {
      results.push({
        slug: p.slug,
        name: p.name,
        serviceStatus: p.serviceStatus,
        url: p.registerUrl,
        reachable: false,
        httpStatus: null,
        note: `连接超时或被阻断（待人工复核）: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const online = process.argv.includes('--online');
  const out = await verifyProviders(online);
  const activeOk = out.filter((r) => r.serviceStatus.startsWith('active')).length;
  console.log(`品牌核验完成: 总计 ${out.length} 家（在售 ${activeOk} 家，模式: ${online ? '在线HTTP探测' : '离线结构校验'}）`);
  if (online) {
    out.filter((r) => r.reachable === false && r.serviceStatus.startsWith('active')).forEach((r) => {
      console.warn(`[人工核验队列] ${r.name} (${r.url}): ${r.note}`);
    });
  }
}
