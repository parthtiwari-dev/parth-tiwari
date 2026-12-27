import Image from 'next/image';
import tall from '@/assets/windows/street-tall.webp';
import wide from '@/assets/windows/street-wide.webp';
import Link from 'next/link';
import { LINKS, contactEmail } from '@/config/site';

/** The quiet street under the house: how to reach Parth. */
export function Footer() {
  const email = contactEmail();
  return (
    <footer className="street">
      <Image className="at-wide" src={wide} alt="" sizes="100vw" draggable={false} />
      <Image className="at-tall" src={tall} alt="" sizes="100vw" draggable={false} />
      <div className="wrap">
        <p className="end">
          <a className="call" href={LINKS.call}>
            Book a call
          </a>
          <Link href="/about">About</Link>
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
