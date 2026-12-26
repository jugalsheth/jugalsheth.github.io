import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    ogDescription: z.string().optional(),
    kicker: z.string().default('Production lessons'),
    publishedAt: z.string(),
    updatedAt: z.string().optional(),
    readingTime: z.string().default('6 min read'),
    summary: z.string(),
    keywords: z.array(z.string()).default([]),
    ogImage: z.string().optional(),
    featured: z.boolean().default(true),
  }),
});

export const collections = { blog };
