import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';

export interface IndexNowSubmitResult {
  submitted: boolean;
  dryRun: boolean;
  urlCount: number;
  statusNote: string;
}

export async function submitIndexNow(options: { urls?: string[]; dryRun?: boolean } = {}): Promise<IndexNowSubmitResult> {
  const siteUrl = (process.env.SITE_URL || 'https://2027jichang.com').replace(/\/+$/, '');
  const key = process.env.INDEXNOW_KEY || '';
  const dryRun = options.dryRun ?? process.argv.includes('--dry-run');

  let urlList = options.urls || [];
  if (urlList.length === 0) {
    const sitemapPath = path.join(PROJECT_ROOT, 'dist', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const xml = fs.readFileSync(sitemapPath, 'utf8');
      urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).slice(0, 100);
    } else {
      urlList = [`${siteUrl}/`, `${siteUrl}/recommend/`, `${siteUrl}/ranking/`];
    }
  }

  if (!key) {
    return {
      submitted: false,
      dryRun,
      urlCount: urlList.length,
      statusNote: '未配置 INDEXNOW_KEY 环境变量（且未部署校验密钥文件），跳过实网推送并标记为待配置凭据',
    };
  }

  const host = new URL(siteUrl).host;
  const payload = {
    host,
    key,
    keyLocation: `${siteUrl}/${key}.txt`,
    urlList,
  };

  if (dryRun) {
    return {
      submitted: false,
      dryRun: true,
      urlCount: urlList.length,
      statusNote: `[DRY-RUN] 准备提交 ${urlList.length} 个 URL 至 https://api.indexnow.org/indexnow (keyLocation=${payload.keyLocation})`,
    };
  }

  const resp = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (resp.ok || resp.status === 202) {
    return {
      submitted: true,
      dryRun: false,
      urlCount: urlList.length,
      statusNote: `IndexNow 提交受理成功 (HTTP ${resp.status})，不代表搜索引擎已即时收录`,
    };
  }

  return {
    submitted: false,
    dryRun: false,
    urlCount: urlList.length,
    statusNote: `IndexNow 提交返回异常状态 HTTP ${resp.status}`,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const urlsArg = process.argv.find((a) => a.startsWith('--urls='))?.split('=')[1];
  const urls = urlsArg ? urlsArg.split(',').filter(Boolean) : [];
  const res = await submitIndexNow({ urls });
  console.log(res);
}
