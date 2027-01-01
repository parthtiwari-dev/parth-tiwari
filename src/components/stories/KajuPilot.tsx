'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

const FOUND = [
  ['Call', 'Amit', 'Collect ₹80,000', 'Tomorrow'],
  ['Call', 'Ramesh', 'New W240 order', 'Tomorrow'],
  ['Delivery', 'Suresh', 'New person, will be added', 'Today, 4 PM'],
];

function MessyNote() {
  const [step, setStep] = useState(0);
  return (
    <Plate className="note-in" note="The example I designed it with. The names are made up.">
      <div className="paper ruled">
        <p>Tomorrow call Amit for 80k payment, check on Ramesh for new W240 order, delivery to Suresh by 4pm</p>
      </div>
      {step > 0 && (
        <ul data-saved={step === 2 || undefined}>
          {FOUND.map(([kind, who, what, when]) => (
            <li key={who}>
              <b>
                {kind}: {who}
              </b>
              <span>{what}</span>
              <small>{when}</small>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="do" onClick={() => setStep((step + 1) % 3)}>
        {['Read it', 'Yes, save these', 'Start again'][step]}
      </button>
      <p className="says" aria-live="polite">
        {['', 'Nothing is saved yet.', 'Saved. He said yes.'][step]}
      </p>
    </Plate>
  );
}

const SIGNAL = [
  ['off', 'No signal'],
  ['on', 'Signal is back'],
] as const;

function NoSignal() {
  const [net, setNet] = useState<'off' | 'on'>('off');
  return (
    <Plate className="signal">
      <Pick label="Signal" options={SIGNAL} value={net} onPick={setNet} />
      <div data-on={net === 'on' || undefined}>
        <span>
          <b>His phone</b>
          <small>Every deal is here first</small>
        </span>
        <i aria-hidden="true" />
        <span>
          <b>The server</b>
          <small>{net === 'on' ? 'Now it has them too' : 'Waiting'}</small>
        </span>
      </div>
    </Plate>
  );
}

export default function KajuPilot() {
  return (
    <>
      <Beat title="He writes like this. It understands.">
        <p>One long breath, half a sentence each. The app turns it into things to do, and waits for his yes.</p>
        <MessyNote />
      </Beat>
      <Beat title="Markets have bad signal. So it doesn’t need any.">
        <p>He sells, writes it down, and moves on. The phone tells the server later.</p>
        <NoSignal />
      </Beat>
      <Beat title="One goal: he closes the paper notebook.">
        <p>
          So he never has to chat with an AI, and everything the AI does also has a normal button. It&apos;s not a
          product for everybody. It&apos;s a tool for him.
        </p>
        <Plate className="book">
          <div role="img" aria-label="A paper notebook closing">
            <i />
            <b>Notes</b>
          </div>
        </Plate>
      </Beat>
      <Nerds stack="Flutter, Drift, NestJS, Prisma, PostgreSQL, Redis, Next.js, Docker">
        <p>
          Writes go to SQLite on the phone first and sync when there is a network. Money is stored as decimals, never
          floats, and nothing is ever really deleted. The AI only fills in a preview, and only a tap can save it.
        </p>
      </Nerds>
      <Honest>
        Help a second trader. It knows how one man works, and nobody else. I also never measured how much time it saves.
      </Honest>
    </>
  );
}
