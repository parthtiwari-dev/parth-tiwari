'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** One step of a story. Reading only the headlines must be enough to follow it. */
export const Beat = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="beat">
    <h3>{title}</h3>
    {children}
  </section>
);

/** Where the picture of a step lives. It gets data-seen once it is on screen, so its movement is not missed. */
export function Plate({ className = '', note, children }: { className?: string; note?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const eye = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        eye.disconnect();
      },
      { threshold: 0.45 },
    );
    eye.observe(ref.current);
    return () => eye.disconnect();
  }, []);
  return (
    <figure ref={ref} className={`plate ${className}`} data-seen={seen || undefined}>
      {children}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** A sentence on paper that was taken back. */
export const Struck = ({ children, why }: { children: ReactNode; why?: string }) => (
  <p className="struck">
    <s>{children}</s>
    {why && <span>{why}</span>}
  </p>
);

/** The same facts for somebody who will read the code. */
export const Nerds = ({ children, stack }: { children: ReactNode; stack: string }) => (
  <section className="nerds">
    <h3>If you&apos;re an engineer</h3>
    {children}
    <p className="stack">{stack}</p>
  </section>
);

/** What is not done, not known or not solved. Every room has one. */
export const Honest = ({ children }: { children: ReactNode }) => (
  <section className="honest">
    <h3>What it can&apos;t do</h3>
    <p>{children}</p>
  </section>
);

/** Two or more choices, one of them pressed. */
export function Pick<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}
