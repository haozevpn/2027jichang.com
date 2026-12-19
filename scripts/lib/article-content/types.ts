import type { ArticleTask } from '../../build-article-tasks.ts';
import type { ClientRecord, CouponRecord, PlanRecord, ProviderRecord } from '../../../src/lib/data.ts';

export interface ArticleContext {
  task: ArticleTask;
  providers: ProviderRecord[];
  activeProviders: ProviderRecord[];
  plans: PlanRecord[];
  activePlans: PlanRecord[];
  coupons: CouponRecord[];
  clients: ClientRecord[];
  siteBase: string;
}

export interface ArticleBlueprint {
  title?: string;
  description: string;
  directAnswer: string;
  category?: string;
  body: string;
  faqs: { q: string; a: string }[];
  sources: { label: string; url: string; note?: string }[];
}

export function cleanDescription(title: string, summary: string, maxLen = 152): string {
  const combined = `${title}：${summary}`.replace(/\s+/g, ' ').trim();
  if (combined.length <= maxLen) return combined;
  const slice = combined.slice(0, maxLen);
  const lastPunct = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('；'),
    slice.lastIndexOf('，'),
    slice.lastIndexOf('）')
  );
  if (lastPunct >= 90) {
    return slice.slice(0, lastPunct + 1);
  }
  return `${slice.replace(/[，、；：]+$/, '')}。`;
}
