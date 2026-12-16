import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getSortedPosts } from '../lib/blog';
import { SITE } from '../lib/site';

/** Generate the RSS 2.0 XML feed for published engineering articles. */
export async function GET({ site }: APIContext): Promise<Response> {
  const posts = await getSortedPosts();

  return rss({
    title: `${SITE.name} — Engineering Blog`,
    description:
      'Technical writeups on embedded systems, custom PCBs, binary MIDI parsing, LoRa hardware, and computer networks.',
    site: site?.toString() ?? SITE.url,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: `<language>en-us</language><atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishedAt,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
      author: `${SITE.email} (${SITE.name})`,
    })),
  });
}
