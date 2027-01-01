'use client';

import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '@/data/projects';
import { Room } from './Room';

export const OPEN_PROJECT = 'open-project';

/**
 * The side panel: the only place a visitor reads about a project.
 * Anything with data-project="id" opens it, and so does the film, through an OPEN_PROJECT event.
 * Without JavaScript the same links lead to /work/slug, which search engines read too.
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
    <dialog
      className="card"
      ref={dialog}
      aria-label={p?.name}
      style={{ background: p?.wall }}
      onClose={() => setId(null)}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <button className="x" type="button" onClick={close}>
        Close
      </button>
      {p && <Room key={p.id} p={p} />}
    </dialog>
  );
}
