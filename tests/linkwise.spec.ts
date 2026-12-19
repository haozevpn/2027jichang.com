import { test, expect } from '@playwright/test';

const NAV_20_LABELS = [
  '机场推荐',
  '机场排行榜',
  '稳定机场',
  '便宜机场',
  '专线机场',
  '按量机场',
  '不限时机场',
  '大流量机场',
  '机场大全',
  '机场优惠',
  '套餐对比',
  'Clash教程',
  '小火箭教程',
  '客户端下载',
  '线路技术',
  '常见问题',
  'AI工具',
  '海外网站',
  '账号教程',
  '网络工具',
];

const PARTNER_TOP_8 = ['极连云', '光年梯', '快狸', '大佬云', '速界', '瞬云', '环球梯', '神行加速'];

test.describe('LINKWISE V2.2 全站端到端验收测试', () => {
  test('桌面端首页：20入口全展开平级导航直接可见、合作展示顺序固定、无控制台错误', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/LINKWISE连线指南/);

    // 单一 H1
    await expect(page.locator('h1')).toHaveCount(1);

    // 验证全部 20 个导航入口直接可见、无折叠菜单
    const nav = page.locator('nav[aria-label="全站20项平级索引导航"]');
    await expect(nav).toBeVisible();
    for (const label of NAV_20_LABELS) {
      const link = nav.locator('a', { hasText: label });
      await expect(link).toBeVisible();
    }

    // 首页第二屏需求选择器保持紧凑，不铺开占屏匹配列表，确保第三屏八大合作直接上浮显示
    await expect(page.locator('#quick-selector >> text=迷你版')).toHaveCount(0);

    // 验证八大合作品牌固定顺序
    const partnerRibbon = page.locator('#featured-partners');
    const partnerHeadings = await partnerRibbon.locator('article a.text-base').allInnerTexts();
    expect(partnerHeadings).toEqual(PARTNER_TOP_8);

    // 测试主题切换按钮
    await page.locator('[data-theme-btn="dark"]').click();
    const metaContent = await page.locator('meta[name="color-scheme"]').getAttribute('content');
    expect(metaContent).toBe('dark');
    await page.locator('[data-theme-btn="system"]').click();

    // 测试 Ctrl/Cmd + K 搜索弹窗打开与查询
    await page.keyboard.press('Control+k');
    const dialog = page.locator('dialog.lw-dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox').fill('极连云');
    await expect(dialog.locator('a', { hasText: '极连云' }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();

    expect(errors).toEqual([]);
  });

  test('移动端 320px 窄屏检查：20项导航完整换行无横向溢出、文章目录正文前直接可见', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/');

    const nav = page.locator('nav[aria-label="全站20项平级索引导航"]');
    for (const label of NAV_20_LABELS) {
      await expect(nav.locator('a', { hasText: label })).toBeVisible();
    }

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow).toBe(false);

    // 检查文章详情页移动端可见目录
    await page.goto('/articles/clash-verge-rev-official-download-and-guide/');
    await expect(page.locator('nav[aria-label="文章章节目录（移动端可见）"]')).toBeVisible();
  });

  test('智能选购器与硬性约束逻辑：¥5以内如实显示无常规月付且合作不绕过筛选', async ({ page }) => {
    await page.goto('/tools/finder/');
    await expect(page.locator('h1')).toContainText('机场智能选购器');
    await expect(page.locator('[data-lw-finder-hydrated="1"]')).toBeVisible();

    // 选择纯月付 + 预算 <= 5 元
    await page.getByLabel('付费周期').selectOption('monthly');
    await page.getByLabel(/预算上限/).selectOption('5');
    await expect(page.locator('text=当前硬性筛选条件下暂无已核验在售套餐')).toBeVisible();

    // 放宽到 <= 20 元应正常匹配到结果
    await page.getByLabel(/预算上限/).selectOption('20');
    await expect(page.locator('text=极连云').first()).toBeVisible();
  });

  test('八大在线工具、品牌详情页及奈云风险隔离页均真实可交互且无错误外链', async ({ page }) => {
    const toolUrls = [
      '/tools/finder/',
      '/tools/compare/',
      '/tools/traffic/',
      '/tools/discount/',
      '/tools/unit-cost/',
      '/tools/annual-cost/',
      '/tools/transfer/',
      '/tools/latency/',
    ];
    for (const url of toolUrls) {
      const resp = await page.goto(url);
      expect(resp?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
    }

    // 检查网络延迟工具本机 HTTP 探测按钮
    await page.goto('/tools/latency/');
    await page.getByRole('button', { name: '记录一次本机 HTTP RTT' }).click();
    await expect(page.locator('text=Browser Fetch RTT')).toBeVisible();

    // 检查奈云风险隔离页面（严禁存在外链推广按钮）
    await page.goto('/providers/naiyun/');
    await expect(page.getByRole('heading', { name: /已确认跑路失联/ })).toBeVisible();
    await expect(page.locator('text=已锁定外链')).toBeVisible();

    // 检查 极连云 品牌档案页与周期切换
    await page.goto('/providers/jilianyun/');
    await expect(page.locator('h1')).toContainText('极连云');
    await page.getByRole('tab', { name: '一次性不限时' }).click();
    await expect(page.locator('td', { hasText: '¥399.00' })).toBeVisible();
  });

  test('SEO静态端点、2027jichang.com规范与AI搜索(GEO)验证', async ({ page, request }) => {
    const sitemapResp = await request.get('/sitemap.xml');
    expect(sitemapResp.status()).toBe(200);
    const sitemapTxt = await sitemapResp.text();
    expect(sitemapTxt).toContain('<urlset');
    expect(sitemapTxt).toContain('https://2027jichang.com/providers/jilianyun/');
    expect(sitemapTxt).not.toContain('linkwise.pages.dev');

    const robotsResp = await request.get('/robots.txt');
    expect(robotsResp.status()).toBe(200);
    const robotsTxt = await robotsResp.text();
    expect(robotsTxt).toContain('Sitemap: https://2027jichang.com/sitemap.xml');
    for (const bot of ['Bingbot', 'Googlebot', 'Google-Extended', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot']) {
      expect(robotsTxt).toContain(`User-agent: ${bot}`);
    }

    const llmsResp = await request.get('/llms.txt');
    expect(llmsResp.status()).toBe(200);
    const llmsTxt = await llmsResp.text();
    expect(llmsTxt).toContain('https://2027jichang.com');
    expect(llmsTxt).toContain('llms-full.txt');

    const llmsFullResp = await request.get('/llms-full.txt');
    expect(llmsFullResp.status()).toBe(200);
    const llmsFullTxt = await llmsFullResp.text();
    expect(llmsFullTxt).toContain('https://2027jichang.com/providers/jilianyun/');
    expect(llmsFullTxt).toContain('奈云');

    const pfResp = await request.get('/pagefind/pagefind.js');
    expect(pfResp.status()).toBe(200);

    // 验证首页及品牌档案 Canonical 与 FAQPage JSON-LD 输出
    await page.goto('/providers/jilianyun/');
    const canonicalHref = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonicalHref).toBe('https://2027jichang.com/providers/jilianyun/');
    const llmsAltHref = await page.locator('link[rel="alternate"][title="LLMs Context Summary"]').getAttribute('href');
    expect(llmsAltHref).toBe('https://2027jichang.com/llms.txt');
    const jsonLdTexts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
    expect(jsonLdTexts.some((t) => t.includes('"@type":"FAQPage"'))).toBe(true);
  });

  test('Bing SERP标题优化、AEO/GEO Schema与防降权技术盾验证', async ({ page, request }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/机场推荐/);
    await expect(page).toHaveTitle(/梯子/);
    await expect(page).toHaveTitle(/LINKWISE连线指南/);
    await expect(page.locator('.lw-answer-first').first()).toBeVisible();
    await expect(page.locator('.lw-faq-a').first()).toBeVisible();
    const llmsFullHref = await page.locator('link[rel="alternate"][href$="/llms-full.txt"]').getAttribute('href');
    expect(llmsFullHref).toBe('https://2027jichang.com/llms-full.txt');

    const homeSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(homeSchemas).toContain('"@type":"SearchAction"');
    expect(homeSchemas).toContain('"@type":"WebPage"');
    expect(homeSchemas).toContain('"@type":"SpeakableSpecification"');
    expect(homeSchemas).toContain('"@type":"Dataset"');
    expect(homeSchemas).toContain('"@type":"FAQPage"');

    await page.goto('/recommend/');
    await expect(page).toHaveTitle(/梯子哪个好/);
    await expect(page).toHaveTitle(/梯子推荐/);
    await expect(page.locator('.lw-answer-first').first()).toBeVisible();
    const recSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(recSchemas).toContain('"@type":"FAQPage"');

    await page.goto('/ranking/');
    await expect(page).toHaveTitle(/机场排行榜/);
    await expect(page.locator('.lw-answer-first').first()).toBeVisible();
    const rankSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(rankSchemas).toContain('"@type":"Dataset"');
    expect(rankSchemas).toContain('"@type":"FAQPage"');

    await page.goto('/compare/');
    const compareSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(compareSchemas).toContain('"@type":"WebApplication"');

    await page.goto('/clients/clash/');
    const clashSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(clashSchemas).toContain('"@type":"HowTo"');
    expect(clashSchemas).toContain('"@type":"FAQPage"');

    await page.goto('/tools/compare/');
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe('https://2027jichang.com/compare/');
    expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex');

    await page.goto('/');
    expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toBe(
      'https://2027jichang.com/images/og-cover.png'
    );
    expect(await page.locator('meta[property="og:image:width"]').getAttribute('content')).toBe('1200');
    expect(await page.locator('meta[name="twitter:image"]').getAttribute('content')).toBe(
      'https://2027jichang.com/images/og-cover.png'
    );

    const searchRes = await request.get('/search-items.json');
    expect(searchRes.status()).toBe(200);
    const searchData = await searchRes.json();
    expect(Array.isArray(searchData) && searchData.length > 50).toBe(true);

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('https://2027jichang.com/compare/');
    expect(sitemapText).not.toContain('https://2027jichang.com/tools/compare/');
    expect(sitemapText).toContain('<lastmod>2026-12-19</lastmod>');
    expect(sitemapText).toContain('<lastmod>2026-12-17</lastmod>');

    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsText = await llmsRes.text();
    expect(llmsText).toContain('梯子推荐');
    expect(llmsText).toContain('https://2027jichang.com/compare/');

    const llmsFullRes = await request.get('/llms-full.txt');
    expect(llmsFullRes.status()).toBe(200);
    const llmsFullText = await llmsFullRes.text();
    expect(llmsFullText).toContain('梯子推荐');
    expect(llmsFullText).toContain('https://2027jichang.com/compare/');
    expect(llmsFullText).not.toContain('https://2027jichang.com/tools/compare/');

    await page.goto('/offers/');
    const offersSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(offersSchemas).toContain('"@type":"ItemList"');
    expect(offersSchemas).toContain('"@type":"FAQPage"');

    await page.goto('/providers/guangsuyun/');
    await expect(page.locator('.lw-answer-first').first()).toBeVisible();
    await expect(page.locator('.lw-faq-a').first()).toBeVisible();
    const nonPartnerSchemas = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join('\n');
    expect(nonPartnerSchemas).toContain('"@type":"BreadcrumbList"');
    expect(nonPartnerSchemas).toContain('"@type":"WebPage"');
    expect(nonPartnerSchemas).not.toContain('"@type":"FAQPage"');

    await page.goto('/articles/?q=梯子');
    await expect(page.locator('#lw-article-filter')).toHaveValue('梯子');
  });
});
