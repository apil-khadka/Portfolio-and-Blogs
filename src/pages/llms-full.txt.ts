import { formatIsoDate, getSortedPosts } from '../lib/blog';
import { AWARDS, EDUCATION, EXPERIENCE, PROJECTS, SKILLS } from '../lib/data';
import { SITE, canonicalUrl } from '../lib/site';

/** Generate the full-text llms-full.txt corpus for RAG and AI citation engines. */
export async function GET(): Promise<Response> {
  const posts = await getSortedPosts();

  const sections: string[] = [
    `# ${SITE.name} (${SITE.handle}) — Complete Portfolio & Engineering Corpus`,
    '',
    `- Canonical Site: ${canonicalUrl('/')}`,
    `- Role: Electronics, Communication and Information Engineer`,
    `- Location: ${SITE.location.city}, ${SITE.location.country}`,
    `- Email: ${SITE.email}`,
    `- GitHub: ${SITE.socials.github}`,
    `- LinkedIn: ${SITE.socials.linkedin}`,
    `- Education: ${EDUCATION.degree}, ${EDUCATION.institution} (${EDUCATION.period})`,
    '',
    '## Experience',
    ...EXPERIENCE.map(
      (e) =>
        `### ${e.role} — ${e.organization} (${e.period}, ${e.location})\n${e.highlights.map((h) => `- ${h}`).join('\n')}`
    ),
    '',
    '## Honors & Awards',
    ...AWARDS.map((a) => `- ${a.year}: ${a.title} (${a.scope}, ${a.location})`),
    '',
    '## Technical Skills',
    ...SKILLS.map((s) => `- **${s.group}**: ${s.items.join(', ')}`),
    '',
    '## Projects Catalog',
    ...PROJECTS.map((p) => {
      const related = p.blogSlug ? `\n- Related Article: ${canonicalUrl(`/blog/${p.blogSlug}/`)}` : '';
      return `### ${p.title} (${p.categoryLabel})\n${p.summary}\n- Tags: ${p.tags.join(', ')}\n- URL: ${canonicalUrl(p.link)}${related}`;
    }),
    '',
    '## Full Engineering Articles',
  ];

  for (const post of posts) {
    sections.push(
      '',
      '---',
      '',
      `# ${post.data.title}`,
      `URL: ${canonicalUrl(`/blog/${post.id}/`)}`,
      `Published: ${formatIsoDate(post.data.publishedAt)} | Updated: ${formatIsoDate(post.data.updatedAt)}`,
      `Category: ${post.data.category} | Tags: ${post.data.tags.join(', ')}`,
      '',
      '## TL;DR',
      ...post.data.tldr.map((t) => `- ${t}`),
      '',
      (post.body ?? '').trim(),
      '',
      '## Frequently Asked Questions',
      ...post.data.faqs.map((f) => `**${f.question}**\n${f.answer}\n`)
    );
  }

  return new Response(sections.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
