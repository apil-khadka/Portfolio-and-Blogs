import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getSortedPosts } from '../lib/blog';
import { SITE } from '../lib/site';

/** Generate the RSS 2.0 XML feed for published engineering articles. */
export async function GET({ site }: APIContext): Promise<Response> {
  const posts = await getSortedPosts();

  const latestBuildDate = posts.reduce(
    (latest, post) => (post.data.updatedAt.getTime() > latest.getTime() ? post.data.updatedAt : latest),
    new Date(0)
  );
  const lastBuildDate = latestBuildDate.getTime() > 0 ? latestBuildDate.toUTCString() : new Date().toUTCString();

  return rss({
    title: `${SITE.name} — Engineering Blog`,
    description:
      'Technical writeups on embedded systems, custom PCBs, binary MIDI parsing, LoRa hardware, and computer networks.',
    site: site?.toString() ?? SITE.url,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
      media: 'http://search.yahoo.com/mrss/',
    },
    customData: `<language>en-us</language><lastBuildDate>${lastBuildDate}</lastBuildDate><atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishedAt,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
      author: `${SITE.email} (${SITE.name})`,
      customData: `<media:content url="${SITE.url}${post.data.ogImage}" medium="image" type="image/png" width="1200" height="630" />`,
    })),
  });
}
