'use client';

import Image from 'next/image';
import { useState } from 'react';
import one from '@/assets/screenshots/vivid-1.webp';
import two from '@/assets/screenshots/vivid-2.webp';
import three from '@/assets/screenshots/vivid-3.webp';
import four from '@/assets/screenshots/vivid-4.webp';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

const SHOTS = [
  [one, 'A potter sits in her workshop'],
  [two, 'The potter at her wheel. She is there three times'],
  [three, 'The potter shapes a bowl'],
  [four, 'The potter holds up a blue bowl'],
] as const;
const HER = [
  [34, 8],
  [49, 7],
  [63, 8],
];

function FindIt() {
  const [pick, setPick] = useState<number | null>(null);
  const found = pick === 1;
  return (
    <Plate className="shots" note="Real pictures from my tests, made by Vivid. She isn’t a real person.">
      <div className="shots-grid" data-found={found || undefined}>
        {SHOTS.map(([src, alt], i) => (
          <button
            key={alt}
            type="button"
            onClick={() => setPick(i)}
            aria-label={`Shot ${i + 1}`}
            data-picked={pick === i || undefined}
          >
            <Image
              src={src}
              alt={found || i !== 1 ? alt : 'The potter at her wheel'}
              sizes="(max-width: 720px) 92vw, 620px"
              draggable={false}
            />
            {i === 1 &&
              found &&
              HER.map(([x, y], n) => (
                <b key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${n * 0.28}s` }}>
                  {n + 1}
                </b>
              ))}
          </button>
        ))}
      </div>
      <p className="says" aria-live="polite">
        {pick === null
          ? 'One of these is broken. Tap it.'
          : found
            ? 'Yes. One potter, three of her.'
            : 'This one is fine. Look again.'}
      </p>
    </Plate>
  );
}

const NAMES = [
  ['before', 'Before'],
  ['after', 'After'],
] as const;

function TwoNames() {
  const [when, setWhen] = useState<'before' | 'after'>('before');
  const now = when === 'after';
  return (
    <Plate className="names" data-ok={now}>
      <Pick label="Before or after the fix" options={NAMES} value={when} onPick={setWhen} />
      <div data-ok={now || undefined}>
        <span>
          <small>The upload called your actor</small>
          <code>{now ? 'char_1' : 'char_A'}</code>
        </span>
        <i aria-hidden="true" />
        <span>
          <small>The painter asked for</small>
          <code>char_1</code>
        </span>
      </div>
      <p className="says">
        {now ? 'Your actor is in the film.' : 'Nobody by that name. So it drew a stranger, and said nothing.'}
      </p>
    </Plate>
  );
}

export default function Vivid() {
  return (
    <>
      <Beat title="One scene, four shots, one potter.">
        <p>A storyboard only works if it&apos;s the same person in every picture. AI finds that very hard.</p>
        <FindIt />
      </Beat>
      <Beat title="I made it almost six times faster. Then I said no.">
        <p>Every score went up. Then I looked at the pictures, and people kept appearing twice.</p>
        <Plate className="verdict" note="42 test pictures from 12 scenes. GPU time only.">
          <dl>
            <div>
              <dt>GPU time</dt>
              <dd>5,188 s to 880 s</dd>
            </div>
            <div>
              <dt>Same-face score</dt>
              <dd>Better</dd>
            </div>
            <div>
              <dt>Looks-real score</dt>
              <dd>Better</dd>
            </div>
            <div className="bad">
              <dt>My own eyes</dt>
              <dd>People drawn twice</dd>
            </div>
          </dl>
          <strong className="stamp">Not shipped</strong>
        </Plate>
      </Beat>
      <Beat title="You uploaded your actor. It drew a stranger.">
        <p>Half of the code called them A and B. The other half wanted 1 and 2. Nothing complained.</p>
        <TwoNames />
      </Beat>
      <Nerds stack="React, Python, FastAPI, PyTorch, FLUX.2, Groq, Modal, ArcFace">
        <p>
          An LLM plans the shots and FLUX.2 draws them one by one on a single L40S. No version goes live on its average
          score: 42 fixed pictures, a check for every scene, and a person who counts the people. I also trained its
          style adapter (LoRA): 2,500 steps on 1,996 pictures.
        </p>
      </Nerds>
      <Honest>
        The same face every time. My test gives it 0.35 today, and I want more than 0.70. It&apos;s also slow, because
        the fast version is the one I turned down.
      </Honest>
    </>
  );
}
