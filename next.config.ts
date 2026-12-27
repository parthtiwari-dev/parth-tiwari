import type { NextConfig } from 'next';
import { LINKS } from './src/config/site';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },

  // Addresses from the first site, Paper and Worlds. Old links must keep working.
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      to('/work', '/#work'),
      to('/work/:slug/world', '/work/:slug'),
      to('/work/secondself', '/work/unfold'),
      to('/work/spur-chat', '/#work'),
      to('/about', '/#work'),
      to('/hire', '/#work'),
      to('/notes', '/#work'),
      // Not permanent: browsers would remember it even if the resume moved.
      { source: '/resume/:file*', destination: LINKS.resume, permanent: false },
      to('/rss.xml', '/'),
    ];
  },
};

export default nextConfig;
