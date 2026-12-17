import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    backlogId: z.string(),
    title: z.string(),
    backlogTitle: z.string(),
    description: z.string(),
    group: z.string(),
    category: z.string(),
    keyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    templateType: z.enum([
      'recommendation',
      'comparison',
      'client_guide',
      'tech_guide',
      'troubleshooting',
      'digital_resource',
    ]),
    publishedAt: z.string(),
    updatedAt: z.string(),
    verifiedDate: z.string(),
    directAnswer: z.string(),
    relatedProviders: z.array(z.string()).default([]),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string(),
          note: z.string().optional(),
        })
      )
      .default([]),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    noindex: z.boolean().default(false),
  }),
});

export const collections = { articles };
