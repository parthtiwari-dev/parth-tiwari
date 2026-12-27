'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '@/data/projects';

export const OPEN_PROJECT = 'open-project';

/**
 * The side panel. Anything with data-project="id" opens it, and so does the film, through an OPEN_PROJECT event.
 * Without JavaScript, or with ctrl or cmd held, the same links lead to the project's own page.
 */
export function ProjectPanel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<string | null>(null);
  const p = PROJECTS.find((x) => x.id === id);

  useEffect(() => {
    const show = (next: string) => {
      if (!PROJECTS.some((x) => x.id === next)) return;
      setId(next);
      if (!dialog.current?.open) dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    };
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const from = (e.target as Element).closest<HTMLElement>('[data-project]');
      if (!from?.dataset.project) return;
      e.preventDefault();
      show(from.dataset.project);
    };
    const asked = (e: Event) => show((e as CustomEvent<string>).detail);
    document.addEventListener('click', click, true);
    addEventListener(OPEN_PROJECT, asked);
    return () => {
      document.removeEventListener('click', click, true);
      removeEventListener(OPEN_PROJECT, asked);
    };
  }, []);

  const close = () => dialog.current?.close();
  return (
    <dialog className="card" ref={dialog} aria-label={p?.name} onClick={(e) => e.target === e.currentTarget && close()}>
      <button className="x" type="button" onClick={close}>
        Close
      </button>
      {p && (
        <div>
          <h2>{p.name}</h2>
          <p>{p.line}</p>
          {p.picture && <Image src={p.picture.src} alt={p.picture.alt} sizes="520px" draggable={false} />}
          {p.broke && (
            <>
              <h3>What broke</h3>
              <p>{p.broke}</p>
              <h3>What I did</h3>
              <p>{p.fixed}</p>
            </>
          )}
          {p.proof && (
            <>
              <p className="proof">{p.proof}</p>
              <p className="note">{p.proofNote}</p>
            </>
          )}
          <p className="go">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            ))}
            <Link href={`/work/${p.slug}`} onClick={close}>
              Read more
            </Link>
          </p>
        </div>
      )}
    </dialog>
  );
}
