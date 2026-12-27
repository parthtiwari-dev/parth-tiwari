import { LINKS } from '@/config/site';

export function Header({ solid = false }: { solid?: boolean }) {
  return (
    <header className={solid ? 'bar solid' : 'bar'}>
      <a className="who" href={solid ? '/' : '#film'}>
        <b>Parth Tiwari</b>
        <span>AI engineer, Bengaluru</span>
      </a>
      <nav aria-label="Work and contact">
        <a href={solid ? '/#work' : '#work'}>Work</a>
        <a href={LINKS.resume}>Resume</a>
        <a className="wide" href={LINKS.linkedin}>
          LinkedIn
        </a>
        <a href={LINKS.whatsapp}>WhatsApp</a>
        <a className="call" href={LINKS.call}>
          <i>Book a call</i>
          <i className="s">Call</i>
        </a>
      </nav>
    </header>
  );
}
