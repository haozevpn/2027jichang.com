import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

const AI_AND_SEARCH_BOTS = [
  'Bingbot',
  'msnbot',
  'Googlebot',
  'Google-Extended',
  'GoogleOther',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'Applebot',
  'Applebot-Extended',
  'Amazonbot',
  'DuckAssistBot',
];

export const GET: APIRoute = () => {
  const siteUrl = SITE_CONFIG.siteUrl;
  const botBlocks = AI_AND_SEARCH_BOTS.map(
    (ua) => `User-agent: ${ua}
Allow: /
Disallow: /pagefind/
Disallow: /cdn-cgi/`
  ).join('\n\n');

  const txt = `# LINKWISE (连线指南) Robots Exclusion Protocol
# Canonical Host: ${siteUrl}
# Verified Date: ${SITE_CONFIG.verifiedDate}
# Machine-readable context for AI Search / GEO:
# LLMs-Txt: ${siteUrl}/llms.txt
# LLMs-Full-Txt: ${siteUrl}/llms-full.txt
# RSS-Feed: ${siteUrl}/rss.xml

User-agent: *
Allow: /
Disallow: /pagefind/
Disallow: /cdn-cgi/

${botBlocks}

Sitemap: ${siteUrl}/sitemap.xml
`;

  return new Response(txt, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
