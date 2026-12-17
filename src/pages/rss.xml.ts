import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../config/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('articles'))
    .filter((p) => !p.data.noindex)
    .sort((a, b) => a.data.backlogId.localeCompare(b.data.backlogId))
    .slice(0, 30);

  const itemsXml = posts
    .map((p) => {
      const url = `${SITE_CONFIG.siteUrl}/articles/${p.id.replace(/\.mdx?$/, '')}/`;
      const esc = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(`${p.data.publishedAt}T09:00:00+08:00`).toUTCString()}</pubDate>
      <description>${esc(p.data.description)}</description>
    </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE_CONFIG.brandEn} ${SITE_CONFIG.brandCn}</title>
    <link>${SITE_CONFIG.siteUrl}/</link>
    <description>${SITE_CONFIG.homeSeo.description}</description>
    <language>zh-CN</language>
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
