import type { CSSProperties } from 'react';
import tall from '@/assets/windows/street-tall.webp';
import wide from '@/assets/windows/street-wide.webp';
import { LINKS, contactEmail } from '@/config/site';

/** The quiet street under the house: how to reach Parth. */
export function Footer() {
  const art = { '--wide': `url("${wide.src}")`, '--tall': `url("${tall.src}")` } as CSSProperties;
  const email = contactEmail();
  return (
    <footer className="street" style={art}>
      <div className="wrap">
        <p className="end">
          <a className="call" href={LINKS.call}>
            Book a call
          </a>
          <a href={LINKS.whatsapp}>WhatsApp</a>
          <a href={LINKS.linkedin}>LinkedIn</a>
          {email && <a href={`mailto:${email}`}>Email</a>}
          <a href={LINKS.resume}>Resume</a>
          <a href={LINKS.github}>GitHub</a>
        </p>
        <p className="made">The day is made up. The bugs, the fixes and the numbers are real.</p>
      </div>
    </footer>
  );
}
