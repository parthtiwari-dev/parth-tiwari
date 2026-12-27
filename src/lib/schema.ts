import { LINKS, SHARE_PICTURE, SITE } from '@/config/site';
import type { Facts } from './project-facts';
import { PROJECTS, type Project } from '@/data/projects';

/** Facts in the form search engines and AI assistants read. Only things a page or the resume also says. */
const ME = `${SITE.url}/#parth`;

const person = {
  '@type': 'Person',
  '@id': ME,
  name: SITE.name,
  url: SITE.url,
  image: `${SITE.url}${SHARE_PICTURE.url}`,
  alternateName: ['parthtiwari', 'parthtiwari-dev'],
  jobTitle: ['AI engineer', 'Full-stack developer'],
  description: SITE.description,
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
  sameAs: [LINKS.linkedin, LINKS.github],
  worksFor: { '@type': 'Organization', name: 'Stick and Dot' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'IPS Academy, Indore' },
    { '@type': 'EducationalOrganization', name: 'Great Learning' },
  ],
  knowsAbout: [
    'AI agents',
    'Retrieval-augmented generation',
    'Generative audio and images',
    'AI evaluation',
    'Full-stack development',
  ],
};

export const homeSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#site`,
      url: SITE.url,
      name: SITE.name,
      alternateName: ['parthtiwari.com'],
      inLanguage: 'en',
      author: { '@id': ME },
    },
    { '@type': 'ProfilePage', url: SITE.url, name: SITE.title, mainEntity: { '@id': ME } },
    {
      '@type': 'ItemList',
      name: 'Everything Parth builds',
      itemListElement: PROJECTS.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        url: `${SITE.url}/work/${p.slug}`,
      })),
    },
  ],
};

export const aboutSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    { '@type': 'ProfilePage', url: `${SITE.url}/about`, name: `About ${SITE.name}`, mainEntity: { '@id': ME } },
  ],
};

export function projectSchema(p: Project, facts: Facts | null) {
  const url = `${SITE.url}/work/${p.slug}`;
  const repo = p.links.find((l) => l.href.startsWith(LINKS.github));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': repo ? 'SoftwareSourceCode' : 'CreativeWork',
        name: p.name,
        url,
        description: facts?.summary ?? p.line,
        author: { '@type': 'Person', '@id': ME, name: SITE.name, url: SITE.url },
        ...(repo ? { codeRepository: repo.href } : {}),
        ...(facts ? { keywords: facts.stack.join(', ') } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.url },
          { '@type': 'ListItem', position: 2, name: p.name, item: url },
        ],
      },
    ],
  };
}
