import { SITE_CONFIG } from '../config/site';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildCanonicalUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const isFileExt = /\.[a-z0-9]+$/i.test(normalized);
  const withTrailing =
    normalized === '/' || isFileExt || normalized.endsWith('/')
      ? normalized
      : `${normalized}/`;
  return `${SITE_CONFIG.siteUrl}${withTrailing}`;
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    name: `${SITE_CONFIG.brandEn} ${SITE_CONFIG.brandCn}`,
    alternateName: [SITE_CONFIG.brandEn, SITE_CONFIG.brandCn, '2027jichang.com'],
    url: `${SITE_CONFIG.siteUrl}/`,
    logo: `${SITE_CONFIG.siteUrl}/favicon.svg`,
    description: SITE_CONFIG.taglineCn,
    email: SITE_CONFIG.contactEmail,
    publishingPrinciples: `${SITE_CONFIG.siteUrl}/editorial-policy/`,
    knowsAbout: [
      '机场推荐',
      '机场套餐价格对比',
      'IEPL 与 IPLC 专线架构',
      'Clash Verge Rev 与 Mihomo 客户端',
      'Shadowrocket 小火箭使用教程',
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.siteUrl}/#website`,
    name: `${SITE_CONFIG.brandEn} ${SITE_CONFIG.brandCn}`,
    alternateName: [SITE_CONFIG.brandEn, SITE_CONFIG.brandCn, '2027jichang.com'],
    url: `${SITE_CONFIG.siteUrl}/`,
    publisher: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
    inLanguage: 'zh-CN',
  };
}

export function buildFaqPageSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildItemListSchema(name: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildArticleSchema(params: {
  title: string;
  description: string;
  path: string;
  publishedAt: string;
  updatedAt: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    datePublished: params.publishedAt,
    dateModified: params.updatedAt,
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.defaultAuthor,
    },
    publisher: {
      '@type': 'Organization',
      name: `${SITE_CONFIG.brandEn} ${SITE_CONFIG.brandCn}`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.siteUrl}/favicon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildCanonicalUrl(params.path),
    },
    inLanguage: 'zh-CN',
  };
}
