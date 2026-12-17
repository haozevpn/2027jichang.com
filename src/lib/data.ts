import providersJson from '../../data/providers.json';
import plansJson from '../../data/plans.json';
import couponsJson from '../../data/coupons.json';
import clientsJson from '../../data/clients.json';
import faqBankJson from '../../data/faq-bank.json';
import articleTasksJson from '../../data/article-tasks.json';
import contentHistoryJson from '../../data/content-history.json';

export type ServiceStatus =
  | 'active_partner'
  | 'active_catalog'
  | 'unverified_pending'
  | 'defunct'
  | 'high_risk';

export type BillingCycle = 'monthly' | 'yearly' | 'one_time' | 'trial' | 'historical';
export type TrafficCycle = 'monthly_reset' | 'yearly_total' | 'lifetime_once' | 'trial_once';

export interface ProviderRecord {
  slug: string;
  name: string;
  rawSourceIndex: number | null;
  logo: string;
  summary: string;
  officialDomain: string | null;
  registerUrl: string;
  allowOutboundPromo: boolean;
  serviceStatus: ServiceStatus;
  cooperationType: 'sponsored_partner' | 'editorial_catalog' | 'unverified_candidate';
  partnerRank: number | null;
  catalogOrder: number;
  lineTypes: string[];
  protocols: string[];
  clientsSupported: string[];
  deviceLimit: number | null;
  deviceLimitText: string;
  supportsAiClaim: boolean;
  supportsStreamingClaim: boolean;
  hasPayAsYouGo: boolean;
  hasFreeOrLowTrial: boolean;
  minMonthlyEquivalentCNY: number | null;
  minPureMonthlyCNY: number | null;
  minPricePerGB: number | null;
  planCount: number;
  couponCode: string | null;
  couponDescription: string;
  securityWarning: string | null;
  sourceAttribution: string;
  verifiedDate: string;
}

export interface PlanRecord {
  id: string;
  providerSlug: string;
  providerName: string;
  name: string;
  priceRaw: string;
  priceCNY: number | null;
  currency: string;
  billingCycle: BillingCycle;
  monthlyEquivalentCNY: number | null;
  trafficRaw: string;
  trafficGB: number | null;
  trafficCycle: TrafficCycle;
  monthlyEffectiveTrafficGB: number | null;
  pricePerGB: number | null;
  trafficMultiplierText: string;
  deviceLimit: number | null;
  deviceLimitText: string;
  speedLimitText: string;
  lineTypes: string[];
  featuresRaw: string;
  isHistorical: boolean;
  verifiedDate: string;
  verificationStatus: string;
}

export interface CouponRecord {
  id: string;
  providerSlug: string;
  providerName: string;
  code: string | null;
  discountPercent: number | null;
  description: string;
  scope: string;
  eligibility: string;
  validUntil: string;
  verificationStatus: string;
  verifiedDate: string;
}

export interface ClientRecord {
  slug: string;
  name: string;
  core: string;
  platforms: string[];
  license: string;
  latestVersion: string;
  releaseDate: string;
  officialRepo: string;
  downloadUrl: string;
  protocols: string[];
  guideUrl: string;
  verifiedDate: string;
}

export interface FaqItem {
  id: number;
  question: string;
  category: string;
  mappedUrl: string;
}

export interface ArticleTaskRecord {
  id: string;
  number: number;
  group: string;
  backlogTitle: string;
  publishTitle: string;
  slug: string;
  targetUrl: string;
  keyword: string;
  secondaryKeywords: string[];
  searchIntent: string;
  templateType: string;
  disposition: string;
  mergeReason: string | null;
  relatedProviders: string[];
  dataSource: string;
  generationStatus: string;
  reviewStatus: string;
  publishedAt: string;
  verifiedDate: string;
}

export const allProviders = providersJson as ProviderRecord[];
export const allPlans = plansJson as PlanRecord[];
export const allCoupons = couponsJson as CouponRecord[];
export const allClients = clientsJson as ClientRecord[];
export const allFaqs = faqBankJson as FaqItem[];
export const allArticleTasks = articleTasksJson as ArticleTaskRecord[];
export const contentHistory = contentHistoryJson;

export function getPartnerProviders(): ProviderRecord[] {
  return allProviders
    .filter((p) => p.serviceStatus === 'active_partner')
    .sort((a, b) => (a.partnerRank ?? 99) - (b.partnerRank ?? 99));
}

export function getActiveProviders(): ProviderRecord[] {
  return allProviders.filter(
    (p) => p.serviceStatus === 'active_partner' || p.serviceStatus === 'active_catalog'
  );
}

export function getPendingProviders(): ProviderRecord[] {
  return allProviders.filter((p) => p.serviceStatus === 'unverified_pending');
}

export function getRiskProviders(): ProviderRecord[] {
  return allProviders.filter((p) => p.serviceStatus === 'defunct' || p.serviceStatus === 'high_risk');
}

export function getProviderBySlug(slug: string): ProviderRecord | undefined {
  return allProviders.find((p) => p.slug === slug);
}

export function getPlansByProvider(slug: string): PlanRecord[] {
  return allPlans.filter((pl) => pl.providerSlug === slug);
}

export function getCouponByProvider(slug: string): CouponRecord | undefined {
  return allCoupons.find((c) => c.providerSlug === slug);
}

export function getActivePlans(): PlanRecord[] {
  const activeSlugs = new Set(getActiveProviders().map((p) => p.slug));
  return allPlans.filter((pl) => activeSlugs.has(pl.providerSlug) && !pl.isHistorical);
}

export function formatBillingCycle(cycle: BillingCycle): string {
  switch (cycle) {
    case 'monthly':
      return '月付订阅';
    case 'yearly':
      return '年付订阅';
    case 'one_time':
      return '一次性不限时';
    case 'trial':
      return '试用体验';
    case 'historical':
      return '历史停售留档';
  }
}

export function formatTrafficCycle(cycle: TrafficCycle): string {
  switch (cycle) {
    case 'monthly_reset':
      return '每月重置';
    case 'yearly_total':
      return '年度总量';
    case 'lifetime_once':
      return '一次性永久';
    case 'trial_once':
      return '试用单次';
  }
}
