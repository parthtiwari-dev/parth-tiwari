import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';
import { PROJECTS } from '@/data/projects';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url },
    { url: `${SITE.url}/about` },
    ...PROJECTS.map((p) => ({ url: `${SITE.url}/work/${p.slug}` })),
  ];
}
