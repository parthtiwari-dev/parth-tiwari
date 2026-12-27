import type { Metadata } from 'next';
import { FilmStage } from '@/components/film/FilmStage';
import { Header } from '@/components/layout/Header';
import { JsonLd } from '@/components/seo/JsonLd';
import { ProjectPanel } from '@/components/projects/ProjectPanel';
import { WorkSection } from '@/components/projects/WorkSection';
import { homeSchema } from '@/lib/schema';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip the film, show me the work
      </a>
      <Header />
      <main>
        <FilmStage />
        <WorkSection />
      </main>
      <ProjectPanel />
      <JsonLd data={homeSchema} />
    </>
  );
}
