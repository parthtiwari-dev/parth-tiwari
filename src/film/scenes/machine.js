// The machine on the wall over his desk. One ball is the fix: AI writes it, the tests say no, it goes round again, the tests say yes,
// and then it waits for a person. Every position is a pure function of s, so the ball also rolls backwards when you scroll up.
import { clamp, lerp, smooth } from '../engine/painter.js';
const arc = (a, b, h) => (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - h * 4 * k * (1 - k)];
const roll = (pts, pw = 1.35) => {
  const L = [0];
  for (let i = 1; i < pts.length; i++)
    L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return (k) => {
    const d = Math.pow(k, pw) * L.at(-1);
    let i = 1;
    while (i < L.length - 1 && L[i] < d) i++;
    const u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)];
  };
};
const LOOP = [1355, 293, 45],
  ring = (k) => {
    const a = lerp(2.75, 2.75 - Math.PI * 2 - 1.55, Math.pow(k, 0.92));
    return [LOOP[0] + LOOP[2] * Math.cos(a), LOOP[1] + (LOOP[2] + 2) * Math.sin(a)];
  };
const BARS = [
  [1107, 160, [1, 0.3, 0.42]],
  [1145, 167, [0.55, 0.3, 1]],
  [1183, 175, [1, 1, 1]],
  [1221, 181, [0.25, 0.42, 1]],
  [1258, 189, [0.15, 0.85, 0.45]],
];
const track2 = [
    [1074, 228],
    [1130, 236],
    [1190, 246],
    [1250, 255],
    [1290, 262],
  ],
  out = [
    [1368, 338],
    [1392, 342],
    [1408, 345],
  ];
const P0 = [803, 13],
  SEG = [
    // from, to, path
    [0, 0.55, arc([716, 104], P0, 8)],
    [0.55, 0.85, roll([P0, [803, 30], [806, 62], [822, 73]])],
    [
      0.85,
      1.85,
      roll([
        [822, 73],
        [850, 85],
        [890, 95],
        [930, 97],
        [965, 107],
        [1000, 119],
        [1044, 120],
      ]),
    ],
    [1.85, 2.1, arc([1044, 120], [BARS[0][0], BARS[0][1]], 14)],
    ...BARS.slice(1).map((b, i) => [2.1 + i * 0.17, 2.27 + i * 0.17, arc(BARS[i], b, 15)]),
    [2.78, 3.05, arc(BARS[4], [1292, 262], 16)],
    [
      3.05,
      3.15,
      roll([
        [1292, 262],
        [1313, 304],
      ]),
    ],
    [3.15, 4.1, ring],
    [4.1, 4.35, roll(out, 1)],
    [4.35, 5.25, arc(out[2], track2[0], 190)],
    [5.25, 6.05, roll(track2)],
    [
      6.05,
      6.15,
      roll([
        [1292, 262],
        [1313, 304],
      ]),
    ],
    [6.15, 7.05, ring],
    [7.05, 7.35, roll(out, 1)],
    [7.35, 7.7, arc(out[2], [1386, 407], -6)],
    [
      7.7,
      7.95,
      roll([
        [1386, 407],
        [1330, 422],
        [1296, 431],
      ]),
    ],
    [
      7.95,
      9.4,
      roll(
        [
          [1296, 431],
          [1267, 433],
          [1200, 442],
          [1100, 460],
          [1000, 478],
          [900, 494],
          [820, 499],
          [807, 500],
        ],
        1.15,
      ),
    ],
    [9.4, 1e9, () => [807, 500]],
  ];
