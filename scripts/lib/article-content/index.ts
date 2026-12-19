import type { ArticleBlueprint, ArticleContext } from './types.ts';
import { buildRecPartA } from './group1-rec-a.ts';
import { buildRecPartB } from './group1-rec-b.ts';
import { buildComparisonBlueprint } from './group2-comparisons.ts';
import { buildClientBlueprint } from './group3-clients.ts';
import { buildTechBlueprint } from './group4-tech.ts';
import { buildTroubleshootingBlueprint } from './group5-troubleshooting.ts';
import { buildDigitalBlueprint } from './group6-digital.ts';

export function resolveArticleBlueprint(ctx: ArticleContext): ArticleBlueprint | null {
  const { task } = ctx;
  if (task.templateType === 'recommendation') {
    return buildRecPartA(ctx) || buildRecPartB(ctx);
  }
  if (task.templateType === 'comparison') {
    return buildComparisonBlueprint(ctx);
  }
  if (task.templateType === 'client_guide') {
    return buildClientBlueprint(ctx);
  }
  if (task.templateType === 'tech_guide') {
    return buildTechBlueprint(ctx);
  }
  if (task.templateType === 'troubleshooting') {
    return buildTroubleshootingBlueprint(ctx);
  }
  if (task.templateType === 'digital_resource') {
    return buildDigitalBlueprint(ctx);
  }
  return null;
}
