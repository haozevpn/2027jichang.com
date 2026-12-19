import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { OPEN_INDEX_NAV, SITE_CONFIG } from '../config/site';
import { allProviders } from '../lib/data';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const siteUrl = SITE_CONFIG.siteUrl;
  const posts = (await getCollection('articles'))
    .filter((p) => !p.data.noindex)
    .sort((a, b) => a.data.backlogId.localeCompare(b.data.backlogId));

  const staticPaths = [
    '/',
    ...OPEN_INDEX_NAV.map((n) => n.href),
    '/tools/finder/',
    '/tools/traffic/',
    '/tools/discount/',
    '/tools/unit-cost/',
    '/tools/annual-cost/',
    '/tools/transfer/',
    '/tools/latency/',
    '/articles/',
    '/about/',
    '/editorial-policy/',
    '/disclosure/',
    '/privacy/',
    '/contact/',
  ];

  const staticLastmodMap: Record<string, string> = {
    '/about/': SITE_CONFIG.verifiedDate,
    '/editorial-policy/': SITE_CONFIG.verifiedDate,
    '/disclosure/': SITE_CONFIG.verifiedDate,
    '/privacy/': SITE_CONFIG.verifiedDate,
    '/contact/': SITE_CONFIG.verifiedDate,
  };

  // 仅收录有效可索引品牌档案（排除待补全 unverified_pending，保留 active 及警示存档页）
  const providerEntries = allProviders
    .filter((p) => p.serviceStatus !== 'unverified_pending')
    .map((p) => ({
      loc: `${siteUrl}/providers/${p.slug}/`,
      lastmod: '2026-12-19',
    }));

  const articleEntries = posts.map((p) => ({
    loc: `${siteUrl}/articles/${p.id.replace(/\.mdx?$/, '')}/`,
    lastmod: p.data.updatedAt || p.data.verifiedDate || SITE_CONFIG.verifiedDate,
  }));

  const uniqueStatic = Array.from(new Set(staticPaths)).map((p) => {
    const normalized = p === '/' ? '/' : p.endsWith('/') ? p : `${p}/`;
    return {
      loc: `${siteUrl}${normalized}`,
      lastmod: staticLastmodMap[normalized] || '2026-12-19',
    };
  });

  const dedupedMap = new Map<string, { loc: string; lastmod: string }>();
  for (const entry of [...uniqueStatic, ...providerEntries, ...articleEntries]) {
    const existing = dedupedMap.get(entry.loc);
    if (!existing || entry.lastmod > existing.lastmod) {
      dedupedMap.set(entry.loc, entry);
    }
  }

  const allUrls = Array.from(dedupedMap.values());

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
