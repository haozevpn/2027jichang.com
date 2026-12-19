import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { SITE_CONFIG } from '../src/config/site.ts';

export type BingCrawlState =
  | 'not_submitted'
  | 'dry_run_queued'
  | 'submitted_pending_crawl'
  | 'crawled_verified'
  | 'indexed_verified'
  | 'submission_failed';

export interface BingUrlStatusRecord {
  url: string;
  sitemapLastmod: string;
  inSitemap: boolean;
  lastSubmittedAt: string | null;
  lastIndexNowResult: string;
  crawlState: BingCrawlState;
  lastVerifiedInBingAt: string | null;
}

export interface BingIndexStatusLog {
  siteUrl: string;
  updatedAt: string;
  governanceNotices: string[];
  bingWebmasterReadiness: {
    msvalidateMetaConfigured: boolean;
    bingSiteAuthXmlPresent: boolean;
    indexNowKeyConfigured: boolean;
    robotsTxtReady: boolean;
    sitemapReady: boolean;
    sitemapUrlCount: number;
  };
  summary: {
    totalTrackedUrls: number;
    submittedPendingCrawl: number;
    crawledVerified: number;
    indexedVerified: number;
    notSubmitted: number;
  };
  recentSubmissions: {
    timestamp: string;
    dryRun: boolean;
    changedOnly: boolean;
    urlCount: number;
    httpStatus: number | null;
    note: string;
  }[];
  urls: BingUrlStatusRecord[];
}

const STATUS_JSON_PATH = path.join(PROJECT_ROOT, 'data', 'bing-index-status.json');
const STATUS_REPORT_PATH = path.join(PROJECT_ROOT, 'reports', 'bing-crawl-index-log.md');

const GOVERNANCE_NOTICES = [
  'IndexNow 提交成功不代表已经收录。',
  'Sitemap 存在不代表已经获得排名。',
  '不得承诺排名和流量。',
];

function readExistingLog(): BingIndexStatusLog | null {
  if (!fs.existsSync(STATUS_JSON_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(STATUS_JSON_PATH, 'utf8')) as BingIndexStatusLog;
  } catch {
    return null;
  }
}

function readSitemapEntries(): { loc: string; lastmod: string }[] {
  const sitemapPath = path.join(PROJECT_ROOT, 'dist', 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return [];
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const entries: { loc: string; lastmod: string }[] = [];
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block[1].match(/<loc>(.*?)<\/loc>/)?.[1]?.trim();
    const lastmod = block[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1]?.trim() || SITE_CONFIG.verifiedDate;
    if (loc) entries.push({ loc, lastmod });
  }
  return entries;
}

