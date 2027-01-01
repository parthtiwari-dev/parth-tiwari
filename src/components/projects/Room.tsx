import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { LINKS } from '@/config/site';
import { after, type Project } from '@/data/projects';
import { STORIES } from '@/components/stories';

/** What is behind a lit window: its painting, three facts, the story, and the door to the next room. */
export function Room({ p, title: Title = 'h2' }: { p: Project; title?: 'h1' | 'h2' }) {
  const next = after(p);
  return (
    <div className="room" key={p.id} style={{ '--wall': p.wall, '--glow': p.glow } as CSSProperties}>
      <header className="room-top">
        <div className="room-art">
          <Image src={p.room} alt="" sizes="(max-width: 720px) 100vw, 720px" loading="eager" draggable={false} />
        </div>
        <Title>{p.name}</Title>
        <p className="room-line">{p.line}</p>
      </header>
      <dl className="room-facts">
        <div>
          <dt>When</dt>
          <dd>{p.when}</dd>
        </div>
        <div>
          <dt>My part</dt>
          <dd>{p.part}</dd>
        </div>
        <div>
          <dt>Now</dt>
          <dd>{p.now}</dd>
        </div>
      </dl>
      {p.links.length > 0 && (
        <p className="room-links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
        </p>
      )}
      {STORIES[p.id]}
      <footer className="room-end">
        <p>There is more to tell.</p>
        <a className="call" href={LINKS.whatsapp} target="_blank" rel="noopener">
          Ask me about {p.name}
        </a>
        <Link className="room-next" href={`/work/${next.slug}`} data-project={next.id} prefetch={false}>
          <Image src={next.window} alt="" sizes="150px" draggable={false} />
          <span>
            Next window
            <b>{next.name}</b>
          </span>
        </Link>
      </footer>
    </div>
  );
}
