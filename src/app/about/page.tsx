import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { JsonLd } from '@/components/seo/JsonLd';
import { LINKS, SHARE_PICTURE, SITE } from '@/config/site';
import { aboutSchema } from '@/lib/schema';

const title = 'About: AI engineer and full-stack developer';
const description =
  'Who Parth Tiwari is: AI engineer and full-stack developer in Bengaluru, India. Experience, projects, education, and how to hire Parth full-time.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'profile',
    siteName: SITE.name,
    locale: 'en_IN',
    title,
    description,
    url: '/about',
    images: [SHARE_PICTURE],
  },
};

/** The plain version of the film, for people in a hurry and for search. Every fact is also in the resume. */
export default function About() {
  return (
    <>
      <Header solid />
      <main className="project">
        <article className="wrap">
          <h1>About Parth Tiwari</h1>
          <p className="lead">
            I&apos;m an AI engineer and full-stack developer in Bengaluru, India. I build whole products: the AI, the
            backend, the app people touch, and the checks that keep it honest.
          </p>
          <p className="go">
            <a href={LINKS.call}>Book a call</a>
            <a href={LINKS.resume}>Resume</a>
          </p>

          <h2>What I do now</h2>
          <p>
            I work at Stick and Dot as Full-Stack Lead AI Developer, on a contract. I joined as an AI and ML intern in
            March 2026 and was leading its AI music product by July. I talk to the founder and to users, turn what they
            need into a plan, and build all of it.
          </p>

          <h2>What I have built</h2>
          <p>
            <Link href="/work/beatmind">BeatMind</Link>, an AI music studio. I designed, built and launched it alone in
            24 days. 93 users rated it 4.5 out of 5.
          </p>
          <p>
            <Link href="/work/vivid">Vivid</Link>, which turns a film script into a storyboard. I tested a mode that was
            almost six times cheaper on 42 images and turned it down, because it made faces worse.
          </p>
          <p>
            <Link href="/work/arrivo">Arrivo</Link>, a parking app for an airport car park. 40 bookings at once for 3
            spaces gave exactly 3.
          </p>
          <p>
            <Link href="/work/unfold">Unfold</Link>, an AI agent that researches people and drafts messages. It checks
            its quotes at the source and cannot send anything by itself.
          </p>
          <p>
            <Link href="/#work">See everything I build</Link>
          </p>

          <h2>What I work with</h2>
          <p>AI: agents, MCP, RAG, vector search, LangGraph, model evaluation, LoRA fine-tuning, diffusion models.</p>
          <p>Backend: Python, FastAPI, Node.js, TypeScript, PostgreSQL, Redis.</p>
          <p>Frontend and cloud: React, Next.js, React Native, Docker, GitHub Actions, Modal, Cloudflare, Vercel.</p>

          <h2>Education</h2>
          <p>B.Tech in Computer Science, AI and machine learning. IPS Academy, Indore, 2021 to 2025.</p>
          <p>Post Graduate Program in Data Science. Great Learning, 2025 to 2026.</p>

          <h2>Are you looking for a job?</h2>
          <p>
            Yes. I want a full-time job with one team, as an AI engineer or a full-stack engineer. I&apos;m available
            immediately and open to relocating.
          </p>

          <h2>How do I reach you?</h2>
          <p>
            <a href={LINKS.call}>Book a call</a>, write on <a href={LINKS.whatsapp}>WhatsApp</a>, or find me on{' '}
            <a href={LINKS.linkedin}>LinkedIn</a> and <a href={LINKS.github}>GitHub</a>.
          </p>
          <p className="on">
            <Link href="/">Watch my day in Bangalore</Link>
            <Link href="/#work">Everything I build</Link>
          </p>
        </article>
      </main>
      <Footer />
      <JsonLd data={aboutSchema} />
    </>
  );
}
