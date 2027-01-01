'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Plate, Struck } from './parts';

type Line = { what: string; rule: string; ai?: string; no?: boolean; end?: boolean };
// The events and their rules are the ones in backend/agent/classifier.py, at the middle setting.
const EVENTS: Record<string, Line> = {
  paid: { what: 'Payment confirmed', rule: 'Wake the AI', ai: 'Leaves a note for the team' },
  sent: { what: 'Parcel sent', rule: 'Let it sleep' },
  late: { what: 'Parcel is late', rule: 'Wake the AI', ai: 'Writes to the delivery team' },
  done: { what: 'The AI says “finished”', rule: 'No. Nobody has delivered it', no: true },
  home: { what: 'Parcel delivered', rule: 'Wake the AI, then close', ai: 'Thanks the customer', end: true },
};

function Watch() {
  const [log, setLog] = useState<string[]>(['paid', 'sent']);
  const closed = log.includes('home');
  return (
    <Plate
      className="watch"
      note="A small copy with the real rules. In the project, messages are written down, not sent."
    >
      <p className="watch-state" data-closed={closed || undefined}>
        Order 1024 <b>{closed ? 'Closed' : 'Open'}</b>
      </p>
      <ol aria-live="polite">
        {log.map((k, i) => {
          const e = EVENTS[k];
          return (
            <li key={k + i} className={e.no ? 'no' : ''}>
              <b>{e.what}</b>
              <span>{e.rule}</span>
              {e.ai && <em>AI: {e.ai[0].toLowerCase() + e.ai.slice(1)}</em>}
            </li>
          );
        })}
      </ol>
      <div className="pick">
        {closed ? (
          <button type="button" onClick={() => setLog(['paid', 'sent'])}>
            New order
          </button>
        ) : (
          ['late', 'done', 'home'].map((k) => (
            <button
              key={k}
              type="button"
              disabled={k !== 'done' && log.includes(k)}
              onClick={() => setLog([...log.slice(-3), k])}
            >
              {EVENTS[k].what}
            </button>
          ))
        )}
      </div>
    </Plate>
  );
}

export default function OrderSupervisor() {
  return (
    <>
      <Beat title="The AI says it’s finished. The parcel says no.">
        <p>Send the order some news. Then let the AI try to close it.</p>
        <Watch />
      </Beat>
      <Beat title="It sleeps most of the time.">
        <p>
          A parcel takes days, and a chat window doesn&apos;t live that long. So every order gets its own small program.
          It sleeps, wakes up when something happens, and still remembers Monday on Friday.
        </p>
        <Plate className="sleep" note="A drawing of one order’s week.">
          <svg viewBox="0 0 560 112" role="img" aria-label="A flat line for a week, with four short wake-ups">
            <path
              pathLength="1"
              d="M0 84H70l8-50 10 62 8-12h110l8-34 10 46 8-12h96l8-62 12 78 8-16h74l8-40 10 52 8-12h104"
            />
          </svg>
          <p className="weekdays" aria-hidden="true">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </p>
        </Plate>
      </Beat>
      <Beat title="I deleted my own best sentence.">
        <p>It sounded safe and it looked good on a page. Then I checked the code, and the code didn&apos;t do it.</p>
        <Plate className="bare">
          <Struck why="What is true: the AI never decides when an order is over.">A person approves every step.</Struck>
        </Plate>
      </Beat>
      <Nerds stack="Temporal, FastAPI, Next.js, PostgreSQL, OpenAI, Groq">
        <p>
          One Temporal workflow per order. Plain rules decide what wakes the model, so most news costs nothing. The
          model&apos;s “complete” is only advice: a workflow ends on a real delivery, refund or cancellation. Old memory
          is squeezed into a summary, and the full log stays.
        </p>
      </Nerds>
      <Honest>
        Run a real shop. It never had real orders, so I have no numbers to show you, and I won&apos;t make any up.
      </Honest>
    </>
  );
}
