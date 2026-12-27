import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.title,
    short_name: SITE.name,
    start_url: '/',
    display: 'browser',
    background_color: '#0b1838',
    theme_color: '#0b1838',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