export function syncBingIndexStatus(options: {
  submittedUrls?: string[];
  submissionEvent?: {
    timestamp: string;
    dryRun: boolean;
    changedOnly: boolean;
    urlCount: number;
    httpStatus: number | null;
    accepted: boolean;
    note: string;
  };
  crawledUrls?: string[];
  indexedUrls?: string[];
} = {}): BingIndexStatusLog {
  const nowIso = new Date().toISOString();
  const prev = readExistingLog();
  const prevByUrl = new Map<string, BingUrlStatusRecord>((prev?.urls || []).map((u) => [u.url, u]));
  const sitemapEntries = readSitemapEntries();

  const submittedSet = new Set(options.submittedUrls || []);
  const crawledSet = new Set(options.crawledUrls || []);
  const indexedSet = new Set(options.indexedUrls || []);

  const mergedMap = new Map<string, BingUrlStatusRecord>();

  for (const entry of sitemapEntries) {
    const old = prevByUrl.get(entry.loc);
    let crawlState: BingCrawlState = old?.crawlState || 'not_submitted';
    let lastSubmittedAt = old?.lastSubmittedAt || null;
    let lastIndexNowResult = old?.lastIndexNowResult || '尚未提交 IndexNow';
    let lastVerifiedInBingAt = old?.lastVerifiedInBingAt || null;

    if (options.submissionEvent && submittedSet.has(entry.loc)) {
      if (options.submissionEvent.dryRun) {
        if (crawlState === 'not_submitted') crawlState = 'dry_run_queued';
        lastIndexNowResult = options.submissionEvent.note;
      } else if (options.submissionEvent.accepted) {
        if (crawlState !== 'crawled_verified' && crawlState !== 'indexed_verified') {
          crawlState = 'submitted_pending_crawl';
        }
        lastSubmittedAt = options.submissionEvent.timestamp;
        lastIndexNowResult = options.submissionEvent.note;
      } else {
        if (crawlState === 'not_submitted') crawlState = 'submission_failed';
        lastIndexNowResult = options.submissionEvent.note;
      }
    }

    if (crawledSet.has(entry.loc)) {
      if (crawlState !== 'indexed_verified') crawlState = 'crawled_verified';
      lastVerifiedInBingAt = nowIso;
    }
    if (indexedSet.has(entry.loc)) {
      crawlState = 'indexed_verified';
      lastVerifiedInBingAt = nowIso;
    }

    mergedMap.set(entry.loc, {
      url: entry.loc,
      sitemapLastmod: entry.lastmod,
      inSitemap: true,
      lastSubmittedAt,
      lastIndexNowResult,
      crawlState,
      lastVerifiedInBingAt,
    });
  }

  for (const old of prevByUrl.values()) {
    if (!mergedMap.has(old.url)) {
      mergedMap.set(old.url, { ...old, inSitemap: false });
    }
  }

  const urls = Array.from(mergedMap.values()).sort((a, b) => a.url.localeCompare(b.url));
  const recentSubmissions = [...(prev?.recentSubmissions || [])];
  if (options.submissionEvent) {
    recentSubmissions.unshift({
      timestamp: options.submissionEvent.timestamp,
      dryRun: options.submissionEvent.dryRun,
      changedOnly: options.submissionEvent.changedOnly,
      urlCount: options.submissionEvent.urlCount,
      httpStatus: options.submissionEvent.httpStatus,
      note: options.submissionEvent.note,
    });
  }

  const robotsPath = path.join(PROJECT_ROOT, 'dist', 'robots.txt');
  const robotsReady =
    fs.existsSync(robotsPath) && fs.readFileSync(robotsPath, 'utf8').includes(`${SITE_CONFIG.siteUrl}/sitemap.xml`);
  const bingVerif =
    process.env.BING_SITE_VERIFICATION || process.env.PUBLIC_BING_SITE_VERIFICATION || '';
  const indexNowKey = process.env.INDEXNOW_KEY || process.env.PUBLIC_INDEXNOW_KEY || '';
  const bingSiteAuthXmlPresent =
    fs.existsSync(path.join(PROJECT_ROOT, 'public', 'BingSiteAuth.xml')) ||
    fs.existsSync(path.join(PROJECT_ROOT, 'dist', 'BingSiteAuth.xml'));

  const summary = {
    totalTrackedUrls: urls.filter((u) => u.inSitemap).length,
    submittedPendingCrawl: urls.filter((u) => u.inSitemap && u.crawlState === 'submitted_pending_crawl').length,
    crawledVerified: urls.filter((u) => u.inSitemap && u.crawlState === 'crawled_verified').length,
    indexedVerified: urls.filter((u) => u.inSitemap && u.crawlState === 'indexed_verified').length,
    notSubmitted: urls.filter((u) => u.inSitemap && (u.crawlState === 'not_submitted' || u.crawlState === 'dry_run_queued')).length,
  };

  const log: BingIndexStatusLog = {
    siteUrl: SITE_CONFIG.siteUrl,
    updatedAt: nowIso,
    governanceNotices: GOVERNANCE_NOTICES,
    bingWebmasterReadiness: {
      msvalidateMetaConfigured: Boolean(bingVerif),
      bingSiteAuthXmlPresent,
      indexNowKeyConfigured: Boolean(indexNowKey),
      robotsTxtReady: robotsReady,
      sitemapReady: sitemapEntries.length > 0,
      sitemapUrlCount: sitemapEntries.length,
    },
    summary,
    recentSubmissions: recentSubmissions.slice(0, 20),
    urls,
  };

  fs.mkdirSync(path.dirname(STATUS_JSON_PATH), { recursive: true });
  fs.writeFileSync(STATUS_JSON_PATH, `${JSON.stringify(log, null, 2)}\n`, 'utf8');

  const md = `# Bing 抓取与索引状态记录 (${SITE_CONFIG.siteUrl})

> 最近同步时间: ${nowIso}
>
> 合规声明：
> - **${GOVERNANCE_NOTICES[0]}**
> - **${GOVERNANCE_NOTICES[1]}**
> - **${GOVERNANCE_NOTICES[2]}**

## 1. Bing Webmaster Tools & IndexNow 接入就绪状态

| 检查项 | 当前状态 | 接入说明 |
| :--- | :--- | :--- |
| HTML \`msvalidate.01\` 验证标签 | ${bingVerif ? '已通过环境变量注入' : '等待配置 BING_SITE_VERIFICATION'} | 设置环境变数 \`BING_SITE_VERIFICATION\` 后由 \`BaseLayout.astro\` 自动输出 |
| XML \`BingSiteAuth.xml\` 校验文件 | ${bingSiteAuthXmlPresent ? '已存在' : '可选（待按需生成）'} | 使用 \`BING_SITE_VERIFICATION\` 运行 \`--write-auth\` 或在 Cloudflare/Pages 托管 |
| \`INDEXNOW_KEY\` 与静态校验文件 | ${indexNowKey ? '已配置密钥' : '等待配置 INDEXNOW_KEY'} | 自动构建 \`/<INDEXNOW_KEY>.txt\` 并支持 \`--changed-only\` 精准提交 |
| \`robots.txt\` 与 \`sitemap.xml\` | ${robotsReady && sitemapEntries.length > 0 ? `就绪 (${sitemapEntries.length} URLs)` : '需先运行 npm run build'} | \`sitemap.xml\` 已包含每页真实 \`<lastmod>\` 与规范域名 |

## 2. 索引与抓取状态汇总

- 纳入 Sitemap 追踪 URL 总数：**${summary.totalTrackedUrls}**
- 已核验收录 (\`indexed_verified\`)：**${summary.indexedVerified}**
- 已核验抓取 (\`crawled_verified\`)：**${summary.crawledVerified}**
- 已推 IndexNow 待抓取 (\`submitted_pending_crawl\`)：**${summary.submittedPendingCrawl}**
- 待初次推送或待配置密钥：**${summary.notSubmitted}**

## 3. 最近 IndexNow 提交流水 (最多保留 20 条)

| 时间 (UTC) | 模式 | 推送 URL 数 | HTTP 状态 | 状态说明 |
| :--- | :--- | :--- | :--- | :--- |
${
  recentSubmissions.length > 0
    ? recentSubmissions
        .slice(0, 10)
        .map(
          (r) =>
            `| ${r.timestamp} | ${r.dryRun ? 'Dry-Run' : r.changedOnly ? 'Changed-Only' : 'Full'} | ${r.urlCount} | ${r.httpStatus ?? '—'} | ${r.note} |`
        )
        .join('\n')
    : '| — | — | 0 | — | 尚无提交记录 |'
}
`;

  fs.mkdirSync(path.dirname(STATUS_REPORT_PATH), { recursive: true });
  fs.writeFileSync(STATUS_REPORT_PATH, md, 'utf8');

  return log;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const crawledArg = process.argv.find((a) => a.startsWith('--record-crawled='))?.split('=')[1];
  const indexedArg = process.argv.find((a) => a.startsWith('--record-indexed='))?.split('=')[1];
  if (process.argv.includes('--write-auth')) {
    const verif = (process.env.BING_SITE_VERIFICATION || process.env.PUBLIC_BING_SITE_VERIFICATION || '').trim();
    if (verif) {
      const xmlOut = `<?xml version="1.0"?>\n<users>\n\t<user>${verif}</user>\n</users>\n`;
      fs.writeFileSync(path.join(PROJECT_ROOT, 'public', 'BingSiteAuth.xml'), xmlOut, 'utf8');
      console.log('已生成 public/BingSiteAuth.xml');
    } else {
      console.log('未设置 BING_SITE_VERIFICATION，跳过生成 public/BingSiteAuth.xml');
    }
  }
  const result = syncBingIndexStatus({
    crawledUrls: crawledArg ? crawledArg.split(',').filter(Boolean) : [],
    indexedUrls: indexedArg ? indexedArg.split(',').filter(Boolean) : [],
  });
  console.log(
    `Bing 状态台账同步完成: 追踪=${result.summary.totalTrackedUrls}, 已收录=${result.summary.indexedVerified}, 待抓取=${result.summary.submittedPendingCrawl}, 未推送=${result.summary.notSubmitted}`
  );
  console.log('提醒: IndexNow 提交成功不代表已经收录；Sitemap 存在不代表已经获得排名；不得承诺排名和流量。');
}
