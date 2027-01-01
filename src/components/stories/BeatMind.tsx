'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';
import { SongPlayer } from './SongPlayer';

const ASKED = [
  ['A devotional song', 'Progressive house, with a final drop'],
  ['A very sad song', 'Dubstep with a gritty robot voice'],
  ['A joyful song in a kid’s voice', 'EDM pop with a chopped-up singer'],
];

/** The real line, and what it did to three real requests. */
function OneLine() {
  const [gone, setGone] = useState(false);
  return (
    <Plate
      className="oneline"
      note={gone ? '12 of 12 test requests came back clean.' : 'Real requests, and what the AI turned them into.'}
    >
      <ul data-gone={gone || undefined}>
        {ASKED.map(([asked, got]) => (
          <li key={asked}>
            <span>{asked}</span>
            <b>{gone ? 'Left the way they asked' : got}</b>
          </li>
        ))}
      </ul>
      <div className="paper">
        <small>The AI that helps with the request had been told:</small>
        <p>
          {gone ? (
            <s>You are BeatMind&apos;s senior EDM music director</s>
          ) : (
            'You are BeatMind’s senior EDM music director'
          )}
        </p>
        <button type="button" className="do" onClick={() => setGone(!gone)}>
          {gone ? 'Put it back' : 'Delete that line'}
        </button>
      </div>
    </Plate>
  );
}

const WHO = [
  ['gpu', 'Send the GPU’s song'],
  ['browser', 'Send a browser'],
] as const;

function WrongAddress() {
  const [who, setWho] = useState<'gpu' | 'browser'>('gpu');
  return (
    <Plate className="route" note="I found it by using BeatMind like a normal person.">
      <Pick label="Who knocks at the old address" options={WHO} value={who} onPick={setWho} />
      <div className="route-line" data-who={who} key={who}>
        <i aria-hidden="true" />
        <span>{who === 'gpu' ? 'GPU' : 'Browser'}</span>
        <span>
          Old address<small>“We moved to www”</small>
        </span>
        <span>
          New address<small>{who === 'gpu' ? 'Nothing arrives' : 'Hello!'}</small>
        </span>
      </div>
    </Plate>
  );
}

export default function BeatMind() {
  return (
    <>
      <Beat title="BeatMind made this song, and took it apart.">
        <p>Play it, then tap a part to switch it off.</p>
        <Plate className="bare">
          <SongPlayer />
        </Plate>
      </Beat>
      <Beat title="For a while, every song came out as EDM.">
        <p>People asked for a prayer and got a dance floor. One line did it. You can delete it too.</p>
        <OneLine />
      </Beat>
      <Beat title="On day 24, every song was finished and nobody got one.">
        <p>
          Every page loaded. No error anywhere. The GPU was posting each song to an address that only says “we moved”.
          Browsers follow a note like that. The GPU didn&apos;t.
        </p>
        <WrongAddress />
      </Beat>
      <Beat title="One step was slow. I didn’t buy a bigger GPU.">
        <p>The log said the GPU was working. It was the slow CPU, because one library had the wrong version.</p>
        <Plate
          className="race"
          note="One step of three, finding the backing vocals. Not the same song: about 3 minutes before, 4 minutes after."
        >
          <div>
            <b>60 to 70 s</b>
            <i style={{ animationDuration: '6.5s' }} />
          </div>
          <div className="won">
            <b>23 s</b>
            <i style={{ animationDuration: '2.3s' }} />
          </div>
        </Plate>
      </Beat>
      <Nerds stack="Next.js, TypeScript, Python, PostgreSQL, Modal GPUs, Cloudflare R2">
        <p>
          Every step is saved with its own attempt token. A worker that dies halfway gets a second try, and a worker
          that wakes up late can&apos;t overwrite the newer one. A song leaves only if its whole history is clean and an
          audio fingerprint finds no match.
        </p>
      </Nerds>
      <Honest>
        Guitars and synths still end up together in “the rest”. And 4.5 out of 5 from the first 93 people who rated it
        is a good start, not proof that they come back.
      </Honest>
    </>
  );
}
