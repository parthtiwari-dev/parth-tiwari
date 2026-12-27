// The moments where the world stops. First one: MG Road, 7:20, BeatMind on a live screen.
// Everything on the big screen is drawn here, on a canvas, and pinned onto the painted screen by the painter.
import { clamp, lerp, smooth } from '../engine/painter.js';
import { MG } from '../script.js';
import SONG from '../data/song.json';

export const MGT = {
  stop: 4.4,
  broke: 8.8,
  built: 12.8,
  go: 16.8,
  len: 18.4,
  edge: [4.95, 8.8, 12.8, 16.8],
  hold: [
    [6.7, 8.3],
    [11.9, 12.35],
    [15.5, 16.6],
  ],
}; // hold: the page waits here for the visitor       // seconds inside the shot
export const PARTS = [
  ['Vocals', '#ff4b5c'],
  ['Drums', '#ffe2b0'],
  ['Bass', '#4b86ff'],
  ['The rest', '#2fd47e'],
]; // the parts BeatMind found in this song
export const off = PARTS.map(() => false);
export const SCREEN = {
  wide: [
    [842, 134],
    [1603.5, 80],
    [1604.5, 395],
    [842, 410],
  ],
  tall: [
    [44, 364],
    [894, 363],
    [895, 665],
    [43, 666],
  ],
};
export const LED = { w: 1280, h: 500 };

// how loud each part of the song is, 30 times a second, measured from BeatMind's own parts (tools/song.py)
export const clock = { song: null, edm: null }; // where the sound is, when it is on; the picture follows it
export const songNow = (now) => clock.song ?? now;
export const level = (p, t) => {
  const e = SONG.env[p],
    x = (((t % SONG.loop) + SONG.loop) % SONG.loop) * SONG.fps,
    i = x | 0;
  return lerp(e[i % e.length], e[(i + 1) % e.length], x - i) / 99;
};
export const kick = (t) => Math.exp(-(((clock.edm ?? t) / (60 / 128)) % 1) * 4.2); // the EDM version: four on the floor, always

