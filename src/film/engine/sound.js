// Sound follows the film: a few loops whose volumes are set per shot, short one-shots at exact moments, and the freeze's own music.
// Everything is a pre-rendered file. Nothing is synthesised live, and no failure here ever reaches the picture.
import A from '../media/sounds.js';
import { AT, OUT, FREEZE, HIT, BURST } from '../scenes/film.js';
import { FLY } from '../scenes/machine.js';
import { clamp, smooth } from './painter.js';
import { MGT, off, clock } from '../scenes/song-stop.js';
import SONG from '../data/song.json';
const LOOPS = { morning: 14, traffic: 14, wind: 7, engine: 2, engineTunnel: 2, edm: 3.75, lullaby: 9.6 },
  JOIN = 16.6,
  LONG = 38.4,
  LEAD = 0.15,
  TICK = 0.05,
  LAND = 4; // the band lands 4 s into the piece
const bytes = (u) =>
  fetch(u).then((r) => {
    if (!r.ok) throw new Error(u);
    return r.arrayBuffer();
  });
const zero = (b) => {
  const d = b.getChannelData(0),
    n = Math.floor(0.125 * b.sampleRate);
  let at = 0,
    pk = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(d[i]);
    if (a > pk) {
      pk = a;
      at = i;
    }
  }
  return pk > 0.3 ? at / b.sampleRate + LEAD - TICK : LEAD;
};

const M = AT.desk + FLY,
  CUES = [
    ['splash', AT.step, 0.9],
    ['bonk', AT.biscuit - 0.28, 0.9],
    ['plop', AT.biscuit + 0.75, 0.9],
    ['splash', AT.cricket + 0.1, 0.5, 0.7],
    ['bonk', AT.cricket + 0.3, 0.8, 1.5],
    ['bonk', AT.cricket + HIT, 1, 0.7],
    ['crash', AT.cricket + HIT + BURST, 1],
    ...[1.85, 2.15, 2.5, 2.85].map((t, i) => ['crash', AT.cricket + HIT + t + 0.95, 0.42, 1.15 + i * 0.08]),
    ['ding', M, 0.5, 0.6],
    ...[0, 1, 2, 3, 4].map((i) => ['ding', M + 2.1 + i * 0.17, 0.6, [1, 1.125, 1.25, 1.5, 1.667][i]]),
    ['no', M + 4.35, 0.7],
    ...[0, 1, 2, 3].map((i) => ['ding', M + 8.26 + i * 0.24, 0.7, [1, 1.25, 1.5, 2][i]]),
    ['ding', M + 9.4, 0.5, 0.75],
  ];
