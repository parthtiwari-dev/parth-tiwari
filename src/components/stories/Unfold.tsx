'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

const WORDS = [
  ['40 bookings', '40 bookings'],
  ['40 people', '40 people'],
  ['400 bookings', '400 bookings'],
] as const;

function OneWord() {
  const [said, setSaid] = useState<'40 bookings' | '40 people' | '400 bookings'>('40 people');
  const ok = said === '40 bookings';
  return (
    <Plate className="letter" note="This happened. The draft said people, the fact said bookings.">
      <div className="paper">
        <small>The fact I saved</small>
        <p>40 bookings at once, 3 spaces left, exactly 3 got in.</p>
      </div>
      <div className="paper draft" data-ok={ok}>
        <small>The AI&apos;s draft</small>
        <p>
          “Hi, I tested my parking app with <mark>{said}</mark> at once, and exactly 3 got in.”
        </p>
        <strong key={said}>{ok ? 'Saved as a draft' : 'Refused'}</strong>
      </div>
      <Pick label="What the draft says" options={WORDS} value={said} onPick={setSaid} />
    </Plate>
  );
}

export default function Unfold() {
  return (
    <>
      <Beat title="Change one word and it says no.">
        <p>AI likes to round things up. So every claim in a draft must match a fact I saved, number and all. Try it.</p>
        <OneWord />
      </Beat>
      <Beat title="There is no Send button. On purpose.">
        <p>
          An AI that reads strangers&apos; web pages can be tricked. But nobody can trick it into something it has no
          way to do.
        </p>
        <Plate className="keys">
          {['Read', 'Check', 'Remember', 'Remind', 'Draft'].map((k) => (
            <kbd key={k}>{k}</kbd>
          ))}
          <kbd className="none">Send</kbd>
        </Plate>
      </Beat>
      <Beat title="Ask an AI twice, get two answers.">
        <p>
          So the AI only reads and lists what it found. Then plain rules decide, and they say the same thing every time.
        </p>
        <Plate className="ways">
          <div className="out">
            <b>AI, is this a good idea?</b>
            <span>Yes. No. Maybe?</span>
          </div>
          <div>
            <b>AI lists, rules decide</b>
            <span>Same answer, with reasons</span>
          </div>
        </Plate>
      </Beat>
      <Nerds stack="TypeScript, MCP with OAuth, Cloudflare Workers, Hono, D1, Drizzle, Zod, React">
        <p>
          It&apos;s a remote MCP server, so I use it from inside Claude. More than 400 tests. I broke each guard once on
          purpose to see its test fail. If anybody ever adds a tool that can send, the tests stop them.
        </p>
      </Nerds>
      <Honest>
        Notice a claim the AI forgot to list. It checks what it&apos;s given. So I still read every message before I
        send it myself.
      </Honest>
    </>
  );
}
