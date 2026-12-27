import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = { title: 'Wrong turn' };

export default function NotFound() {
  return (
    <>
      <Header solid />
      <main className="project">
        <div className="wrap">
          <h1>Wrong turn.</h1>
          <p className="lead">This road doesn&apos;t go anywhere. It happens in Bangalore.</p>
          <p className="go">
            <Link href="/">Back to the start</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
