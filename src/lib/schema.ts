import { AWARDS, EDUCATION, EXPERIENCE, PROJECTS, SKILLS, type ProjectItem } from './data';
import { getMediaDimensions } from './media';
import { SITE, canonicalUrl } from './site';

export interface BreadcrumbEntry {
  name: string;
  url: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface BlogSchemaInput {
  id: string;
  title: string;
  seoTitle: string;
  description: string;
  publishedAt: Date;
  updatedAt: Date;
  category: string;
  tags: string[];
  ogImage: string;
  wordCount: number;
  readingTimeMinutes: number;
}

export interface SchemaGraph {
  '@context': 'https://schema.org';
  '@graph': Array<Record<string, unknown>>;
}

interface WebPageNodeOptions {
  url: string;
  name: string;
  description: string;
  ogImage: string;
  type?: 'WebPage' | 'CollectionPage' | 'ProfilePage';
  datePublished?: Date;
  dateModified?: Date;
  mainEntity?: Record<string, unknown>;
  aboutId?: string;
  breadcrumbId?: string;
}

const PERSON_ID = `${SITE.url}/#person`;
const WEBSITE_ID = `${SITE.url}/#website`;
const PORTRAIT_PATH = '/images/hero/siddartha-gupta.webp';
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

function buildGraphSchema(nodes: Array<Record<string, unknown>>): SchemaGraph {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}

function buildOgImageObject(ogImagePath: string, idSuffix = '#primaryimage'): Record<string, unknown> {
  const url = canonicalUrl(ogImagePath);
  return {
    '@type': 'ImageObject',
    '@id': `${url}${idSuffix}`,
    url,
    contentUrl: url,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    encodingFormat: 'image/png',
  };
}

/** Build the canonical Schema.org Person node anchored to Siddartha Gupta. */
export function getPersonNode(): Record<string, unknown> {
  const portraitDims = getMediaDimensions(PORTRAIT_PATH);
  const portraitUrl = canonicalUrl(PORTRAIT_PATH);

  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.name,
    alternateName: SITE.handle,
    url: canonicalUrl('/'),
    mainEntityOfPage: canonicalUrl('/about/'),
    image: {
      '@type': 'ImageObject',
      '@id': `${SITE.url}/#portrait`,
      url: portraitUrl,
      contentUrl: portraitUrl,
      width: portraitDims.width,
      height: portraitDims.height,
    },
    email: `mailto:${SITE.email}`,
    jobTitle: 'Electronics, Communication and Information Engineer',
    description: SITE.defaultDescription,
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.location.city,
      addressCountry: 'NP',
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: EDUCATION.institution,
    },
    worksFor: {
      '@type': 'Organization',
      name: EXPERIENCE[0].organization,
    },
    knowsAbout: SKILLS.flatMap((group) => group.items),
    award: AWARDS.map((award) => `${award.title} (${award.year})`),
    sameAs: [SITE.socials.github, SITE.socials.linkedin],
  };
}

/** Build the canonical Schema.org WebSite node linked to Person. */
export function getWebsiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: canonicalUrl('/'),
    name: `${SITE.name} (${SITE.handle})`,
    description: SITE.defaultDescription,
    inLanguage: 'en-US',
    publisher: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
  };
}

/** Build a linked WebPage / CollectionPage / ProfilePage node. */
export function getWebPageNode(options: WebPageNodeOptions): Record<string, unknown> {
  const pageType = options.type ?? 'WebPage';
  return {
    '@type': pageType,
    '@id': `${options.url}#webpage`,
    url: options.url,
    name: options.name,
    description: options.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: buildOgImageObject(options.ogImage),
    ...(options.datePublished ? { datePublished: options.datePublished.toISOString() } : {}),
    ...(options.dateModified ? { dateModified: options.dateModified.toISOString() } : {}),
    ...(options.aboutId ? { about: { '@id': options.aboutId } } : {}),
    ...(options.breadcrumbId ? { breadcrumb: { '@id': options.breadcrumbId } } : {}),
    ...(options.mainEntity ? { mainEntity: options.mainEntity } : {}),
  };
}

/** Build a BreadcrumbList node scoped to its page URL. */
export function getBreadcrumbNode(items: BreadcrumbEntry[], pageUrl: string): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.url),
    })),
  };
}

/** Build the complete JSON-LD @graph for the homepage (`/`). */
export function getHomeGraph(): SchemaGraph {
  const url = canonicalUrl('/');
  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      name: SITE.defaultTitle,
      description: SITE.defaultDescription,
      ogImage: SITE.defaultOgImage,
      aboutId: PERSON_ID,
    }),
  ]);
}

