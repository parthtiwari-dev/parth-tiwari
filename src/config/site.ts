/** Everything that names or addresses the site. Change the domain here and nowhere else. */
export const SITE = {
  // Not parth-tiwari.vercel.app: that address belongs to somebody else.
  url: 'https://parth-tiwari-1.vercel.app',
  name: 'Parth Tiwari',
  role: 'AI engineer',
  city: 'Bengaluru',
  line: 'I build things for fun, for money, and out of laziness.',
  title: 'Parth Tiwari, AI engineer in Bengaluru',
  description:
    'Parth Tiwari is an AI engineer in Bengaluru who builds and ships whole AI products, like BeatMind, Vivid and Arrivo. Watch one day in Bangalore: one bug, one launch at midnight.',
} as const;

export const LINKS = {
  call: 'https://cal.com/parth-tiwari',
  whatsapp: 'https://wa.me/917000181882',
  linkedin: 'https://linkedin.com/in/parth-tiwar1',
  github: 'https://github.com/parthtiwari-dev',
  resume: '/resume/Parth_Tiwari_Resume_B.pdf',
} as const;

/** Shown when a link to the site is shared. The file is src/app/opengraph-image.jpg */
export const SHARE_PICTURE = { url: '/opengraph-image.jpg', width: 1200, height: 630 };

/** Set CONTACT_EMAIL in Vercel to show an Email link. It stays out of the code. Server only. */
export const contactEmail = () => process.env.CONTACT_EMAIL || null;
