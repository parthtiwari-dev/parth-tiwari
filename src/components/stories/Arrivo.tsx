'use client';

import { useState, type CSSProperties } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

const KINDS = [
  ['normal', 'A normal check'],
  ['mine', 'My check'],
] as const;
// Who gets the three spaces. Which three does not matter, only that it is three.
const LUCKY = [7, 18, 31];

function Rush() {
  const [kind, setKind] = useState<'normal' | 'mine'>('normal');
  const [run, setRun] = useState(0);
  const mine = kind === 'mine';
  const pick = (k: 'normal' | 'mine') => {
    setKind(k);
    setRun(0);
  };
  return (
    <Plate className="rush" note="I ran this for real, three times each. A normal check let all 40 in. Mine let in 3.">
      <Pick label="How the app checks for space" options={KINDS} value={kind} onPick={pick} />
      <div className="lot" aria-hidden="true">
        {LUCKY.map((n, i) => (
          <span key={n} className={run ? 'taken' : ''} style={{ '--n': i } as CSSProperties} />
        ))}
      </div>
      <div className="crowd" key={`${kind}${run}`} data-run={run ? kind : undefined} aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <i key={i} className={LUCKY.includes(i) ? 'in' : ''} style={{ '--n': i % 9 } as CSSProperties} />
        ))}
      </div>
      <button type="button" className="do" onClick={() => setRun(run + 1)}>
        {run ? 'Again' : 'All 40 tap Book'}
      </button>
      <p className="says" aria-live="polite">
        {!run
          ? '40 people, 3 free spaces, one second.'
          : mine
            ? '3 booked. 37 were told the truth.'
            : 'All 40 booked. 37 of them will find no space.'}
      </p>
    </Plate>
  );
}

function NumberPlate() {
  const [text, setText] = useState('KA 01 AB 1234');
  return (
    <Plate className="numberplate" note="It stays on this page. Nothing is sent.">
      <label>
        <span>IND</span>
        <input
          value={text}
          maxLength={13}
          spellCheck={false}
          autoComplete="off"
          aria-label="Your number plate"
          onChange={(e) => setText(e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ''))}
        />
      </label>
      <p className="says">{text.replace(/ /g, '').length > 5 ? 'Gate open. Drive in.' : 'Type your plate.'}</p>
    </Plate>
  );
}

// Commits per day, 25 September to 11 October 2026, Indian time.
const DAYS = [1, 0, 0, 0, 2, 2, 6, 16, 0, 56, 22, 0, 11, 42, 31, 0, 47];

export default function Arrivo() {
  return (
    <>
      <Beat title="40 people. 3 spaces. One second.">
        <p>Everybody taps Book at the same moment. Who gets in?</p>
        <Rush />
      </Beat>
      <Beat title="Your number plate is the ticket.">
        <p>No paper, no QR code. It knows every kind of Indian plate, from very old ones to diplomats.</p>
        <NumberPlate />
      </Beat>
      <Beat title="From an empty folder to a working app in 17 days.">
        <p>The app, the server, the booking and the 3D car that parks itself when you open it.</p>
        <Plate className="days" note="Changes I saved each day, 25 September to 11 October 2026. 236 in all.">
          <div role="img" aria-label="236 changes in 17 days, most of them in the second week">
            {DAYS.map((n, i) => (
              <i key={i} style={{ '--h': n / 56, '--n': i } as CSSProperties} />
            ))}
          </div>
          <p className="ends" aria-hidden="true">
            <span>Empty folder</span>
            <span>Working app</span>
          </p>
        </Plate>
      </Beat>
      <Nerds stack="React Native, Expo, TypeScript, Hono, Cloudflare Workers, Neon Postgres, Drizzle">
        <p>
          “Is there space?” and “take it” are one database batch: two locks and one insert that only works while there
          is room. There is no gap between the question and the answer for somebody else to slip into. It has more than
          2,100 tests.
        </p>
      </Nerds>
      <Honest>
        Open a real gate yet. That part waits for the company that runs the barriers. And you can&apos;t download it
        from a store so far.
      </Honest>
    </>
  );
}
