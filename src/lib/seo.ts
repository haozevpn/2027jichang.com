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
    description: `${SITE_CONFIG.taglineCn} — 面向中文用户的机场推荐、梯子推荐、透明套餐账本与网络工程科普平台。`,
    email: SITE_CONFIG.contactEmail,
    publishingPrinciples: `${SITE_CONFIG.siteUrl}/editorial-policy/`,
    knowsAbout: [
      '机场推荐',
      '梯子推荐',
      '机场排行榜',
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
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_CONFIG.siteUrl}/articles/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageSchema(params: {
  title: string;
  description: string;
  path: string;
  dateModified?: string;
  about?: string[];
  speakableSelectors?: string[];
}) {
  const url = buildCanonicalUrl(params.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: params.title,
    description: params.description,
    inLanguage: 'zh-CN',
    dateModified: params.dateModified || SITE_CONFIG.verifiedDate,
    isPartOf: {
      '@id': `${SITE_CONFIG.siteUrl}/#website`,
    },
    ...(params.about && params.about.length > 0
      ? {
          about: params.about.map((topic) => ({
            '@type': 'Thing',
            name: topic,
          })),
        }
      : {}),
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: params.speakableSelectors || ['h1', '.lw-answer-first', '.lw-faq-a'],
    },
  };
}

export function buildDatasetSchema(params: {
  name: string;
  description: string;
  path: string;
  keywords: string[];
  dateModified?: string;
}) {
  const url = buildCanonicalUrl(params.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: params.name,
    description: params.description,
    url,
    inLanguage: 'zh-CN',
    keywords: params.keywords,
    creator: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
    dateModified: params.dateModified || SITE_CONFIG.verifiedDate,
    license: `${SITE_CONFIG.siteUrl}/editorial-policy/`,
    isAccessibleForFree: true,
  };
}

export function buildSoftwareApplicationSchema(params: {
  name: string;
  description: string;
  path: string;
  featureList?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: params.name,
    description: params.description,
    url: buildCanonicalUrl(params.path),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'zh-CN',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
    },
    ...(params.featureList ? { featureList: params.featureList } : {}),
    publisher: {
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    },
  };
}

export function buildHowToSchema(params: {
  name: string;
  description: string;
  path: string;
  steps: { name: string; text: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: params.name,
    description: params.description,
    inLanguage: 'zh-CN',
    mainEntityOfPage: buildCanonicalUrl(params.path),
    step: params.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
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
  keywords?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    image: {
      '@type': 'ImageObject',
      url: `${SITE_CONFIG.siteUrl}/images/og-cover.png`,
      width: 1200,
      height: 630,
    },
    datePublished: params.publishedAt,
    dateModified: params.updatedAt,
    isAccessibleForFree: true,
    ...(params.keywords && params.keywords.length > 0 ? { keywords: params.keywords.join(', ') } : {}),
    author: {
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
      name: SITE_CONFIG.defaultAuthor,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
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
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.lw-answer-first'],
    },
    inLanguage: 'zh-CN',
  };
}