/** Build the complete JSON-LD @graph for the `/projects/` catalog page. */
export function getProjectsGraph(projects: ProjectItem[] = PROJECTS): SchemaGraph {
  const url = canonicalUrl('/projects/');
  const breadcrumbId = `${url}#breadcrumb`;
  const listNode = {
    '@type': 'ItemList',
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'SoftwareSourceCode',
        name: project.title,
        description: project.summary,
        url: canonicalUrl(project.link),
        image: canonicalUrl(project.image),
        keywords: project.tags.join(', '),
        programmingLanguage: project.tags,
        author: { '@id': PERSON_ID },
        ...(project.isExternal ? { codeRepository: project.link } : {}),
        ...(project.blogSlug ? { isRelatedTo: canonicalUrl(`/blog/${project.blogSlug}/`) } : {}),
      },
    })),
  };

  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      type: 'CollectionPage',
      name: `Projects | ${SITE.name}`,
      description: 'Hardware, firmware, robotics, and systems software projects built by Siddartha Gupta.',
      ogImage: '/og/projects.png',
      breadcrumbId,
      mainEntity: listNode,
    }),
    getBreadcrumbNode(
      [
        { name: 'Home', url: '/' },
        { name: 'Projects', url: '/projects/' },
      ],
      url
    ),
  ]);
}

/** Build the complete JSON-LD @graph for the `/blog/` index page. */
export function getBlogIndexGraph(posts: BlogSchemaInput[]): SchemaGraph {
  const url = canonicalUrl('/blog/');
  const breadcrumbId = `${url}#breadcrumb`;
  const listNode = {
    '@type': 'ItemList',
    itemListElement: posts.map((post, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: canonicalUrl(`/blog/${post.id}/`),
      name: post.title,
    })),
  };

  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      type: 'CollectionPage',
      name: `Blogs | ${SITE.name}`,
      description: 'Technical articles on embedded systems, LoRa RF, robotics, C parsers, and computer networks.',
      ogImage: '/og/blog.png',
      breadcrumbId,
      mainEntity: listNode,
    }),
    getBreadcrumbNode(
      [
        { name: 'Home', url: '/' },
        { name: 'Blog', url: '/blog/' },
      ],
      url
    ),
  ]);
}

/** Build the complete JSON-LD @graph for an individual blog post page. */
export function getBlogPostGraph(post: BlogSchemaInput, faqs: FaqEntry[]): SchemaGraph {
  const url = canonicalUrl(`/blog/${post.id}/`);
  const breadcrumbId = `${url}#breadcrumb`;

  const articleNode: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    isPartOf: { '@id': `${url}#webpage` },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    headline: post.title,
    alternativeHeadline: post.seoTitle,
    description: post.description,
    image: buildOgImageObject(post.ogImage, '#articleimage'),
    url,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: 'en-US',
    articleSection: post.category,
    keywords: post.tags.join(', '),
    wordCount: post.wordCount,
    timeRequired: `PT${post.readingTimeMinutes}M`,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.article-title', '.tldr-box'],
    },
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };

  const faqNode: Record<string, unknown> = {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      name: `${post.seoTitle} | ${SITE.name}`,
      description: post.description,
      ogImage: post.ogImage,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      breadcrumbId,
    }),
    articleNode,
    getBreadcrumbNode(
      [
        { name: 'Home', url: '/' },
        { name: 'Blog', url: '/blog/' },
        { name: post.title, url: `/blog/${post.id}/` },
      ],
      url
    ),
    faqNode,
  ]);
}

/** Build the complete JSON-LD @graph for the `/about/` credentials page. */
export function getAboutGraph(): SchemaGraph {
  const url = canonicalUrl('/about/');
  const breadcrumbId = `${url}#breadcrumb`;
  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      type: 'ProfilePage',
      name: `About & CV | ${SITE.name}`,
      description:
        'Engineering background, experience at Yarsa Tech and Robotics Club WRC, education, honors, and technical skills of Siddartha Gupta.',
      ogImage: '/og/about.png',
      breadcrumbId,
      aboutId: PERSON_ID,
      mainEntity: { '@id': PERSON_ID },
    }),
    getBreadcrumbNode(
      [
        { name: 'Home', url: '/' },
        { name: 'About', url: '/about/' },
      ],
      url
    ),
  ]);
}

/** Build the complete JSON-LD @graph for the `/sitemap/` HTML directory page. */
export function getSitemapGraph(): SchemaGraph {
  const url = canonicalUrl('/sitemap/');
  const breadcrumbId = `${url}#breadcrumb`;
  return buildGraphSchema([
    getPersonNode(),
    getWebsiteNode(),
    getWebPageNode({
      url,
      type: 'WebPage',
      name: `Sitemap | ${SITE.name}`,
      description:
        "Complete HTML sitemap of Siddartha Gupta's portfolio pages, technical blog articles, RSS feed, XML sitemaps, and AI discovery files.",
      ogImage: '/og/sitemap.png',
      breadcrumbId,
    }),
    getBreadcrumbNode(
      [
        { name: 'Home', url: '/' },
        { name: 'Sitemap', url: '/sitemap/' },
      ],
      url
    ),
  ]);
}