export const ballAt = (s) => {
  for (const [a, b, f] of SEG) if (s < b) return f(clamp((s - a) / (b - a)));
  return [807, 500];
};
export const FLY = 1.5; // the ball crosses the room first; the machine's own clock starts when it lands in the funnel
export const PLACE = { x: 546, y: -320 }; // where the phone painting lies in the wide room
export function machineCam(env, s) {
  // where to look: the whole room, then along with the ball, close to the four songs, and the room again
  const m = s - FLY,
    [x, y] = ballAt(Math.max(0, m - 0.06)),
    near = smooth(-0.7, 0.5, m) * (1 - smooth(1.2, 3.2, m)),
    songs = smooth(7.4, 8.1, m) * (1 - smooth(9.2, 10.1, m)),
    room = 1 - smooth(-0.9, 0.2, m) + smooth(9.3, 10.6, m);
  if (env.tall) {
    let c = [1012, 330, 1.12];
    c = [lerp(c[0], x, near * 0.9), lerp(c[1], y + 60, near), lerp(c[2], 2.3, near)];
    c = [lerp(c[0], 1058, songs), lerp(c[1], 440, songs), lerp(c[2], 2.15, songs)];
    const r = clamp(room);
    return [lerp(c[0], 1016, r), lerp(c[1], 520, r), lerp(c[2], 1.02, r)];
  }
  let c = [1010, 360, 1.42];
  c = [lerp(c[0], x, near), lerp(c[1], y + 24, near), lerp(c[2], 3.4, near)];
  c = [lerp(c[0], 1058, songs), lerp(c[1], 440, songs), lerp(c[2], 3.0, songs)];
  const r = clamp(room);
  return [lerp(c[0], 836, r), lerp(c[1], 470, r), lerp(c[2], 1.02, r)];
}
// the ball in the air, from the hole towards the far wall: big and near, then small and there
export function flying(s, from) {
  const k = clamp(s / FLY),
    w = 0.14 / (1 - 0.86 * k * (2 - k) * 0.5 - 0.86 * k * 0.5),
    e = clamp((w - 0.14) / 0.86);
  return [
    lerp(from[0], P0[0], e),
    lerp(from[1], P0[1] - 6, e) - (from[2] || 80) * Math.sin(Math.PI * k) * (1 - e * 0.4),
    13.5 / w,
    e,
  ];
}
export const SONGS = [
  ['Lullaby', '#b9fff2', '#1c8f88', '#17556f'],
  ['Wedding', '#ffe0c4', '#d0603c', '#8e2f47'],
  ['Sad song', '#d6e2ff', '#4668cc', '#2a3a8a'],
  ['Birthday', '#fff0b8', '#c98a1c', '#8a4f1a'],
];
export function songSheet() {
  // what the four small screens show: always EDM at first, then what was asked for
  const c = document.createElement('canvas');
  c.width = 1216;
  c.height = 336;
  const g = c.getContext('2d');
  SONGS.forEach(([n, a, b, b2], i) => {
    for (const ok of [0, 1]) {
      const x = i * 304,
        y = ok * 168,
        l = g.createLinearGradient(x, y, x + 304, y + 168);
      l.addColorStop(0, ok ? b : '#d81b8c');
      l.addColorStop(1, ok ? b2 : '#3a2cff');
      g.fillStyle = l;
      g.fillRect(x, y, 304, 168);
      g.fillStyle = ok ? a : '#fff';
      for (let j = 0; j < 22; j++) {
        const h = ok ? 10 + 9 * Math.sin(j * 0.5 + i) : 12 + 34 * Math.abs(Math.sin(j * 2.1 + i));
        g.fillRect(x + 22 + j * 12, y + 132 - h / 2, 7, h);
      }
      g.fillStyle = '#fff';
      g.font = '700 38px Anek';
      g.fillText(n, x + 20, y + 46);
      g.fillStyle = ok ? a : '#ffd3f0';
      g.font = '700 34px Anek';
      g.fillText(ok ? 'is a ' + n.split(' ')[0].toLowerCase().replace('sad', 'sad song') : 'is EDM', x + 20, y + 88);
    }
  });
  return c;
}
export const SCREENS = [
  [928.7, 420],
  [1015.2, 409.2],
  [1101.4, 398.6],
  [1187.4, 387.4],
];
const RIGHT = [8.98, 8.74, 8.5, 8.26]; // when each song turns out right: as the ball rolls by underneath
const glow = (P, x, y, r, c, a) => P.img('glow', x - r, y - r, r * 2, r * 2, { tint: c, a, add: 1 });
export function machine(P, s0, now, from, rung = 0) {
  const air = s0 < FLY ? flying(s0, from) : null,
    s = Math.max(0, s0 - FLY);
  const [x, y] = ballAt(s),
    [x1, y1] = ballAt(s - 0.03),
    hit = (t, k = 6) => (s >= t ? Math.exp(-(s - t) * k) : 0);
  BARS.forEach(([bx, by, c], i) => {
    const e = hit(2.1 + i * 0.17, 5);
    if (e > 0.01) {
      glow(P, bx, by + 14, 46, c, 0.9 * e);
      glow(P, bx, by + 14, 22, [1, 1, 1], 0.7 * e);
    }
  });
  const no = hit(4.35, 1.6),
    yes = s > 7.35 ? 1 : 0,
    amber = s > 9.4 ? 0.65 + 0.35 * Math.sin((s - 9.4) * 5) : 0; // tests: red, then green
  if (no > 0.01) {
    glow(P, 1440, 375, 120, [1, 0.12, 0.08], no);
    glow(P, 1288, 381, 60, [1, 0.12, 0.08], 0.8 * no);
  }
  if (yes) {
    const e = 0.35 + 0.65 * hit(7.35, 1.5);
    glow(P, 1288, 381, 62, [0.12, 0.95, 0.4], e);
  }
  const nd =
    s < 4.35
      ? 6 * Math.sin(now * 3)
      : s < 7.35
        ? lerp(58, 10, smooth(4.9, 6.4, s)) + 14 * no * Math.sin(now * 40)
        : -58 * smooth(7.35, 7.5, s) + 8 * hit(7.35, 5) * Math.sin(now * 38);
  P.img('px', 1286.6, 368, 3, 20, { tint: [0.08, 0.07, 0.06], rot: nd, py: 1 });
  P.img('glow', 1284, 384, 9, 9, { tint: [0.05, 0.05, 0.05] });
  const lit = smooth(9.35, 9.45, s);
  if (lit) {
    glow(P, 741, 433.5, 74, [1, 0.62, 0.1], amber);
    glow(P, 741, 433.5, 26, [1, 0.85, 0.4], amber);
  }
  SCREENS.forEach(([sx, sy], i) => {
    const t = RIGHT[i],
      ok = s > t,
      e = hit(t, 3),
      w = 76 * (1 + 0.1 * e),
      h = 42 * (1 + 0.1 * e),
      bad = 1 + 0.25 * no;
    P.img('songs', sx - w / 2, sy - h / 2, w, h, {
      uv: [i / 4, ok ? 0.5 : 0, 0.25, 0.5],
      lod: -0.6,
      tint: ok ? [1, 1, 1] : [bad, 1, 1],
    });
    glow(
      P,
      sx,
      sy,
      62,
      ok ? [0.45, 1, 0.85] : [1, 0.15, 0.65],
      (ok ? 0.16 : 0.14 + 0.05 * Math.sin(now * 8 + i)) + 0.6 * e,
    );
  });
  const lift = 72 * smooth(0, 0.25, rung),
    q = rung > 0.3 ? 22 * Math.exp(-(rung - 0.3) * 1.6) * Math.sin((rung - 0.3) * 17) : 1.2 * Math.sin(now * 1.3);
  P.img('px', 792, 453, 6, 50, { tint: [0.8, 0.13, 0.11], rot: lift, py: 0 });
  P.img('glow', 789, 498, 12, 12, { tint: [0.9, 0.2, 0.16], rot: 0, a: lift ? 0 : 1 });
  P.stand('bell', 604, 540, 78, { rot: q, py: 0.05 });
  if (air) {
    const [ax, ay, r, e] = air;
    P.img('glow', ax - r * 1.1 + 26 * e, ay - r + 60 * (1 - e) + 26 * e, r * 2.3, r * 2.2, {
      tint: [0.25, 0.1, 0],
      a: 0.1 + 0.3 * e,
    });
    for (let i = 1; i < 6; i++) {
      const [a, b, q] = flying(s0 - i * 0.03, from);
      glow(P, a, b, q * 1.2, [1, 0.18, 0.1], 0.1 * (1 - i / 6));
    }
    P.img('ball', ax - r, ay - r, r * 2, r * 2, { rot: now * 540 });
    return;
  }
  // the ball: red like the one he hit
  const v = Math.hypot(x - x1, y - y1);
  P.img('glow', x - 15 + 9, y - 13 + 12, 32, 30, { tint: [0.25, 0.1, 0], a: 0.45 });
  if (v > 4)
    for (let i = 1; i < 7; i++) {
      const [a, b] = ballAt(s - i * 0.014);
      glow(P, a, b, 13, [1, 0.2, 0.12], 0.2 * (1 - i / 7));
    }
  P.img('ball', x - 13.5, y - 13.5, 27, 27, { rot: x * 4.2 });
}
