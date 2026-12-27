'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { LINKS } from '@/config/site';
import { PROJECTS } from '@/data/projects';
import { OPEN_PROJECT } from '@/components/projects/ProjectPanel';

/** Starts the painted film inside the markup it is given, and stops it when the page is left. */
export function Film({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let left = false;
    const start = import('@/film/mount.js').then(({ mountFilm }) => {
      if (left || !root.current) return;
      stop = mountFilm({
        root: root.current,
        names: Object.fromEntries(PROJECTS.map((p) => [p.id, p.name])),
        callUrl: LINKS.call,
        openProject: (id) => dispatchEvent(new CustomEvent(OPEN_PROJECT, { detail: id })),
        panelOpen: () => !!document.querySelector('dialog[open]'),
      });
    });
    // No film, for whatever reason: never leave the visitor in front of the loading screen.
    start.catch(() => root.current?.classList.add('no-film'));
    return () => {
      left = true;
      stop?.();
    };
  }, []);

  // The paintings are the page itself, not files to pick up: no "Save image" menu on the film. Links keep their menu.
  return (
    <div ref={root} onContextMenu={(e) => !(e.target as Element).closest('a') && e.preventDefault()}>
      {children}
    </div>
  );
}
