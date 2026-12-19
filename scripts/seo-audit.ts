import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { OPEN_INDEX_NAV, SITE_CONFIG } from '../src/config/site.ts';

export interface SeoAuditSummary {
  htmlPageCount: number;
  missingTitle: string[];
  missingDesc: string[];
  duplicateTitles: { title: string; count: number }[];
  duplicateDescriptions: { description: string; count: number }[];
  truncatedDescriptions: string[];
  noindexInSitemap: string[];
  internalDuplicateArticles: { a: string; b: string; dice: number }[];
  invalidH1Count: string[];
  missingCanonical: string[];
  wrongDomainCanonical: string[];
  missingOpenGraph: string[];
  missingSemanticMain: string[];
  headingHierarchySkips: string[];
  missingAnswerFirstPages: string[];
  missingItemListPages: string[];
  faqParityMismatches: { route: string; question: string }[];
  duplicateFaqQuestions: { question: string; count: number }[];
  imageAttrIssues: string[];
  oversizedRasterImages: string[];
  sitemapInvalidLastmod: string[];
  differentiatedLastmodCount: number;
  rankingPromiseViolations: string[];
  keywordStuffingPages: string[];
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

  const distRoot = path.join(PROJECT_ROOT, 'dist');
  const distHtmlPaths: string[] = [];
  const collectDistHtml = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) collectDistHtml(full);
      else if (entry.name.endsWith('.html')) distHtmlPaths.push(full);
    }
  };
  collectDistHtml(distRoot);

  const descMap = new Map<string, number>();
  const truncatedDescriptions: string[] = [];
  const noindexUrls = new Set<string>();

  for (const htmlFile of distHtmlPaths) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    if (/http-equiv=["']refresh["']/i.test(html)) continue;
    const rel = path.relative(distRoot, htmlFile).replace(/\\/g, '/');
    const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;
    const robotsMatch = html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i);
    const isNoindex = Boolean(robotsMatch && /noindex/i.test(robotsMatch[1]));
    if (isNoindex) {
      noindexUrls.add(`${SITE_CONFIG.siteUrl}${route}`);
      continue;
    }
    if (route === '/404.html') continue;
    const descMatch = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
    const desc = (descMatch?.[1] || '').trim();
    if (desc) {
      descMap.set(desc, (descMap.get(desc) || 0) + 1);
      if (desc.endsWith('...') || desc.endsWith('…') || desc.endsWith('&hellip;')) {
        truncatedDescriptions.push(route);
      }
    }
  }

  const duplicateDescriptions = [...descMap.entries()]
    .filter(([, count]) => count > 1)
    .map(([description, count]) => ({ description, count }));

  const sitemapFile = path.join(distRoot, 'sitemap.xml');
  const noindexInSitemap: string[] = [];
  if (fs.existsSync(sitemapFile)) {
    const sitemapText = fs.readFileSync(sitemapFile, 'utf8');
    for (const m of sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)) {
      if (noindexUrls.has(m[1])) noindexInSitemap.push(m[1]);
    }
  }

  const articlesDir = path.join(PROJECT_ROOT, 'src', 'content', 'articles');
  const internalDuplicateArticles: { a: string; b: string; dice: number }[] = [];
  if (fs.existsSync(articlesDir)) {
    const mdxFiles = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.mdx')).sort();
    const toBigrams = (raw: string) => {
      const cleaned = raw
        .replace(/^---[\s\S]*?---/, '')
        .replace(/[#>*`|_\-\[\]()0-9a-zA-Z.:/]/g, ' ')
        .replace(/\s+/g, '');
      const set = new Set<string>();
      for (let i = 0; i < cleaned.length - 1; i++) set.add(cleaned.slice(i, i + 2));
      return set;
    };
    const articleBigrams = mdxFiles.map((f) => ({
      file: f,
      bg: toBigrams(fs.readFileSync(path.join(articlesDir, f), 'utf8')),
    }));
    for (let i = 0; i < articleBigrams.length; i++) {
      for (let j = i + 1; j < articleBigrams.length; j++) {
        let inter = 0;
        for (const b of articleBigrams[i].bg) {
          if (articleBigrams[j].bg.has(b)) inter++;
        }
        const denom = articleBigrams[i].bg.size + articleBigrams[j].bg.size;
        const dice = denom > 0 ? (2 * inter) / denom : 0;
        if (dice >= 0.65) {
          internalDuplicateArticles.push({
            a: articleBigrams[i].file,
            b: articleBigrams[j].file,
            dice: Number(dice.toFixed(3)),
          });
        }
      }
    }
  }

  const decodeEntities = (s: string) =>
    s
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");

  const missingOpenGraph: string[] = [];
  const missingSemanticMain: string[] = [];
  const headingHierarchySkips: string[] = [];
  const missingAnswerFirstPages: string[] = [];
  const missingItemListPages: string[] = [];
  const faqParityMismatches: { route: string; question: string }[] = [];
  const faqQuestionCounts = new Map<string, number>();
  const imageAttrIssues: string[] = [];
  const rankingPromiseViolations: string[] = [];
  const keywordStuffingPages: string[] = [];

  const UTILITY_NO_ANSWER_FIRST = new Set([
    '/about/',
    '/editorial-policy/',
    '/disclosure/',
    '/privacy/',
    '/contact/',
  ]);
  const REQUIRED_ITEMLIST_ROUTES = new Set([
    '/',
    '/recommend/',
    '/ranking/',
    '/providers/',
    '/offers/',
    '/clients/downloads/',
    '/clients/clash/',
    '/clients/shadowrocket/',
    '/compare/',
    '/tools/',
    '/articles/',
    '/academy/routes/',
    '/digital/ai/',
    '/digital/websites/',
    '/digital/accounts/',
    '/help/',
    '/guides/reliability/',
    '/guides/budget/',
    '/guides/dedicated/',
    '/guides/pay-as-you-go/',
    '/guides/no-expiry/',
    '/guides/high-traffic/',
  ]);

  for (const htmlFile of distHtmlPaths) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    if (/http-equiv=["']refresh["']/i.test(html)) continue;
    const rel = path.relative(distRoot, htmlFile).replace(/\\/g, '/');
    const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;
    if (route === '/404.html') continue;
    const robotsMatch =
      html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']robots["']/i);
    const isNoindex = Boolean(robotsMatch && /noindex/i.test(robotsMatch[1]));
    if (isNoindex) continue;

    // Open Graph & Twitter raster image check
    const hasOgRequired =
      /property=["']og:type["']/i.test(html) &&
      /property=["']og:title["']/i.test(html) &&
      /property=["']og:description["']/i.test(html) &&
      /property=["']og:url["']/i.test(html) &&
      /property=["']og:image["'][^>]*content=["'][^"']*og-cover\.png["']/i.test(html) &&
      /name=["']twitter:image["'][^>]*content=["'][^"']*og-cover\.png["']/i.test(html);
    if (!hasOgRequired) missingOpenGraph.push(route);

    // Semantic <main> & logical H1-H6 heading order
    if (!/<main[\s>]/i.test(html)) missingSemanticMain.push(route);
    const mainHtml = html.split(/<main[^>]*>/i)[1]?.split(/<\/main>/i)[0] || html;
    const headingLevels = [...mainHtml.matchAll(/<h([1-6])[^>]*>/gi)].map((m) => Number(m[1]));
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        headingHierarchySkips.push(`${route} (H${headingLevels[i - 1]}->H${headingLevels[i]})`);
        break;
      }
    }

    // Answer-First check on all core editorial/content pages
    const isCalculatorTool = route.startsWith('/tools/') && route !== '/tools/';
    if (!isCalculatorTool && !UTILITY_NO_ANSWER_FIRST.has(route) && !/class=["'][^"']*lw-answer-first/i.test(mainHtml)) {
      missingAnswerFirstPages.push(route);
    }

    // JSON-LD ItemList & FAQPage visible parity + uniqueness checks
    const visibleNorm = decodeEntities(
      mainHtml
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/\s+/g, '')
      .toLowerCase();

    const jsonTypes = new Set<string>();
    for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(m[1]);
        if (parsed && parsed['@type']) jsonTypes.add(String(parsed['@type']));
        if (parsed && parsed['@type'] === 'FAQPage' && Array.isArray(parsed.mainEntity)) {
          for (const item of parsed.mainEntity) {
            const q = String(item?.name || '').trim();
            const a = String(item?.acceptedAnswer?.text || '').trim();
            if (!q) continue;
            faqQuestionCounts.set(q, (faqQuestionCounts.get(q) || 0) + 1);
            const qNorm = q.replace(/\s+/g, '').toLowerCase();
            const aNorm = a.replace(/\s+/g, '').toLowerCase();
            if (!visibleNorm.includes(qNorm) || (aNorm.length > 0 && !visibleNorm.includes(aNorm.slice(0, Math.min(24, aNorm.length))))) {
              faqParityMismatches.push({ route, question: q });
            }
          }
        }
      } catch {
        // invalidJsonLd already recorded
      }
    }

    if (REQUIRED_ITEMLIST_ROUTES.has(route) && !jsonTypes.has('ItemList')) {
      missingItemListPages.push(route);
    }

    // <img> alt, width, height attributes
    for (const im of mainHtml.matchAll(/<img\s+([^>]+)>/gi)) {
      const attrs = im[1];
      if (!/alt=["'][^"']+["']/i.test(attrs) || !/width=/i.test(attrs) || !/height=/i.test(attrs)) {
        imageAttrIssues.push(`${route}: ${attrs.slice(0, 80)}`);
      }
    }

    // Anti-promise & keyword density check
    if (/(?:保证|承诺|包上)[^。！？\n]{0,20}(?:排名|首页|前三|流量)|(?:100%|百分百)[^。！？\n]{0,20}(?:收录|排名前三)/.test(mainHtml)) {
      rankingPromiseViolations.push(route);
    }
    const visibleChars = visibleNorm.length;
    if (visibleChars >= 400) {
      const jichangCount = (visibleNorm.match(/机场/g) || []).length;
      const tiziCount = (visibleNorm.match(/梯子/g) || []).length;
      if ((jichangCount * 2) / visibleChars > 0.085 || (tiziCount * 2) / visibleChars > 0.07) {
        keywordStuffingPages.push(`${route} (机场=${jichangCount}, 梯子=${tiziCount}, len=${visibleChars})`);
      }
    }
  }

  const duplicateFaqQuestions = [...faqQuestionCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([question, count]) => ({ question, count }));

  const oversizedRasterImages: string[] = [];
  const logosDir = path.join(PROJECT_ROOT, 'public', 'images', 'logos');
  if (fs.existsSync(logosDir)) {
    for (const fn of fs.readdirSync(logosDir)) {
      if (/\.(png|jpe?g|webp)$/i.test(fn)) {
        const size = fs.statSync(path.join(logosDir, fn)).size;
        if (size > 20 * 1024) oversizedRasterImages.push(`logos/${fn} (${size}B)`);
      }
    }
  }
  const ogPng = path.join(PROJECT_ROOT, 'public', 'images', 'og-cover.png');
  if (!fs.existsSync(ogPng)) {
    oversizedRasterImages.push('public/images/og-cover.png (MISSING)');
  } else if (fs.statSync(ogPng).size > 150 * 1024) {
    oversizedRasterImages.push(`og-cover.png (${fs.statSync(ogPng).size}B)`);
  }

  const sitemapInvalidLastmod: string[] = [];
  const lastmodSet = new Set<string>();
  if (fs.existsSync(sitemapFile)) {
    const sitemapText = fs.readFileSync(sitemapFile, 'utf8');
    for (const block of sitemapText.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = block[1].match(/<loc>(.*?)<\/loc>/)?.[1] || '';
      const lm = block[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1] || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lm)) {
        sitemapInvalidLastmod.push(loc || '(unknown)');
      } else {
        lastmodSet.add(lm);
      }
    }
  }

  const summary: SeoAuditSummary = {
    htmlPageCount: htmlFiles.length,
    missingTitle,
    missingDesc,
    duplicateTitles,
    duplicateDescriptions,
    truncatedDescriptions,
    noindexInSitemap,
    internalDuplicateArticles,
    invalidH1Count,
    missingCanonical,
    wrongDomainCanonical,
    missingOpenGraph,
    missingSemanticMain,
    headingHierarchySkips,
    missingAnswerFirstPages,
    missingItemListPages,
    faqParityMismatches,
    duplicateFaqQuestions,
    imageAttrIssues,
    oversizedRasterImages,
    sitemapInvalidLastmod,
    differentiatedLastmodCount: lastmodSet.size,
    rankingPromiseViolations,
    keywordStuffingPages,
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
    const reportMd = `# LINKWISE SEO、GEO 与 Bing 专项技术审计报告

- **审计时间**：${new Date().toISOString().slice(0, 10)}
- **规范正式域名**：${expectedOrigin}
- **扫描静态 HTML 页数**：${summary.htmlPageCount}
- **Sitemap 收录有效 URL 数**：${summary.sitemapUrlCount}（非规范域名 URL：${summary.sitemapInvalidHostCount}，差异化 lastmod 日期数：${summary.differentiatedLastmodCount}）
- **FAQPage 结构化数据覆盖页数**：${summary.faqSchemaPages} 页（跨页重复 FAQ 问题：${summary.duplicateFaqQuestions.length} 处）
- **AI 搜索与索引接口**：\`/robots.txt\` (${robotsReady ? '就绪' : '异常'}) · \`/llms.txt\` (${hasLlmsTxt ? '就绪' : '缺失'}) · \`/llms-full.txt\` (${hasLlmsFullTxt ? '就绪' : '缺失'}) · \`/rss.xml\` (${hasRssXml ? '就绪' : '缺失'})
- **Pagefind 搜索索引状态**：${summary.hasPagefindIndex ? '已生成 (/pagefind/pagefind.js)' : '未检测到'}

## Bing Webmaster Guidelines 技术 SEO 校验明细

| 检查项 | 检查结果 | 说明 |
| :--- | :--- | :--- |
| 每页唯一 Title | ${missingTitle.length === 0 && duplicateTitles.length === 0 ? '通过 (0 缺失 / 0 重复)' : `发现问题 (缺失 ${missingTitle.length} / 重复 ${duplicateTitles.length})`} | 每页仅一个独立 Title |
| 每页唯一 Description | ${missingDesc.length === 0 && duplicateDescriptions.length === 0 && truncatedDescriptions.length === 0 ? '通过 (0 缺失 / 0 重复 / 0 截断)' : `异常 (缺失 ${missingDesc.length} / 重复 ${duplicateDescriptions.length} / 截断 ${truncatedDescriptions.length})`} | 禁止截断与跨页复制 |
| 每页唯一 H1 与逻辑层级 | ${invalidH1Count.length === 0 && headingHierarchySkips.length === 0 && missingSemanticMain.length === 0 ? '通过 (全站单 H1 + <main> + 无跳级)' : `异常 (H1 ${invalidH1Count.length} / 跳级 ${headingHierarchySkips.length})`} | 符合 H1–H6 语义化 HTML 大纲 |
| Canonical 与 Sitemap 卫生 | ${missingCanonical.length === 0 && wrongDomainCanonical.length === 0 && noindexInSitemap.length === 0 && sitemapInvalidLastmod.length === 0 ? `通过 (100% 指向 ${expectedOrigin}，0 noindex 混入，差异化 lastmod)` : `异常`} | 严格遵循 trailingSlash: always 与真实 lastmod |
| Open Graph 完整度 | ${missingOpenGraph.length === 0 ? '通过 (全站压缩 PNG og-cover.png + Twitter Card)' : `缺失 ${missingOpenGraph.length} 页`} | 1200×630 PNG (<150KB) |
| 图片压缩与 Alt/尺寸属性 | ${imageAttrIssues.length === 0 && oversizedRasterImages.length === 0 ? '通过 (全站带 alt/width/height，图标 <=20KB)' : `异常 (属性 ${imageAttrIssues.length} / 体积 ${oversizedRasterImages.length})`} | 防止 CLS 偏移与大图拖慢 LCP |
| 结构化数据与内容一致性 | ${invalidJsonLd.length === 0 && faqParityMismatches.length === 0 && missingItemListPages.length === 0 ? `通过 (含 ${faqSchemaPages} 页有效 FAQPage 与全部 ItemList)` : `异常`} | Organization、WebSite(SearchAction)、Breadcrumb、Article、ItemList、FAQPage |
| Answer-First 直答覆盖 | ${missingAnswerFirstPages.length === 0 ? '通过 (全部内容页首屏直答可见)' : `缺失 ${missingAnswerFirstPages.length} 页`} | 面向 Bing / AI 检索首屏提取 |
| 防堆砌与原创度门槛 | ${internalDuplicateArticles.length === 0 && keywordStuffingPages.length === 0 && rankingPromiseViolations.length === 0 ? '通过 (文章相似>=0.65=0，无堆砌，无排名承诺)' : `异常`} | 杜绝批量低差页面与承诺排名违禁表述 |
| 20 入口全展开导航 & 旧域清零 | ${missingNav20.length === 0 && staleDomainRefs.length === 0 ? '通过' : `异常`} | 全站静态直出，零旧域名残留 |

> 声明：IndexNow 提交成功不代表已经收录；Sitemap 存在不代表已经获得排名；技术审计仅核验合规就绪状态，不承诺排名与流量。
`;
    fs.mkdirSync(path.join(PROJECT_ROOT, 'reports'), { recursive: true });
    fs.writeFileSync(path.join(PROJECT_ROOT, 'reports', 'seo-geo-audit.md'), reportMd, 'utf8');
  }

  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const s = runSeoAudit(true);
  console.log(
    `SEO审计完成 (${SITE_CONFIG.siteUrl}): HTML=${s.htmlPageCount}, Sitemap=${s.sitemapUrlCount} (lastmod=${s.differentiatedLastmodCount}日), FAQPage=${s.faqSchemaPages} (重复=${s.duplicateFaqQuestions.length}/失配=${s.faqParityMismatches.length}), AnswerFirst缺=${s.missingAnswerFirstPages.length}, ItemList缺=${s.missingItemListPages.length}, H跳级=${s.headingHierarchySkips.length}, OG缺=${s.missingOpenGraph.length}, Img异常=${s.imageAttrIssues.length + s.oversizedRasterImages.length}, 文章相似>=0.65=${s.internalDuplicateArticles.length}, 重复Desc=${s.duplicateDescriptions.length}`
  );
  if (
    s.missingTitle.length ||
    s.missingDesc.length ||
    s.duplicateTitles.length ||
    s.duplicateDescriptions.length ||
    s.truncatedDescriptions.length ||
    s.noindexInSitemap.length ||
    s.sitemapInvalidLastmod.length ||
    s.internalDuplicateArticles.length ||
    s.invalidH1Count.length ||
    s.missingCanonical.length ||
    s.wrongDomainCanonical.length ||
    s.missingOpenGraph.length ||
    s.missingSemanticMain.length ||
    s.headingHierarchySkips.length ||
    s.missingAnswerFirstPages.length ||
    s.missingItemListPages.length ||
    s.faqParityMismatches.length ||
    s.duplicateFaqQuestions.length ||
    s.imageAttrIssues.length ||
    s.oversizedRasterImages.length ||
    s.rankingPromiseViolations.length ||
    s.keywordStuffingPages.length ||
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