export function drawScreen(c, live, now, ps) {
  // live: seconds on MG Road; ps: seconds inside the opened song, 0 when closed
  const s = ps;
  const g = c.getContext('2d'),
    W = LED.w,
    H = LED.h,
    txt = (t, x, y, z, col, o = {}) => {
      g.font = `${o.w || 800} ${z}px Anek`;
      g.fontStretch = o.st || 'condensed';
      g.letterSpacing = (o.ls ?? -0.03) * z + 'px';
      g.textAlign = o.a || 'left';
      g.fillStyle = col;
      g.fillText(t, x, y, o.max || W - 40);
    };
  g.globalAlpha = 1;
  g.fillStyle = '#070912';
  g.fillRect(0, 0, W, H);
  const split = smooth(MGT.stop + 0.2, MGT.stop + 1.3, s) * (1 - smooth(MGT.go + 0.1, MGT.go + 0.6, s)),
    broke = smooth(MGT.broke, MGT.broke + 0.5, s) * (1 - smooth(MGT.built, MGT.built + 0.4, s)),
    built = smooth(MGT.built, MGT.built + 0.5, s) * (1 - smooth(MGT.go, MGT.go + 0.4, s)),
    rows = split * (1 - broke) * (1 - built);
  if (split < 1) {
    // BeatMind's own launch screen, in three beats
    const A = 1 - split,
      one = 1 - smooth(2.5, 2.7, live),
      two = smooth(2.5, 2.7, live) * (1 - smooth(4.4, 4.6, live)),
      three = smooth(4.4, 4.6, live),
      bad = smooth(5.95, 6.0, live),
      k = bad * kick(now);
    if (one > 0) {
      g.globalAlpha = A * one;
      const l = g.createLinearGradient(0, 0, W, H);
      l.addColorStop(0, '#12183a');
      l.addColorStop(1, '#2a1650');
      g.fillStyle = l;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 80; i++) {
        const c = PARTS[i % 4][1],
          h = 40 + 190 * level(i % 4, now + i * 0.05);
        g.fillStyle = c + '55';
        g.fillRect(i * 16 + 4, H - h, 9, h);
      }
      txt('BeatMind', 46, 262, 268, '#fff');
      txt(MG.what, 54, 366, 66, '#ffe2b0', { w: 600, ls: -0.01 });
    }
    if (two > 0) {
      g.globalAlpha = A * two;
      g.fillStyle = '#0b1024';
      g.fillRect(0, 0, W, H);
      const n = Math.floor(200 * smooth(2.6, 3.9, live));
      for (let i = 0; i < 200; i++) {
        const x = 560 + (i % 20) * 34,
          y = 48 + ((i / 20) | 0) * 41,
          on = (i * 73) % 200 < n;
        g.fillStyle = on ? (i % 7 === 0 ? '#fff3cf' : '#ffc64a') : '#1b2140';
        g.fillRect(x, y, 24, 30);
      }
      txt('200+', 44, 262, 250, '#fff');
      txt(MG.people, 52, 352, 60, '#ffe2b0', { w: 600, ls: -0.01 });
    }
    if (three > 0) {
      g.globalAlpha = A * three;
      const l = g.createLinearGradient(0, 0, W, H);
      if (bad) {
        l.addColorStop(0, `rgb(${90 + 150 * k},16,${90 + 60 * k})`);
        l.addColorStop(1, `rgb(30,${30 + 20 * k},${130 + 120 * k})`);
      } else {
        l.addColorStop(0, '#16204a');
        l.addColorStop(1, '#0e1430');
      }
      g.fillStyle = l;
      g.fillRect(0, 0, W, H);
      const t = MG.ask.slice(0, Math.floor(clamp((live - 4.7) / 0.8) * MG.ask.length));
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.beginPath();
      g.roundRect(44, 40, 1192, 124, 28);
      g.fill();
      txt(t, 80, 126, 74, '#fff', { w: 600, ls: -0.01 });
      if (bad) {
        for (let x = 0; x < 40; x++) {
          const h = (70 + 210 * Math.abs(Math.sin(x * 1.7 + Math.floor(now * 4.266) * 2.1))) * (0.35 + 0.65 * k);
          g.fillStyle = 'rgba(255,255,255,.16)';
          g.fillRect(x * 32 + 5, H - h, 22, h);
        }
        txt('EDM', 50, 456, 340 + 26 * k, '#fff', { ls: -0.02 });
      } else txt(MG.making, 60, 330, 96, '#9fb0e6', { w: 700 });
    }
  }
  if (rows > 0.01) {
    g.globalAlpha = rows;
    const n4 = PARTS.length,
      lh = H / n4;
    PARTS.forEach(([n, col], p) => {
      const y = lh * p,
        open = smooth(0.1 * p, 0.5 + 0.1 * p, clamp((s - MGT.stop - 0.2) / 1.5)),
        dead = off[p];
      g.fillStyle = dead ? '#0d101c' : '#10142a';
      g.fillRect(0, y + 3, W * open, lh - 6);
      g.fillStyle = dead ? '#3a4157' : col;
      g.fillRect(0, y + 3, 14, lh - 6);
      txt(n, 44, y + lh * 0.62, 64, dead ? '#5d6681' : '#fff', { w: 700, st: 'semi-condensed', ls: -0.01 });
      for (let i = 0; i < 74; i++) {
        const t = songNow(now) + (i - 22) * 0.085,
          v = level(p, t),
          h = Math.max(5, (lh - 24) * v),
          x = 330 + i * 13;
        if (x > W * open) break;
        g.fillStyle = dead ? '#2a3045' : i < 22 ? col : col + (Math.abs(i - 22) < 1 ? 'ff' : '66');
        g.fillRect(x, y + lh / 2 - (dead ? 3 : h / 2), 8, dead ? 6 : h);
      }
      if (dead) txt('off', W - 34, y + lh * 0.64, 46, '#5d6681', { a: 'right', w: 600 });
    });
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.fillRect(330 + 22 * 13 + 2, 0, 4, H);
  }
  if (broke > 0.01) {
    g.globalAlpha = broke;
    const k = clamp((s - MGT.broke - 0.5) / 2.2),
      sec = Math.min(60, 60 * k * 1.0);
    const bar = (y, name, total, col) => {
      const v = Math.min(sec, total);
      g.fillStyle = '#171c33';
      g.fillRect(56, y, W - 112, 96);
      g.fillStyle = col;
      g.fillRect(56, y, ((W - 112) * v) / 60, 96);
      txt(name, 56, y - 22, 50, '#fff', { w: 600, ls: -0.01 });
      txt(
        v >= total ? MG.time[total === 60 ? 0 : 1] : Math.round(v) + ' s',
        W - 56,
        y - 22,
        62,
        v >= total ? col : '#fff',
        { a: 'right' },
      );
    };
    bar(112, MG.before, 60, '#8791ad');
    bar(346, MG.after, 23, '#2fd47e');
  }
  if (built > 0.01) {
    // one lit window for every person who signed up
    g.globalAlpha = built;
    const n = Math.floor(200 * smooth(MGT.built + 0.3, MGT.built + 2.6, s));
    for (let i = 0; i < 200; i++) {
      const x = 548 + (i % 20) * 34,
        y = 48 + ((i / 20) | 0) * 41,
        on = (i * 73) % 200 < n;
      g.fillStyle = on ? (i % 7 === 0 ? '#fff3cf' : '#ffc64a') : '#171c33';
      g.fillRect(x, y, 24, 30);
    }
    txt('200+', 44, 262, 250, '#fff');
    txt(MG.people, 52, 352, 58, '#ffe2b0', { w: 600, ls: -0.01 });
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.13)';
  for (let y = 0; y < H; y += 5) g.fillRect(0, y, W, 1.4); // the grid of a street screen
}
