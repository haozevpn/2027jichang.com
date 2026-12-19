import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { syncBingIndexStatus } from './bing-status.ts';

export interface IndexNowSubmitResult {
  submitted: boolean;
  dryRun: boolean;
  urlCount: number;
  statusNote: string;
}

export async function submitIndexNow(options: { urls?: string[]; dryRun?: boolean; changedOnly?: boolean } = {}): Promise<IndexNowSubmitResult> {
  const siteUrl = (process.env.SITE_URL || 'https://2027jichang.com').replace(/\/+$/, '');
  const key = process.env.INDEXNOW_KEY || '';
  const dryRun = options.dryRun ?? process.argv.includes('--dry-run');
  const changedOnly = options.changedOnly ?? process.argv.includes('--changed-only');

  let urlList = options.urls || [];
  if (urlList.length === 0 && changedOnly) {
    const changedSet = new Set<string>();
    try {
      const { execSync } = await import('node:child_process');
      const diffOut = execSync('git diff --name-only HEAD~1 2>/dev/null || git status --porcelain', {
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
      });
      for (const rawLine of diffOut.split(/\r?\n/)) {
        const file = rawLine.trim().replace(/^[AMDRC?]+\s+/, '');
        if (!file) continue;
        const articleMatch = file.match(/^src\/content\/articles\/(.+)\.mdx$/);
        if (articleMatch) {
          changedSet.add(`${siteUrl}/articles/${articleMatch[1]}/`);
        } else if (file.startsWith('src/pages/') && file.endsWith('/index.astro')) {
          const route = file.slice('src/pages'.length, -'index.astro'.length);
          if (!route.includes('[')) changedSet.add(`${siteUrl}${route}`);
        } else if (file === 'src/pages/index.astro' || file === 'src/config/site.ts') {
          changedSet.add(`${siteUrl}/`);
        } else if (file === 'data/providers.json' || file === 'src/pages/providers/[slug]/index.astro') {
          changedSet.add(`${siteUrl}/providers/`);
          changedSet.add(`${siteUrl}/ranking/`);
          changedSet.add(`${siteUrl}/recommend/`);
        }
      }
    } catch {
      // Fallback safely when git history is unavailable
    }
    if (changedSet.size > 0) {
      urlList = [...changedSet];
    }
  }
  if (urlList.length === 0) {
    const sitemapPath = path.join(PROJECT_ROOT, 'dist', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const xml = fs.readFileSync(sitemapPath, 'utf8');
      urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).slice(0, 10000);
    } else {
      urlList = [`${siteUrl}/`, `${siteUrl}/recommend/`, `${siteUrl}/ranking/`];
    }
  }

  if (!key) {
    const note = '未配置 INDEXNOW_KEY 环境变量（且未部署校验密钥文件），跳过实网推送并标记为待配置凭据';
    syncBingIndexStatus({
      submittedUrls: urlList,
      submissionEvent: {
        timestamp: new Date().toISOString(),
        dryRun: true,
        changedOnly,
        urlCount: urlList.length,
        httpStatus: null,
        accepted: false,
        note,
      },
    });
    return {
      submitted: false,
      dryRun,
      urlCount: urlList.length,
      statusNote: note,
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
    const note = `[DRY-RUN] 准备提交 ${urlList.length} 个 URL 至 https://api.indexnow.org/indexnow (keyLocation=${payload.keyLocation})；IndexNow 提交成功不代表已经收录`;
    syncBingIndexStatus({
      submittedUrls: urlList,
      submissionEvent: {
        timestamp: new Date().toISOString(),
        dryRun: true,
        changedOnly,
        urlCount: urlList.length,
        httpStatus: null,
        accepted: false,
        note,
      },
    });
    return {
      submitted: false,
      dryRun: true,
      urlCount: urlList.length,
      statusNote: note,
    };
  }

  // 上线前校验线上 /<key>.txt 密钥文件是否真实可读且内容一致
  try {
    const keyResp = await fetch(payload.keyLocation);
    const keyBody = keyResp.ok ? (await keyResp.text()).trim() : '';
    if (!keyResp.ok || keyBody !== key) {
      const note = `校验密钥文件 ${payload.keyLocation} 失败 (HTTP ${keyResp.status})，中止本次 IndexNow 提交以避免无效请求`;
      syncBingIndexStatus({
        submittedUrls: urlList,
        submissionEvent: {
          timestamp: new Date().toISOString(),
          dryRun: false,
          changedOnly,
          urlCount: urlList.length,
          httpStatus: keyResp.status,
          accepted: false,
          note,
        },
      });
      return {
        submitted: false,
        dryRun: false,
        urlCount: urlList.length,
        statusNote: note,
      };
    }
  } catch {
    const note = `无法访问密钥验证地址 ${payload.keyLocation}，请确认 Cloudflare Pages / CDN 已放行并部署完成`;
    syncBingIndexStatus({
      submittedUrls: urlList,
      submissionEvent: {
        timestamp: new Date().toISOString(),
        dryRun: false,
        changedOnly,
        urlCount: urlList.length,
        httpStatus: null,
        accepted: false,
        note,
      },
    });
    return {
      submitted: false,
      dryRun: false,
      urlCount: urlList.length,
      statusNote: note,
    };
  }

  const resp = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (resp.ok || resp.status === 202) {
    const note = `IndexNow 提交受理成功 (HTTP ${resp.status})；注意：IndexNow 提交成功不代表已经收录，请通过 Bing Webmaster Tools 核对抓取状态`;
    syncBingIndexStatus({
      submittedUrls: urlList,
      submissionEvent: {
        timestamp: new Date().toISOString(),
        dryRun: false,
        changedOnly,
        urlCount: urlList.length,
        httpStatus: resp.status,
        accepted: true,
        note,
      },
    });
    return {
      submitted: true,
      dryRun: false,
      urlCount: urlList.length,
      statusNote: note,
    };
  }

  const failNote = `IndexNow 提交返回异常状态 HTTP ${resp.status}`;
  syncBingIndexStatus({
    submittedUrls: urlList,
    submissionEvent: {
      timestamp: new Date().toISOString(),
      dryRun: false,
      changedOnly,
      urlCount: urlList.length,
      httpStatus: resp.status,
      accepted: false,
      note: failNote,
    },
  });
  return {
    submitted: false,
    dryRun: false,
    urlCount: urlList.length,
    statusNote: failNote,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const urlsArg = process.argv.find((a) => a.startsWith('--urls='))?.split('=')[1];
  const urls = urlsArg ? urlsArg.split(',').filter(Boolean) : [];
  const res = await submitIndexNow({ urls });
  console.log(res);
}
