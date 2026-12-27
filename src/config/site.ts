/** Everything that names or addresses the site. Change the domain here and nowhere else. */
export const SITE = {
  // With www: parthtiwari.com redirects to it.
  url: 'https://www.parthtiwari.com',
  name: 'Parth Tiwari',
  role: 'AI engineer',
  city: 'Bengaluru',
  line: 'I build things for fun, for money, and out of laziness.',
  title: 'Parth Tiwari | AI Engineer and Full-Stack Developer in Bengaluru',
  description:
    'Parth Tiwari is an AI engineer and full-stack developer in Bengaluru. Built BeatMind alone in 24 days. Open to a full-time job with one team.',
} as const;

export const LINKS = {
  call: 'https://cal.com/parth-tiwari',
  whatsapp: 'https://wa.me/917000181882',
  linkedin: 'https://www.linkedin.com/in/parth-tiwar1',
  github: 'https://github.com/parthtiwari-dev',
  // Parth's shared file in Google Drive. "Manage versions" there updates it for everyone; no copy lives in this repository.
  resume: 'https://drive.google.com/file/d/1HAKhm3y962sfgct2PYMKgQmlUd8NAXRR/view',
} as const;

/** Shown when a link to the site is shared. The file is src/app/opengraph-image.jpg */
export const SHARE_PICTURE = { url: '/opengraph-image.jpg', width: 1200, height: 630 };

/** Set CONTACT_EMAIL in Vercel to show an Email link. It stays out of the code. Server only. */
export const contactEmail = () => process.env.CONTACT_EMAIL || null;
