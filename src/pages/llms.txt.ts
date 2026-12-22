import { formatIsoDate, getSortedPosts } from '../lib/blog';
import { AWARDS, EDUCATION, EXPERIENCE, PROJECTS, SKILLS } from '../lib/data';
import { SITE, canonicalUrl } from '../lib/site';

/** Generate the concise llms.txt index for AI search and answer engines. */
export async function GET(): Promise<Response> {
  const posts = await getSortedPosts();

  const lines: string[] = [
    `# ${SITE.name} (${SITE.handle})`,
    '',
    `> Portfolio and technical blog of ${SITE.name} — Electronics, Communication and Information Engineer based in ${SITE.location.city}, ${SITE.location.country}.`,
    '',
    '## Overview',
    `- Website: ${canonicalUrl('/')}`,
    `- GitHub: ${SITE.socials.github}`,
    `- LinkedIn: ${SITE.socials.linkedin}`,
    `- Email: ${SITE.email}`,
    `- Education: ${EDUCATION.degree}, ${EDUCATION.institution} (${EDUCATION.period})`,
    `- Full AI Context: ${canonicalUrl('/llms-full.txt')}`,
    `- RSS Feed: ${canonicalUrl('/rss.xml')}`,
    `- Sitemap: ${canonicalUrl('/sitemap-index.xml')}`,
    '',
    '## Key Pages',
    `- [Home](${canonicalUrl('/')}): Portfolio summary and links to engineering work, resume, and social profiles.`,
    `- [Projects](${canonicalUrl('/project/')}): 9 hardware, firmware, robotics, and systems software projects.`,
    `- [Blog](${canonicalUrl('/blog/')}): Technical build logs and deep-dive engineering articles.`,
    '',
    '## Engineering Blog Articles',
    ...posts.map(
      (p) =>
        `- [${p.data.title}](${canonicalUrl(`/blog/${p.id}/`)}) (${formatIsoDate(p.data.publishedAt)}): ${p.data.description}`
    ),
    '',
    '## Notable Projects',
    ...PROJECTS.map((p) => `- **${p.title}** (${p.categoryLabel}): ${p.summary} — ${canonicalUrl(p.link)}`),
    '',
    '## Experience & Honors',
    ...EXPERIENCE.map((e) => `- ${e.role} at ${e.organization} (${e.period})`),
    ...AWARDS.map((a) => `- ${a.title} (${a.year}, ${a.location})`),
    '',
    '## Technical Stack',
    ...SKILLS.map((s) => `- **${s.group}**: ${s.items.join(', ')}`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
