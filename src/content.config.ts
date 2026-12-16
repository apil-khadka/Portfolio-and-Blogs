import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()),
    coverImage: z.string(),
    coverAlt: z.string(),
    ogImage: z.string(),
    githubRepo: z.string().url().optional(),
    tldr: z.array(z.string()).min(2),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .min(2),
  }),
});

export const collections = { blog };
