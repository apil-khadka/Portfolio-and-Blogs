import { getCollection, type CollectionEntry } from 'astro:content';
import type { BlogSchemaInput } from './schema';

const WORDS_PER_MINUTE = 210;

/** Load all blog collection entries sorted newest-first by publication date. */
export async function getSortedPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/** Count whitespace-delimited words in a Markdown document body. */
export function countWords(body: string | undefined): number {
  return (body ?? '').trim().split(/\s+/).filter(Boolean).length;
}

/** Estimate reading duration in whole minutes from a word count. */
export function estimateReadingMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

/** Format a UTC date for human-readable display (e.g., "May 4, 2026"). */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Format a UTC date as YYYY-MM-DD for HTML datetime attributes and feeds. */
export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Convert a blog collection entry into structured metadata for JSON-LD schemas. */
export function toBlogSchemaInput(post: CollectionEntry<'blog'>): BlogSchemaInput {
  const words = countWords(post.body);
  return {
    id: post.id,
    title: post.data.title,
    seoTitle: post.data.seoTitle,
    description: post.data.description,
    publishedAt: post.data.publishedAt,
    updatedAt: post.data.updatedAt,
    category: post.data.category,
    tags: post.data.tags,
    ogImage: post.data.ogImage,
    wordCount: words,
    readingTimeMinutes: estimateReadingMinutes(words),
  };
}