export function createSound() {
  let ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return { toggle: () => false, tap() {}, thaw() {}, freeze() {}, at() {}, rest() {}, close() {} };
  }
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 4;
  out.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(out);
  const buf = {},
    loops = {};
  let on = false,
    last = -1,
    music = [],
    playing = false,
    beat = 0;
  const decoded = Promise.all(
    Object.entries(A).map(async ([n, u]) => {
      try {
        buf[n] = await ctx.decodeAudioData(await bytes(u));
      } catch {}
    }),
  ).then(() => {
    for (const n in LOOPS)
      if (buf[n]) {
        const s = ctx.createBufferSource(),
          g = ctx.createGain();
        s.buffer = buf[n];
        s.loop = true;
        s.loopStart = 0.2;
        s.loopEnd = 0.2 + LOOPS[n];
        g.gain.value = 0;
        s.connect(g);
        g.connect(master);
        s.start(0, 0.2);
        loops[n] = { s, g };
      }
  });
  const shot = (n, g = 1, when = 0, dest = master, rate = 1) => {
    if (!buf[n]) return;
    const s = ctx.createBufferSource(),
      k = ctx.createGain();
    s.buffer = buf[n];
    s.playbackRate.value = rate;
    k.gain.value = g;
    s.connect(k);
    k.connect(dest);
    s.start(ctx.currentTime + when);
  };
  const vol = (n, v, k = 0.12) => {
      const l = loops[n];
      if (l) l.g.gain.setTargetAtTime(v, ctx.currentTime, k);
    },
    rate = (n, v) => {
      const l = loops[n];
      if (l) l.s.playbackRate.setTargetAtTime(v, ctx.currentTime, 0.09);
    };
  function stopMusic(tape) {
    const t = ctx.currentTime;
    for (const [s, g] of music)
      try {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value, t);
        if (tape) {
          s.playbackRate.setValueAtTime(1, t);
          s.playbackRate.linearRampToValueAtTime(0.08, t + 0.55);
          g.gain.linearRampToValueAtTime(0, t + 0.6);
          s.stop(t + 0.65);
        } else {
          g.gain.linearRampToValueAtTime(0, t + 0.08);
          s.stop(t + 0.1);
        }
      } catch {}
    music = [];
    playing = false;
  }
  function play(pos) {
    // pos: seconds into the piece
    if (!buf.thaw || !buf.loop) return;
    stopMusic();
    const at = ctx.currentTime + 0.02,
      zt = zero(buf.thaw),
      zl = zero(buf.loop);
    playing = true;
    const src = (b, g) => {
      const s = ctx.createBufferSource(),
        k = ctx.createGain();
      s.buffer = b;
      k.gain.value = g;
      s.connect(k);
      k.connect(master);
      music.push([s, k]);
      return s;
    };
    const l = src(buf.loop, 0.85);
    l.loop = true;
    l.loopStart = zl;
    l.loopEnd = zl + LONG;
    if (pos >= JOIN) l.start(at, zl + ((pos - JOIN) % LONG));
    else {
      const t = src(buf.thaw, 0.95);
      t.start(at, zt + pos);
      t.stop(at + JOIN - pos + 0.03);
      l.start(at + JOIN - pos, zl);
    }
  }
  let parts = null; // the four parts of the BeatMind song, started on the same instant
  const NAMES = ['pVocals', 'pDrums', 'pBass', 'pRest'];
  function song(level) {
    // level 0: fade out and forget
    if (!parts && level > 0 && NAMES.every((n) => buf[n])) {
      const at = ctx.currentTime + 0.03;
      parts = {
        at,
        g: NAMES.map((n, i) => {
          const x = ctx.createBufferSource(),
            g = ctx.createGain();
          x.buffer = buf[n];
          x.loop = true;
          x.loopStart = LEAD + 0.05;
          x.loopEnd = LEAD + 0.05 + SONG.loop;
          g.gain.value = off[i] ? 0 : level;
          x.connect(g);
          g.connect(master);
          x.start(at, LEAD + 0.05);
          return [x, g];
        }),
      };
    }
    if (!parts) return;
    const t = ctx.currentTime;
    if (level > 0) parts.g.forEach(([, g], i) => g.gain.setTargetAtTime(off[i] ? 0 : level, t, 0.03));
    else {
      for (const [x, g] of parts.g) {
        g.gain.setTargetAtTime(0, t, 0.22);
        x.stop(t + 1.4);
      }
      parts = null;
    }
  }
  let edmAt = 0;
  decoded.then(() => {
    edmAt = ctx.currentTime;
  });
  let away = false; // the visitor is below the film
  const seen = () => {
    if (document.hidden || away) ctx.suspend();
    else if (on) ctx.resume();
  };
  document.addEventListener('visibilitychange', seen);
  const passed = (T, x) => last < x && T >= x && T - last < 0.6;
  return {
    close() {
      document.removeEventListener('visibilitychange', seen);
      ctx.close().catch(() => {});
    },
    rest(now) {
      if (now === away) return;
      away = now;
      seen();
    },
    toggle() {
      on = !on;
      ctx.resume();
      master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.08);
      if (on)
        decoded.then(() => {
          const a = last;
          if (a > AT.ride + OUT - LAND && a < FREEZE) play(a - (AT.ride + OUT - LAND));
          else if (a > FREEZE + 1) play(a - FREEZE + 0.5);
        });
      else setTimeout(() => stopMusic(), 200);
      return on;
    },
    tap() {
      if (on) decoded.then(() => shot('ding', 0.7, 0, master, 1.5));
    },
    freeze() {
      if (!on) return;
      stopMusic(true);
      shot('stop', 0.8);
      beat = ctx.currentTime + 1.3;
    },
    thaw() {
      if (on) decoded.then(() => play(0.5));
    },
    at(T, id, s, { held }) {
      if (on && ctx.state === 'running') {
        const o = id === 'ride' ? s - OUT : -9,
          day = ['step', 'mg', 'run', 'dosa', 'church', 'biscuit', 'cricket', 'desk'].includes(id),
          after = T - FREEZE,
          go = id === 'light' && !held && after > 0 ? smooth(1.7, 3, after) : 0;
        const riding = id === 'ride' || id === 'highway',
          sp =
            id === 'ride'
              ? clamp((12 + 1.3 * Math.min(s, 9)) / 24)
              : id === 'highway'
                ? 1
                : id === 'light'
                  ? Math.max(1 - smooth(0, 2.4, s), go * 0.8)
                  : 0,
          start = id === 'leave' ? smooth(1.1, 1.35, s) : 0;
        vol(
          'morning',
          held ? 0 : id === 'open' ? 0.85 : day ? 0.3 : id === 'ride' && o > 0 ? 0.1 : 0,
          held ? 0.05 : 0.2,
        );
        vol(
          'traffic',
          held ? 0 : id === 'light' ? 0.8 : id === 'highway' ? 0.42 : id === 'ride' && o > 0 ? 0.3 : day ? 0.1 : 0,
          held ? 0.05 : 0.25,
        );
        vol('wind', held ? 0 : riding ? 0.16 + 0.34 * sp : go * 0.3, 0.2);
        const inside = id === 'leave' || (id === 'ride' && o < 0),
          en = held
            ? 0
            : riding
              ? 0.34
              : id === 'light'
                ? 0.16 + 0.3 * go + 0.16 * (1 - smooth(0, 2.4, s))
                : start * 0.34;
        vol('engine', inside ? 0 : en, held ? 0.04 : 0.07);
        vol('engineTunnel', inside ? en * 1.25 : 0, 0.07);
        const r = held
          ? 0.5
          : id === 'leave'
            ? 0.55 + 0.5 * Math.exp(-Math.max(0, s - 1.2) * 3)
            : 0.62 + 0.72 * sp + 0.1 * Math.sin(T * 1.1) * sp;
        rate('engine', r);
        rate('engineTunnel', r);
        const ps = clock.ps,
          st = id === 'mg' && ps >= MGT.stop && ps < MGT.go;
        vol('edm', id === 'mg' && !ps && s > 5.95 && s < 8.4 ? 0.62 : 0, 0.02);
        if (st) for (const n of ['morning', 'traffic']) vol(n, 0, 0.04);
        song(st && ps > MGT.stop + 0.4 ? (ps < MGT.broke ? 0.85 : 0.4) : 0);
        vol('lullaby', id === 'roof' && s > 2.2 ? 0.8 : 0, 0.3);
        if (id === 'roof' && playing) stopMusic();
        if (id === 'fly' || id === 'roof') {
          vol('traffic', id === 'fly' ? 0.7 * (1 - smooth(5, 7, s)) : 0.05, 0.3);
          vol('engine', 0);
          vol('wind', 0);
        }
        for (const [n, t, g, r] of CUES) if (passed(T, t)) shot(n, g, 0, master, r || 1);
        for (const n of ['step']) if (passed(T, AT[n])) shot('whip', 0.5, 0, master, 0.85 + 0.3 * Math.random());
        if (passed(T, AT.leave - 0.5)) shot('buckle', 0.8);
        if (passed(T, AT.leave - 0.2) || passed(T, AT.ride - 0.1)) shot('visor', 0.9);
        const m0 = AT.ride + OUT - LAND;
        if (T > m0 && T < FREEZE && !playing) play(T - m0);
        if (T < m0 - 1 && playing) stopMusic();
        if (held && ctx.currentTime > beat) {
          shot('heart', 0.75);
          beat = ctx.currentTime + 1.15;
        }
      }
      const live = on && ctx.state === 'running';
      clock.song = live && parts ? Math.max(0, ctx.currentTime - parts.at) : null;
      clock.edm = live && id === 'mg' ? ctx.currentTime - edmAt : null;
      if (!on && parts) song(0);
      last = T;
    },
  };
}
