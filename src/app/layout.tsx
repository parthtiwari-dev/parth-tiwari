import type { Metadata, Viewport } from 'next';
import { SITE } from '@/config/site';
import '@/styles/index.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  authors: [{ name: SITE.name, url: SITE.url }],
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_IN',
    title: SITE.title,
    description: SITE.description,
    url: '/',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b1838',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <link rel="preload" as="font" type="font/woff2" href="/fonts/tiro-latin.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/anek-latin.woff2" crossOrigin="anonymous" />
        <noscript>
          <style>{'.load{display:none}.msg{opacity:1;transform:none}#film{height:100svh!important}'}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
