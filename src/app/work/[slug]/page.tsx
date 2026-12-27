import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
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

const Paragraphs = ({ title, text }: { title: string; text: string[] }) => (
  <>
    <h2>{title}</h2>
    {text.map((t) => (
      <p key={t}>{t}</p>
    ))}
  </>
);

/** A plain page per project. The full stories come later: see docs/ROADMAP.md */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();
  const facts = factsOf(slug);
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];

  return (
    <>
      <Header solid />
      <main className="project">
        <article className="wrap">
          <Image
            className="lit"
            src={p.window}
            alt=""
            sizes="(max-aspect-ratio: 4/5) 92vw, 460px"
            preload
            draggable={false}
          />
          <h1>{p.name}</h1>
          <p className="lead">{p.line}</p>
          <p className="go">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            ))}
          </p>
          {p.broke && p.fixed && (
            <>
              <Paragraphs title="What broke" text={[p.broke]} />
              <Paragraphs title="What I did" text={[p.fixed]} />
            </>
          )}
          {p.picture && (
            <Image
              className="shot"
              src={p.picture.src}
              alt={p.picture.alt}
              sizes="(max-aspect-ratio: 4/5) 92vw, 680px"
              draggable={false}
            />
          )}
          {p.proof && (
            <>
              <p className="proof">{p.proof}</p>
              <p className="fine">{p.proofNote}</p>
            </>
          )}
          {facts && (
            <>
              <Paragraphs title="What it is" text={facts.whatItIs} />
              <Paragraphs title="The problem" text={facts.problem} />
              <Paragraphs title="How it works" text={facts.architecture.paragraphs} />
              <Paragraphs title="Built with" text={[facts.stack.join(', ')]} />
            </>
          )}
          <p className="on">
            <Link href={`/work/${next.slug}`}>Next: {next.name}</Link>
            <Link href="/#work">Everything I build</Link>
          </p>
        </article>
      </main>
      <Footer />
      <JsonLd data={projectSchema(p, facts)} />
    </>
  );
}
