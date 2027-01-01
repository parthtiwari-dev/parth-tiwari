'use client';

import { useEffect, useRef, useState } from 'react';
import SONG from '@/film/data/song.json';

/** The song BeatMind made for the film, in the four parts BeatMind split it into. The same files and levels as the stop on MG Road. */
const PARTS = [
  { name: 'Vocals', colour: '#ff6b78', file: new URL('../../assets/sound/pVocals.mp3', import.meta.url).href },
  { name: 'Drums', colour: '#ffe2b0', file: new URL('../../assets/sound/pDrums.mp3', import.meta.url).href },
  { name: 'Bass', colour: '#6a9bff', file: new URL('../../assets/sound/pBass.mp3', import.meta.url).href },
  { name: 'The rest', colour: '#2fd47e', file: new URL('../../assets/sound/pRest.mp3', import.meta.url).href },
];
const START = 0.2; // the files begin with a little silence
const BARS = 110;

/** The real loudness of one part, as one picture: BARS thin bars. */
const wave = (levels: number[]) => {
  const step = levels.length / BARS;
  return Array.from({ length: BARS }, (_, i) => {
    const loudest = Math.max(...levels.slice(Math.floor(i * step), Math.floor((i + 1) * step)));
    const h = Math.max(1, (loudest / 99) * 36);
    return `M${i * 4 + 1} ${(40 - h) / 2}h2v${h.toFixed(1)}h-2z`;
  }).join('');
};
const WAVES = SONG.env.map(wave);

type Playing = { ctx: AudioContext; gains: GainNode[]; from: number };

export function SongPlayer() {
  const box = useRef<HTMLDivElement>(null);
  const playing = useRef<Playing | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'on' | 'paused' | 'failed'>('idle');
  const [off, setOff] = useState<boolean[]>(() => PARTS.map(() => false));

  // Leaving the panel or the page ends the song and gives the film its sound back.
  useEffect(
    () => () => {
      playing.current?.ctx.close().catch(() => {});
      playing.current = null;
      delete document.documentElement.dataset.listening;
    },
    [],
  );

  // The line moves with the sound, not with a clock of its own.
  useEffect(() => {
    if (state !== 'on') return;
    let frame = 0;
    const move = () => {
      const p = playing.current;
      if (p) {
        const at = Math.max(0, p.ctx.currentTime - p.from) % SONG.loop;
        box.current?.style.setProperty('--at', `${((at / SONG.loop) * 100).toFixed(2)}%`);
      }
      frame = requestAnimationFrame(move);
    };
    move();
    const hidden = () => {
      if (document.hidden) playing.current?.ctx.suspend();
      else playing.current?.ctx.resume();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [state]);

  const listening = (yes: boolean) => {
    if (yes) document.documentElement.dataset.listening = '';
    else delete document.documentElement.dataset.listening;
  };

  async function start() {
    setState('loading');
    listening(true);
    const ctx = new AudioContext(); // made inside the click, or phones keep it silent
    const mine: Playing = { ctx, gains: [], from: 0 };
    playing.current = mine;
    try {
      const songs = await Promise.all(
        PARTS.map(async ({ file }) => {
          const r = await fetch(file);
          if (!r.ok) throw new Error(file);
          return ctx.decodeAudioData(await r.arrayBuffer());
        }),
      );
      if (playing.current !== mine) return; // closed while it was loading
      mine.from = ctx.currentTime + 0.05;
      mine.gains = songs.map((buffer) => {
        const source = new AudioBufferSourceNode(ctx, {
          buffer,
          loop: true,
          loopStart: START,
          loopEnd: START + SONG.loop,
        });
        const gain = new GainNode(ctx, { gain: 0.85 });
        source.connect(gain).connect(ctx.destination);
        source.start(mine.from, START);
        return gain;
      });
      setOff((now) => {
        mine.gains.forEach((g, i) => now[i] && (g.gain.value = 0));
        return now;
      });
      setState('on');
    } catch {
      if (playing.current !== mine) return;
      ctx.close().catch(() => {});
      playing.current = null;
      listening(false);
      setState('failed');
    }
  }

  function press() {
    const p = playing.current;
    if (state === 'loading') return;
    if (!p) return void start();
    if (state === 'on') p.ctx.suspend();
    else p.ctx.resume();
    listening(state !== 'on');
    setState(state === 'on' ? 'paused' : 'on');
  }

  function toggle(i: number) {
    const next = off.map((o, x) => (x === i ? !o : o));
    setOff(next);
    const p = playing.current;
    p?.gains[i]?.gain.setTargetAtTime(next[i] ? 0 : 0.85, p.ctx.currentTime, 0.03);
  }

  const say = { idle: 'Play the song', loading: 'Loading', on: 'Pause', paused: 'Play', failed: 'Try again' }[state];
  return (
    <div className="song" ref={box} data-state={state}>
      <button className="song-play" type="button" onClick={press}>
        <i aria-hidden="true" />
        {say}
      </button>
      {PARTS.map((part, i) => (
        <button
          key={part.name}
          className="song-part"
          type="button"
          aria-pressed={!off[i]}
          style={{ color: part.colour }}
          onClick={() => toggle(i)}
        >
          <span>{part.name}</span>
          <svg viewBox={`0 0 ${BARS * 4} 40`} preserveAspectRatio="none" aria-hidden="true">
            <path d={WAVES[i]} />
            <path className="song-heard" d={WAVES[i]} />
          </svg>
          <small>{off[i] ? 'Off' : 'On'}</small>
        </button>
      ))}
    </div>
  );
}
