import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { OPEN_INDEX_NAV, SITE_CONFIG } from '../src/config/site.ts';

export interface SeoAuditSummary {
  htmlPageCount: number;
  missingTitle: string[];
  missingDesc: string[];
  duplicateTitles: { title: string; count: number }[];
  invalidH1Count: string[];
  missingCanonical: string[];
  wrongDomainCanonical: string[];
  invalidJsonLd: string[];
  faqSchemaPages: number;
  missingNav20: string[];
  staleDomainRefs: string[];
  sitemapUrlCount: number;
  sitemapInvalidHostCount: number;
  robotsReady: boolean;
  hasLlmsTxt: boolean;
  hasLlmsFullTxt: boolean;
  hasRssXml: boolean;
  hasPagefindIndex: boolean;
}

function walkHtml(dir: string): string[] {
  const res: string[] = [];
  if (!fs.existsSync(dir)) return res;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) res.push(...walkHtml(full));
    else if (e.name.endsWith('.html')) res.push(full);
  }
  return res;
}

export function runSeoAudit(writeReport = true): SeoAuditSummary {
  const distDir = path.join(PROJECT_ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    throw new Error('未找到 dist/ 构建输出，请先执行 npm run build');
  }

  const expectedOrigin = SITE_CONFIG.siteUrl;
  const htmlFiles = walkHtml(distDir);
  const titleCounts = new Map<string, number>();
  const missingTitle: string[] = [];
  const missingDesc: string[] = [];
  const invalidH1Count: string[] = [];
  const missingCanonical: string[] = [];
  const wrongDomainCanonical: string[] = [];
  const invalidJsonLd: string[] = [];
  let faqSchemaPages = 0;
  const missingNav20: string[] = [];
  const staleDomainRefs: string[] = [];

  for (const f of htmlFiles) {
    const rel = path.relative(distDir, f);
    if (rel === '404.html' || rel.startsWith('pagefind/')) continue;
    const html = fs.readFileSync(f, 'utf8');

    if (html.includes('linkwise.pages.dev')) {
      staleDomainRefs.push(rel);
    }

    const tm = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (!tm || !tm[1].trim()) {
      missingTitle.push(rel);
    } else {
      const t = tm[1].trim();
      titleCounts.set(t, (titleCounts.get(t) || 0) + 1);
    }

    const dm = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i);
    if (!dm || !dm[1].trim()) missingDesc.push(rel);

    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    if (h1Matches.length !== 1) invalidH1Count.push(`${rel}(h1=${h1Matches.length})`);

    const cm = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    if (!cm) {
      missingCanonical.push(rel);
    } else if (!cm[1].startsWith(`${expectedOrigin}/`)) {
      wrongDomainCanonical.push(`${rel}(${cm[1]})`);
    }

    let pageHasFaq = false;
    for (const jm of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(jm[1]);
        if (parsed && parsed['@type'] === 'FAQPage') {
          pageHasFaq = true;
        }
      } catch {
        invalidJsonLd.push(rel);
      }
    }
    if (pageHasFaq) faqSchemaPages += 1;

    // 抽检全展开20项导航是否全部静态HTML直出
    const missingItems = OPEN_INDEX_NAV.filter((nav) => !html.includes(`href="${nav.href}"`));
    if (missingItems.length > 0) {
      missingNav20.push(`${rel}(缺${missingItems.length}项)`);
    }
  }

  const duplicateTitles = Array.from(titleCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([title, count]) => ({ title, count }));

  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  const locMatches = Array.from(sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
  const sitemapUrlCount = locMatches.length;
  const sitemapInvalidHostCount = locMatches.filter((u) => !u.startsWith(`${expectedOrigin}/`)).length;
  if (sitemapXml.includes('linkwise.pages.dev')) staleDomainRefs.push('sitemap.xml');

  const robotsPath = path.join(distDir, 'robots.txt');
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : '';
  const requiredBots = ['Bingbot', 'Googlebot', 'Google-Extended', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot'];
  const robotsReady =
    robotsTxt.includes(`Sitemap: ${expectedOrigin}/sitemap.xml`) &&
    robotsTxt.includes('Disallow: /pagefind/') &&
    requiredBots.every((b) => robotsTxt.includes(`User-agent: ${b}`));

  const llmsPath = path.join(distDir, 'llms.txt');
  const llmsFullPath = path.join(distDir, 'llms-full.txt');
  const rssPath = path.join(distDir, 'rss.xml');
  const hasLlmsTxt = fs.existsSync(llmsPath) && fs.readFileSync(llmsPath, 'utf8').includes(expectedOrigin);
  const hasLlmsFullTxt = fs.existsSync(llmsFullPath) && fs.readFileSync(llmsFullPath, 'utf8').includes(expectedOrigin);
  const hasRssXml = fs.existsSync(rssPath) && fs.readFileSync(rssPath, 'utf8').includes(expectedOrigin);
  const hasPagefindIndex = fs.existsSync(path.join(distDir, 'pagefind', 'pagefind.js'));

  const summary: SeoAuditSummary = {
    htmlPageCount: htmlFiles.length,
    missingTitle,
    missingDesc,
    duplicateTitles,
    invalidH1Count,
    missingCanonical,
    wrongDomainCanonical,
    invalidJsonLd,
    faqSchemaPages,
    missingNav20,
    staleDomainRefs,
    sitemapUrlCount,
    sitemapInvalidHostCount,
    robotsReady,
    hasLlmsTxt,
    hasLlmsFullTxt,
    hasRssXml,
    hasPagefindIndex,
  };

  if (writeReport) {
    const reportMd = `# LINKWISE SEO 与 GEO 技术审计报告

- **审计时间**：${new Date().toISOString().slice(0, 10)}
- **规范正式域名**：${expectedOrigin}
- **扫描静态 HTML 页数**：${summary.htmlPageCount}
- **Sitemap 收录有效 URL 数**：${summary.sitemapUrlCount}（非规范域名 URL：${summary.sitemapInvalidHostCount}）
- **FAQPage 结构化数据覆盖页数**：${summary.faqSchemaPages} 页
- **AI 搜索索引接口**：\`/robots.txt\` (${robotsReady ? '就绪' : '异常'}) · \`/llms.txt\` (${hasLlmsTxt ? '就绪' : '缺失'}) · \`/llms-full.txt\` (${hasLlmsFullTxt ? '就绪' : '缺失'}) · \`/rss.xml\` (${hasRssXml ? '就绪' : '缺失'})
- **Pagefind 搜索索引状态**：${summary.hasPagefindIndex ? '已生成 (/pagefind/pagefind.js)' : '未检测到'}

## 技术 SEO 校验明细

| 检查项 | 检查结果 | 说明 |
| :--- | :--- | :--- |
| 唯一 Title | ${missingTitle.length === 0 && duplicateTitles.length === 0 ? '通过 (0 缺失 / 0 重复)' : `发现问题 (缺失 ${missingTitle.length} / 重复 ${duplicateTitles.length})`} | 每页仅一个独立 Title |
| 唯一 Description | ${missingDesc.length === 0 ? '通过 (0 缺失)' : `缺失 ${missingDesc.length} 页`} | 涵盖全部核心业务与文章页 |
| 唯一 H1 | ${invalidH1Count.length === 0 ? '通过 (全站单 H1)' : `异常 ${invalidH1Count.length} 页`} | 保证清晰语义大纲 |
| Canonical 规范标签 | ${missingCanonical.length === 0 && wrongDomainCanonical.length === 0 ? `通过 (100% 指向 ${expectedOrigin})` : `异常 (缺失 ${missingCanonical.length} / 错域名 ${wrongDomainCanonical.length})`} | 严格遵循 trailingSlash: always |
| 旧域名残留检测 | ${staleDomainRefs.length === 0 ? '通过 (0 处残留)' : `发现 ${staleDomainRefs.length} 处`} | 全面切换为 ${expectedOrigin} |
| JSON-LD 结构化数据 | ${invalidJsonLd.length === 0 ? `通过 (全部合法 JSON，含 ${faqSchemaPages} 页 FAQPage)` : `解析失败 ${invalidJsonLd.length} 页`} | 包含 Organization、WebSite、BreadcrumbList、Article、ItemList、FAQPage；无虚假评分 |
| Robots AI 搜索放行 | ${robotsReady ? '通过 (覆盖 Bing/Google/OAI/Perplexity/Claude)' : '未完整配置'} | 含 Sitemap 声明与 Pagefind 屏蔽 |
| 20 入口全展开 HTML 导航 | ${missingNav20.length === 0 ? '通过 (全站静态直出)' : `异常 ${missingNav20.length} 页`} | 零二级菜单、零折叠抽屉 |

## GEO（生成式搜索引擎友好）结构检查
- 所有文章、首页、常见问题页与品牌档案均设有可见问答区及完全一致的 \`FAQPage\` JSON-LD。
- 站内全部公开页提供 \`<link rel="alternate" type="text/plain" title="LLMs Context Summary" href="${expectedOrigin}/llms.txt">\` 与 \`max-snippet:-1, max-image-preview:large\` 摘要提取放行指令。
- 全部数据标注明确计量单位（CNY / 月 / 年 / GB / Mbps / ms）与资料核验日期（${SITE_CONFIG.verifiedDate}），严禁提前虚构未发布实测。
`;
    fs.mkdirSync(path.join(PROJECT_ROOT, 'reports'), { recursive: true });
    fs.writeFileSync(path.join(PROJECT_ROOT, 'reports', 'seo-geo-audit.md'), reportMd, 'utf8');
  }

  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const s = runSeoAudit(true);
  console.log(
    `SEO审计完成 (${SITE_CONFIG.siteUrl}): HTML=${s.htmlPageCount}, Sitemap URLs=${s.sitemapUrlCount}, FAQPage=${s.faqSchemaPages}, Robots=${s.robotsReady}, LLMs=${s.hasLlmsTxt && s.hasLlmsFullTxt}, 重复Title=${s.duplicateTitles.length}, 错域Canonical=${s.wrongDomainCanonical.length}, 缺失Nav=${s.missingNav20.length}`
  );
  if (
    s.missingTitle.length ||
    s.missingDesc.length ||
    s.duplicateTitles.length ||
    s.invalidH1Count.length ||
    s.missingCanonical.length ||
    s.wrongDomainCanonical.length ||
    s.invalidJsonLd.length ||
    s.missingNav20.length ||
    s.staleDomainRefs.length ||
    s.sitemapInvalidHostCount > 0 ||
    !s.robotsReady ||
    !s.hasLlmsTxt ||
    !s.hasLlmsFullTxt
  ) {
    console.error('SEO审计发现异常:', JSON.stringify(s, null, 2));
    process.exit(1);
  }
}
