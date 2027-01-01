import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Room } from '@/components/projects/Room';
import { JsonLd } from '@/components/seo/JsonLd';
import { Footer } from '@/components/layout/Footer';
import { factsOf } from '@/lib/project-facts';
import { PROJECTS, bySlug } from '@/data/projects';
import { projectSchema } from '@/lib/schema';
import { SHARE_PICTURE, SITE } from '@/config/site';

type Props = { params: Promise<{ slug: string }> };

/** Only the projects in the list exist. Anything else is a real 404. */
export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) return {};
  const description = p.line.length > 90 ? p.line : `${p.line} Built by ${SITE.name}, AI engineer in Bengaluru.`;
  const title = `${p.name}: ${p.kind}`;
  const url = `/work/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      siteName: SITE.name,
      locale: 'en_IN',
      title,
      description,
      url,
      images: [SHARE_PICTURE],
    },
  };
}

/** The same room as the side panel, for search engines and for links sent to somebody. Nothing on the site leads here. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();
  return (
    <>
      <Header solid />
      <main className="room-page">
        <Room p={p} title="h1" />
      </main>
      <Footer />
      <JsonLd data={projectSchema(p, factsOf(slug))} />
    </>
  );
}
