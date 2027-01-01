'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Beat, Honest, Nerds, Plate } from './parts';

const SA = 277.18; // C sharp, a common note for the small drum
const START = -42;

/** One "na", made from five clean overtones. Like the real stroke, its lowest one is almost missing. */
function na(ctx: AudioContext, cents: number) {
  const now = ctx.currentTime + 0.01,
    f = SA * 2 ** (cents / 1200);
  [0.1, 0.55, 0.9, 0.35, 0.2].forEach((loud, i) => {
    const o = new OscillatorNode(ctx, { frequency: f * (i + 1) }),
      g = new GainNode(ctx, { gain: 0 });
    g.gain.linearRampToValueAtTime(loud * 0.28, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1 / (1 + i * 0.35));
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 1.3);
  });
}
function hammer(ctx: AudioContext) {
  const b = new AudioBuffer({ length: 1400, sampleRate: ctx.sampleRate }),
    d = b.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < d.length; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 1073741823 - 1) * Math.exp(-i / 130) * 0.5;
  }
  const s = new AudioBufferSourceNode(ctx, { buffer: b });
  s.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 1900, Q: 1.2 })).connect(ctx.destination);
  s.start();
}

function TuneIt() {
  const ctx = useRef<AudioContext | null>(null);
  const [drum, setDrum] = useState(START);
  const [heard, setHeard] = useState<number | null>(null);
  const [hit, setHit] = useState(0);
  useEffect(
    () => () => {
      ctx.current?.close().catch(() => {});
    },
    [],
  );
  const sound = (play: (c: AudioContext) => void) => {
    try {
      ctx.current ||= new AudioContext();
      ctx.current.resume();
      play(ctx.current);
    } catch {} // no sound here: the needle still works
  };
  const play = () => {
    sound((c) => na(c, drum));
    setHeard(drum);
    setHit(hit + 1);
  };
  const tap = (by: number) => {
    sound(hammer);
    setDrum(drum + by);
    setHeard(null);
  };
  const good = heard !== null && Math.abs(heard) <= 3;
  return (
    <Plate className="tune" note="A drum I made up, in your browser. The real one listens to yours.">
      <button type="button" className="drum" onClick={play} aria-label="Play na on the drum">
        <i key={hit} data-hit={hit || undefined} />
        <span>na</span>
      </button>
      <div className="needle" data-good={good || undefined} data-off={heard === null || undefined}>
        <i style={{ '--c': Math.max(-50, Math.min(50, heard ?? 0)) } as CSSProperties} />
        <output>{heard === null ? '?' : heard > 0 ? `+${heard}` : heard}</output>
      </div>
      <div className="pick">
        <button type="button" onClick={() => tap(7)}>
          Hammer down, higher
        </button>
        <button type="button" onClick={() => tap(-7)}>
          Hammer up, lower
        </button>
      </div>
      <p className="says" aria-live="polite">
        {good
          ? 'In tune. That took me ten years.'
          : heard === null
            ? hit
              ? 'You moved it. Play it again to know.'
              : 'Play the drum first.'
            : heard < 0
              ? 'Too low. Give it a few taps.'
              : 'Too high. Go back a little.'}
      </p>
    </Plate>
  );
}

function OneRope() {
  const [at, setAt] = useState(0);
  const far = (i: number) => Math.min((i - at + 16) % 16, (at - i + 16) % 16);
  return (
    <Plate className="rope">
      <div>
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Point ${i + 1}`}
            aria-pressed={i === at}
            data-moved={far(i) === 1 || far(i) === 8 || undefined}
            style={{
              left: `${50 + 50 * Math.sin((i * Math.PI) / 8)}%`,
              top: `${50 - 50 * Math.cos((i * Math.PI) / 8)}%`,
            }}
            onClick={() => setAt(i)}
          />
        ))}
        <span>
          You hit one.
          <b>Three more moved.</b>
        </span>
      </div>
    </Plate>
  );
}

export default function TablaTuner() {
  return (
    <>
      <Beat title="Here. Tune this one.">
        <p>Hit the drum and read the needle. Then use the hammer, and hit it again.</p>
        <TuneIt />
      </Beat>
      <Beat title="A guitar has six strings. A tabla has one rope.">
        <p>It runs through 16 points around the drum. Fix one and you have just changed the others. Tap around.</p>
        <OneRope />
      </Beat>
      <Beat title="I thought it was my ear. It was the tuners.">
        <p>In this stroke the lowest note is almost silent. Your ear fills it in. A normal tuner can&apos;t.</p>
        <Plate className="partials">
          <div>
            <i style={{ '--h': 0.1 } as CSSProperties} />
            <b>The note</b>
            <small>Your ear hears this</small>
          </div>
          <div>
            <i style={{ '--h': 0.55 } as CSSProperties} />
          </div>
          <div className="loud">
            <i style={{ '--h': 1 } as CSSProperties} />
            <b>The loudest</b>
            <small>A tuner believes this</small>
          </div>
          <div>
            <i style={{ '--h': 0.4 } as CSSProperties} />
          </div>
          <div>
            <i style={{ '--h': 0.24 } as CSSProperties} />
          </div>
        </Plate>
      </Beat>
      <Beat title="I was wrong three times. Playing tabla caught it.">
        <p>Each fix made the app smaller.</p>
        <Plate className="wrongs">
          <p>
            <s>Start with the open stroke</s> Nobody tunes like that.
          </p>
          <p>
            <s>Draw a map of all 16 points</s> You&apos;re looking at the drum.
          </p>
          <p>
            <s>Say which way to hit</s> After ten years, I know.
          </p>
        </Plate>
      </Beat>
      <Nerds stack="Next.js, TypeScript, Web Audio. No server, no account, and the sound never leaves your phone">
        <p>
          I wrote the pitch detection by hand (McLeod method). It only looks between 150 and 400 Hz, so the wrong octave
          isn&apos;t corrected, it&apos;s impossible. In tests with the lowest note 20 dB down, it lands within 1 cent.
          85 tests, no drum in the room.
        </p>
      </Nerds>
      <Honest>Tune the big drum, which has no clear note. And I built it around one small drum: mine.</Honest>
    </>
  );
}
