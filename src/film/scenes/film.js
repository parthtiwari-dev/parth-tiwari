// The film. Every shot is a pure function of its own seconds, so scrolling back, pausing and jumping all just work.
import { clamp, lerp, smooth, rng, square, through } from '../engine/painter.js';
import { MGT, PARTS, SCREEN, LED, off, level, songNow, kick, drawScreen } from './song-stop.js';
import { parking } from './billboards.js';
import SH from '../data/shards.json';
import { machine, machineCam, FLY, SCREENS, PLACE as ROOM } from './machine.js';

export const SHOTS = [
  { id: 'open', len: 10.5 },
  { id: 'step', len: 1.25 }, // his shoe lands in a puddle, and the next street lies in it
  { id: 'mg', len: 8.6 }, // the launch screen on MG Road: BeatMind. It only stops if the visitor takes the song apart
  { id: 'run', len: 2.9 },
  { id: 'dosa', len: 7.6 },
  { id: 'church', len: 4.4 },
  { id: 'biscuit', len: 3.4 },
  { id: 'cricket', len: 7.2 }, // the ball breaks the wall, his name falls down, the camera goes through the hole
  { id: 'desk', len: 14.0 }, // the ball runs through the machine; morning turns into evening
  { id: 'leave', len: 2.3 },
  { id: 'ride', len: 8.8 }, // the visor opens onto the trees
  { id: 'highway', len: 18.2 }, // one board at a time
  { id: 'light', len: 13.6 }, // red light: the city waits for one yes
  { id: 'fly', len: 7.4 }, // stuck, and the day turns into night
  { id: 'roof', len: 10 }, // midnight
];
export const AT = {};
let end = 0;
for (const s of SHOTS) {
  AT[s.id] = end;
  s.at = end;
  end += s.len;
}
export const LENGTH = end;
export const OUT = 0,
  TUN = 6.2; // the ride starts where the old underpass ended; TUN keeps its own clock running
// How each scene hands over to the next: which way (see MIX_FS), seconds before and after the cut
export const TR = {
  mg: [1, 0.45, 1.15, [0.46, 0.24, 0.3, 1]],
  run: [9, 0.55, 0.55],
  dosa: [3, 0.55, 0.45, [0, 0.1, 0.05, -1]],
  church: [4, 0.35, 0.65],
  biscuit: [5, 0.3, 0.55],
  cricket: [6, 0.3, 0.75],
  leave: [7, 0.55, 0.15],
  ride: [7.2, 0.1, 0.5],
  highway: [3, 0.5, 0.4, [0, -0.08, 0.045, 1]],
  light: [8, 0.9, 0.35, [0.5, 0.56, 0, 0]],
  fly: [9, 1.0, 0.7],
  roof: [10, 0.9, 1.0],
};
export const ASK = AT.dosa + 5.9; // the page waits here for the visitor to delete the line
export const FREEZE = AT.light + 8.2,
  HOLD = 9; // the world stops and waits for a yes; after HOLD seconds Parth says it
export const shotAt = (T) => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (T >= SHOTS[i].at) return SHOTS[i];
  return SHOTS[0];
};

const sq = (v) => v * v,
  TAU = Math.PI * 2;
export function cover(env, pw, ph, fx, fy, zoom = 1) {
  // the part of a painting that fills the window, focus kept inside
  const k = Math.max(env.W / pw, env.H / ph) * zoom,
    w = env.W / k,
    h = env.H / k;
  return { x: clamp(fx - w / 2, 0, pw - w), y: clamp(fy - h / 2, 0, ph - h), w, h };
}

// ---- petals: the same few painted petals, falling on their own paths
const R = rng(11),
  PETALS = Array.from({ length: 64 }, () => ({ x: R(), y: R(), s: R(), k: R(), c: (R() * 12) | 0, w: R() }));
function petals(P, view, t, n, { size = 26, wind = -30, fall = 46, a = 1, near = 0.15 } = {}) {
  for (let i = 0; i < n; i++) {
    const p = PETALS[i],
      big = p.s > 1 - near,
      h = (size * (big ? 2.6 : 0.55 + p.s * 0.8) * view.h) / 941,
      sp = big ? 1.9 : 0.6 + p.k * 0.7;
    const X = p.x * 1.4 - 0.2 + (wind * sp * t + 34 * Math.sin(t * (0.7 + p.w) + p.k * 9)) / 900,
      Y = p.y * 1.3 - 0.15 + (fall * sp * t) / 900;
    const x = view.x + ((((X % 1.4) + 1.4) % 1.4) - 0.2) * view.w,
      y = view.y + ((((Y % 1.3) + 1.3) % 1.3) - 0.15) * view.h;
    P.img('petals', x, y, h * 1.2, h, {
      uv: [(p.c % 4) / 4, ((p.c / 4) | 0) / 3, 0.25, 1 / 3],
      rot: p.k * 360 + t * (60 + 90 * p.w) * (p.k > 0.5 ? 1 : -1),
      a: a * (big ? 0.8 : 1),
      lod: big ? 2 : 0,
    });
  }
}
const cutIn = (id, s, k) => (TR[id] ? 0 : Math.exp(-Math.max(0, s) / k)); // a hard cut flashes; a handover does not
const glow = (P, x, y, r, c, a = 1) => P.img('glow', x - r, y - r, r * 2, r * 2, { tint: c, a, add: 1 });

// ---- 1. seven in the morning
function open(P, s, now, env) {
  const tall = env.tall,
    tex = tall ? 'openTall' : 'openWide',
    w = tall ? 941 : 1672,
    h = tall ? 1672 : 941;
  const v = cover(env, w, h, tall ? 470 : w * 0.5, tall ? 900 : h * 0.5, 1 + 0.055 * smooth(0, 10.5, s));
  P.begin(v);
  P.back({ tex, life: [2.6, tall ? 1050 : 620, now, 0] });
  if (P.tex.kite && !tall)
    kite(
      P,
      v.x + v.w * (tall ? 0.74 : 0.665) + v.w * 0.055 * Math.sin(now * 0.22),
      v.y + v.h * (tall ? 0.255 : 0.125) + v.h * 0.018 * Math.cos(now * 0.22),
      tall ? 84 : 78,
      now,
    );
  petals(P, v, now, tall ? 16 : 22, { size: 20, wind: -14, fall: 34 });
  P.end({ glow: 0.55, vignette: 0.18, exposure: 1 + 0.02 * Math.sin(now * 0.7) });
}
function step(P, s, now, env) {
  const k = clamp(s / 1.25),
    hit = Math.exp(-s * 7),
    v = cover(env, 1672, 941, env.tall ? lerp(1010, 800, smooth(0.1, 1.2, s)) : 836, 470, 1.04 + 0.1 * k);
  v.x += hit * 7 * Math.sin(now * 88);
  v.y += hit * 9 * Math.cos(now * 73);
  P.begin(v);
  P.back({ tex: 'step', life: [0.8, 300, now, 0] });
  for (const p of DROPS) {
    const f = clamp(s / (0.45 + p.c * 0.7));
    if (f >= 1) continue;
    const an = lerp(-2.7, -0.35, p.a),
      sp = 190 + 420 * p.b,
      X = 890 + Math.cos(an) * sp * f * 1.2,
      Y = 590 + Math.sin(an) * sp * f + 520 * f * f,
      r = 3 + 9 * p.d;
    P.img('glow', X - r, Y - r, r * 2, r * 2.4, { tint: [1, 0.97, 0.9], a: 0.9 * (1 - f) });
    P.img('glow', X - r * 0.4, Y - r * 0.5, r * 0.8, r * 0.8, { add: 1, a: 1 - f });
  }
  petals(P, v, now, 8, { size: 22, wind: -30, fall: 40 });
  P.end({ glow: 0.5, vignette: 0.22, zoomBlur: 0.3 * Math.exp(-s / 0.08) });
}

// ---- 2. the day, fast forward
const DAY = {
  // where to look: laptop from a to b, phone from ta to tb, zoom from z0 to z1
  run: { a: 800, b: 860, ta: 690, tb: 1010, z0: 1.03, z1: 1.1 },
  dosa: { a: 850, b: 862, ta: 850, tb: 850, z0: 1.02, z1: 1.26, fy: 0.36 },
  church: { a: 820, b: 900, ta: 810, tb: 880, z0: 1.02, z1: 1.14, fy: 0.42, xa: 0.46, xb: 0.58 },
  biscuit: { a: 819, b: 819, ta: 819, tb: 819, z0: 1.02, z1: 1.22 },
};
function day(id) {
  return (P, s, now, env) => {
    const d = DAY[id],
      L = SHOTS.find((q) => q.id === id).len,
      k = s / L,
      e = 1 - Math.pow(1 - clamp(k), 2.2),
      own = env.tall && P.tex[id + 'Tall'],
      z = own ? lerp(1.0, d.zt || 1.06, clamp(k)) : lerp(d.z0, d.z1, e);
    const shake = id === 'biscuit' ? 3.2 * Math.exp(-sq((s - 1.2) / 0.16)) : 0;
    const t = own || P.tex[id] || { w: 1672, h: 941 },
      v = own
        ? cover(env, t.w, t.h, t.w * lerp(d.xa || 0.5, d.xb || 0.5, smooth(0, 1, k)), t.h * (d.yt || 0.5), z)
        : cover(
            env,
            t.w,
            t.h,
            ((env.tall ? lerp(d.ta, d.tb, smooth(0.1, 0.8, k)) : lerp(d.a, d.b, k)) * t.w) / 1672,
            t.h * lerp(0.5, d.fy || 0.5, e),
            z,
          );
    v.x += shake * Math.sin(now * 90);
    v.y += shake * Math.cos(now * 71);
    P.begin(v);
    P.back({ tex: own ? id + 'Tall' : id, life: [1.6, own ? t.h * 0.45 : 420, now, 0] });
    if (id === 'run' && P.tex.uncle) {
      // he overtakes, comes closer and closer, and fills the picture
      const u = P.tex.uncle;
      if (own) {
        const k = clamp((s - 1.7) / 1.75),
          e = k * k,
          q = lerp(0.62, 0.74, smooth(0, 2, s)) * Math.exp(1.55 * e),
          hop = Math.abs(Math.sin(now * 7.2)) * 8 * q,
          X = lerp(700, 470, smooth(0.2, 1, k)) - 1150 * e * e,
          Y = lerp(620, 900, e);
        P.img('uncle', X - 1010 * q, Y - lerp(330, 480, e) * q - hop, 1672 * q, (1672 * q * u.h) / u.w, {
          haze: k ? 0 : 0.06,
          lod: -0.3,
        });
      }
      const k = clamp((s - 1.75) / 1.8),
        e = k * k,
        q = lerp(0.8, 1.02, smooth(0, 1.6, s)) * Math.exp(1.45 * e),
        hop = Math.abs(Math.sin(now * 7.2)) * 9 * q,
        X = lerp(852, 1010, k * 0.4) + (v.x - v.w * 0.62 - 852) * e * 1.05,
        Y = lerp(330, 560, e);
      if (!own)
        P.img(
          'uncle',
          X - 1010 * q + (1 - e) * 158 * q,
          Y - lerp(330, 480, e) * q - hop,
          1672 * q,
          (1672 * q * u.h) / u.w,
          { haze: k ? 0 : 0.1 * (1.1 - q), lod: -0.3 },
        );
    }
    if (id === 'run' || id === 'church') petals(P, v, now * (id === 'church' ? 0.6 : 1.6), 10, { size: 16 });
    const cut = cutIn(id, s, 0.085);
    P.end({
      zoomBlur: 0.42 * cut,
      white: 0.55 * cutIn(id, s, 0.05),
      glow: 0.5,
      vignette: 0.26,
      grey: id === 'church' ? 0.1 : 0,
    });
  };
}

// ---- MG Road: he runs past a live screen, the world stops, the song on it comes apart
const led = document.createElement('canvas');
led.width = LED.w;
led.height = LED.h;
const wet = document.createElement('canvas');
wet.width = 320;
wet.height = 125;
const soft = wet.getContext('2d').createLinearGradient(0, 0, 320, 0);
for (const [x, a] of [
  [0, 0],
  [0.16, 1],
  [0.84, 1],
  [1, 0],
])
  soft.addColorStop(x, `rgba(0,0,0,${a})`); // the reflection has no hard sides
export function mgView(env, s) {
  const ps = env.peel ? env.peel.t : 0,
    tall = env.tall,
    q = tall && SCREEN.tall ? SCREEN.tall : SCREEN.wide,
    near = smooth(MGT.stop - 0.3, MGT.stop + 1.5, ps) * (1 - smooth(MGT.go, MGT.go + 0.9, ps)),
    run = clamp(s / 8.6),
    w = tall ? 941 : 1672,
    h = tall ? 1672 : 941;
  const v =
    tall && SCREEN.tall
      ? cover(env, w, h, 470, lerp(836, 800, near), lerp(1.02 + 0.05 * run, 1.03, near))
      : tall
        ? cover(env, 1672, 941, lerp(720 + 130 * run, 1223, near), lerp(470, 430, near), 1)
        : cover(env, w, h, lerp(790 + 60 * run, 955, near), lerp(470, 400, near), lerp(1.02 + 0.1 * run, 1.17, near));
  if (tall && SCREEN.tall) {
    const l = Math.max(q[0][0], v.x + v.w * 0.03),
      r = Math.min(q[1][0], v.x + v.w * 0.97);
    return {
      v,
      m: square([
        [l, q[0][1]],
        [r, q[1][1]],
        [r, q[2][1]],
        [l, q[3][1]],
      ]),
      near,
      tall: true,
    };
  }
  return { v, m: square(q), near, tall: tall && !!SCREEN.tall };
}
function mg(P, s, now, env) {
  const { v, m, near, tall } = mgView(env, s),
    bob = 1 - near,
    ps = env.peel ? env.peel.t : 0,
    st = smooth(MGT.stop - 0.05, MGT.stop + 0.35, ps) * (1 - smooth(MGT.go, MGT.go + 0.5, ps)),
    k = kick(now),
    party = smooth(5.9, 6.0, s);
  v.y += Math.abs(Math.sin(now * 8.4)) * 5 * bob;
  v.x += Math.sin(now * 4.2) * 3 * bob;
  P.begin(v);
  P.back({
    tex: tall ? 'mgTall' : 'mgWide',
    life: [1.6 * (1 - st), tall ? 900 : 430, st > 0.5 ? 0 : now, 0],
    go: [0, 0, 1, 1 - 0.26 * st],
  });
  if (st > 0) P.img('px', v.x, v.y, v.w, v.h, { tint: [0.03, 0.06, 0.22], a: 0.14 * st });
  drawScreen(led, s, now, ps);
  P.upload('led', led);
  {
    const g = wet.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, 320, 125);
    g.drawImage(led, 0, 0, 320, 125);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = soft;
    g.fillRect(0, 0, 320, 125);
    P.upload('wet', wet);
  }
  P.warp('led', null, { m, lod: -0.4 });
  // the screen lights the wet road: a mirror of it, and one pool of light for every part that is on
  const [ax, ay] = through(m, 0, 1),
    [bx] = through(m, 1, 1),
    sw = bx - ax,
    road = tall ? 1010 : 556,
    sh = tall ? 520 : 400;
  P.img('wet', ax, road, sw, sh, {
    vflip: true,
    add: 1,
    a: lerp(0.16 + 0.22 * k, 0.85, st),
    lod: 1,
    fade: [1, 0, 0.09, now * 0.35],
    box: [-1e6, road, 1e6, 1e6],
  });
  const split = smooth(MGT.stop + 0.4, MGT.stop + 1.6, ps) * st;
  if (split < 1 && party > 0)
    for (const [dx, c] of [
      [0.2, [1, 0.1, 0.55]],
      [0.8, [0.16, 0.28, 1]],
    ])
      glow(P, ax + sw * dx, road + 60, sw * 0.62, c, (0.1 + 0.34 * k) * party * (1 - split) * (1 - st * 0.3));
  PARTS.forEach(([, col], p) => {
    const e = off[p] ? 0 : level(p, songNow(now)),
      c = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16) / 255),
      x = lerp(tall ? 90 : 300, tall ? 850 : 1580, (p + 0.5) / PARTS.length),
      w = tall ? 140 : 230;
    if (split * e > 0.01) {
      P.img('glow', x - w, road - 20, w * 2, sh * 1.35, { tint: c, add: 1, a: split * (0.12 + 0.8 * e) });
      P.img('glow', x - w * 0.34, road + 10, w * 0.68, sh * 1.2, { tint: c, add: 1, a: split * 0.95 * e });
    }
  });
  petals(P, v, st > 0.5 ? 3.1 : now, tall ? 14 : 20, { size: 18, wind: -20, fall: 40 });
  P.end({ glow: 0.62, vignette: 0.22 + 0.1 * st });
}

// ---- Indiranagar: one big shot, his own name comes off the wall, and behind the wall is his desk
export const HIT = 1.7,
  BURST = 0.62; // the ball hits, drills itself in for a moment, then the letter bursts
const HOLE = { x: 640, y: 318 },
  RAW = 1350,
  FALL = [1.85, BURST, 2.15, 2.5, 2.85]; // when each letter lets go, after the hit
const SHARD = SH.s.map((q) => {
  const near = Math.hypot(q[1] + q[3] / 2 - HOLE.x, q[2] + q[4] / 2 - HOLE.y);
  return {
    l: q[0],
    x: q[1],
    y: q[2],
    w: q[3],
    h: q[4],
    uv: [q[5] / SH.w, q[6] / SH.h, q[3] / SH.w, q[4] / SH.h],
    near,
    a: R(),
    b: R(),
    c: R(),
  };
});
function piece(q, t, FLOOR) {
  // where a piece is, t seconds after its letter let go. No memory, so it also falls upwards when you scroll back
  const A = q.l === 1,
    L = SH.letters[q.l],
    swing = 0.62,
    late = A ? q.near / 900 + q.a * 0.1 : swing + q.b * 0.1;
  let cx = q.x + q.w / 2,
    cy = q.y + q.h / 2,
    r = 0;
  if (!A) {
    const k = clamp(t / swing),
      an = (q.l % 2 ? 1 : -1) * 0.24 * k * k,
      px = q.l % 2 ? L[0] + L[2] : L[0],
      py = L[1],
      dx = cx - px,
      dy = cy - py;
    cx = px + dx * Math.cos(an) - dy * Math.sin(an);
    cy = py + dx * Math.sin(an) + dy * Math.cos(an) + 26 * k * k;
    r = an * 57.3;
  }
  const u = t - late;
  if (u <= 0) return { cx, cy, r, z: 1 };
  const burst = A ? Math.exp(-q.near / 70) : 0,
    vx = A ? (cx - HOLE.x) * (0.9 + 2.4 * burst) : (q.a - 0.5) * 90,
    vy = A ? -260 * burst - 40 * q.c : 40,
    ground = FLOOR - q.h * 0.3 + q.c * 16,
    dy = Math.max(1, ground - cy),
    t1 = (-vy + Math.sqrt(vy * vy + 2 * RAW * dy)) / RAW,
    v1 = (vy + RAW * t1) * 0.26,
    t2 = (2 * v1) / RAW,
    spin = (q.b - 0.5) * (A ? 420 : 260);
  if (u < t1)
    return {
      cx: cx + vx * u,
      cy: cy + vy * u + 0.5 * RAW * u * u,
      r: r + spin * u,
      z: 1 + 0.1 * Math.sin((3.14 * u) / t1),
    };
  const w = Math.min(u - t1, t2),
    rest = r + spin * t1 + spin * 0.35 * w;
  return { cx: cx + vx * t1 + vx * 0.4 * w, cy: ground - v1 * w + 0.5 * RAW * w * w, r: rest, z: 1, hit: u - t1 };
}
const WALL = {
  wide: {
    kx: 1,
    ky: 1,
    ox: 0,
    oy: 0,
    floor: 716,
    hole: 290,
    tex: 'lane',
    front: 'laneFront',
    w: 1672,
    h: 941,
    bat: [326, 372],
    from: [836, 470],
  },
  tall: {
    kx: 0.525,
    ky: 0.86,
    ox: 84 - 146 * 0.525,
    oy: 392 - 225 * 0.86,
    floor: 1098,
    hole: 236,
    tex: 'laneTall',
    front: 'laneTallFront',
    w: 941,
    h: 1672,
    bat: [150, 770],
    from: [1016, 520],
  },
};
const wallOf = (P, env) => (env.tall && P.tex.laneTall ? WALL.tall : WALL.wide);
export function roomView(P, env, s) {
  const own = env.tall && P.tex.deskTall,
    [x, y, z] = machineCam(env, s);
  if (!own) return cover(env, 1672, 941, x, y, z);
  const v = cover(env, 941, 1670, x - ROOM.x, y - ROOM.y, z);
  return { ...v, x: v.x + ROOM.x, y: v.y + ROOM.y };
}
function roomPlate(P, env, X, Y, k, o = {}) {
  if (env.tall && P.tex.deskTall) P.img('deskTall', X + ROOM.x * k, Y + ROOM.y * k, 941 * k, 1670 * k, o);
  else P.img('desk', X, Y, 1672 * k, 941 * k, o);
}
function roomExtras(P, X, Y, k, box, a) {
  SCREENS.forEach(([x, y], i) =>
    P.img('songs', X + (x - 38) * k, Y + (y - 21) * k, 76 * k, 42 * k, { uv: [i / 4, 0, 0.25, 0.5], box, a }),
  );
  P.img('bell', X + (604 - 33) * k, Y + (540 - 78) * k, 67 * k, 78 * k, { box, a });
}
function cricket(P, s, now, env) {
  const G = wallOf(P, env),
    own = G !== WALL.wide,
    hx = G.ox + HOLE.x * G.kx,
    hy = G.oy + HOLE.y * G.ky,
    hit = s - HIT,
    open = hit - BURST,
    go = smooth(4.7, 7.2, s),
    sh =
      (hit > 0 ? 7 * Math.exp(-hit * 8) : 0) +
      (hit > 0.1 && open < 0 ? 1.6 : 0) +
      (open > 0 ? 13 * Math.exp(-open * 6) : 0);
  const v0 = own
    ? cover(env, 941, 1672, 450, 800, lerp(1.0, 1.03, clamp(s / 4)))
    : cover(
        env,
        1672,
        941,
        env.tall
          ? lerp(372, 640, smooth(0.35, HIT + 0.05, s)) +
              260 * smooth(HIT + 1.2, HIT + 2.6, s) -
              260 * smooth(4.0, 5.0, s)
          : 836,
        470,
        lerp(1.02, 1.07, clamp(s / 4)),
      );
  const D = roomView(P, env, 0),
    Hw = own ? 116 : env.tall ? 58 : 287,
    wider = 1 + 1.25 * smooth(0.42, 0.95, go),
    H = { x: hx - Hw / 2, y: hy - (Hw * env.H) / env.W / 2, w: Hw },
    e = go * go * (3 - 2 * go) * 0.5 + go * 0.5,
    w = Math.exp(lerp(Math.log(v0.w), Math.log(Hw), e)),
    h = (w * v0.h) / v0.w,
    m = clamp((v0.w - w) / (v0.w - Hw));
  const v = { x: lerp(v0.x, H.x, m), y: lerp(v0.y, H.y, m), w, h };
  v.x += (sh * Math.sin(now * 80) * w) / 1672;
  v.y += (sh * Math.cos(now * 67) * w) / 1672;
  P.begin(v);
  P.back({ tex: G.tex, life: [1.4, own ? 420 : 190, now, 0] });
  const [bx0, by0, bx1, by1] = SH.box,
    B = (q) => [(q[0] - bx0) / (bx1 - bx0), (q[1] - by0) / (by1 - by0), q[2] / (bx1 - bx0), q[3] / (by1 - by0)],
    k = Hw / D.w,
    RX = H.x - D.x * k,
    RY = H.y - D.y * k,
    R0 = G.hole / 290;
  if (open > 0) {
    // behind the wall: his whole room, with the machine on the far side, and the ball already on its way there
    const ho = G.hole * (0.55 + 0.45 * smooth(0, 0.12, open)) * wider;
    P.img('hole', hx - ho / 2, hy - ho / 2, ho, ho, { a: smooth(0, 0.04, open) });
    const c = 92 * R0 * wider;
    roomPlate(P, env, RX, RY, k, { a: smooth(0.0, 0.1, open), box: [hx - c, hy - c, hx + c, hy + c], lod: 0.2 });
    roomExtras(P, RX, RY, k, [hx - c, hy - c, hx + c, hy + c], smooth(0, 0.1, open));
    P.img('holeRim', hx - ho / 2, hy - ho / 2, ho, ho, { a: smooth(0, 0.04, open) });
    glow(P, hx, hy, 200 * R0, [1, 0.74, 0.3], 0.3 * smooth(0, 0.3, open) * (1 - go));
    const fx = RX + G.from[0] * k,
      fy = RY + G.from[1] * k,
      q = 1 - Math.pow(1 - clamp(open / 2.6), 3),
      r = lerp(23 * R0, 96.4 * k, q),
      x = lerp(hx, fx, q),
      y = lerp(hy, fy, q) - 14 * R0 * Math.sin(q * 3.14);
    P.img('ball', x - r, y - r, r * 2, r * 2, { rot: now * lerp(1400, 540, q) });
  }
  const at = (x, y) => [G.ox + x * G.kx, G.oy + y * G.ky],
    ground = G.oy + G.floor * G.ky;
  SH.letters.forEach((L, i) => {
    const t = hit - FALL[i];
    if (t < 0) {
      const [x, y] = at(L[0], L[1]);
      P.img('nameInk', x, y, L[2] * G.kx, L[3] * G.ky, { uv: B(L) });
    }
  });
  if (hit > 0 && open < 0)
    for (const q of SHARD)
      if (q.l === 1 && q.near < 330 * smooth(0, BURST * 0.9, hit)) {
        const [x, y] = at(q.x, q.y),
          j = 1.6 * smooth(0.1, BURST, hit);
        P.img(
          'shards',
          x + j * Math.sin(now * 60 + q.a * 9),
          y + j * Math.cos(now * 53 + q.b * 9),
          q.w * G.kx,
          q.h * G.ky,
          { uv: q.uv },
        );
      }
  for (const q of SHARD) {
    const t = hit - FALL[q.l];
    if (t < 0) continue;
    const p = piece(q, t, G.floor),
      w = q.w * p.z * G.kx,
      h = q.h * p.z * G.ky,
      [cx, cy] = at(p.cx, p.cy);
    P.img('shards', cx - w / 2 + 7, cy - h / 2 + 9, w, h, { uv: q.uv, rot: p.r, tint: [0, 0, 0], a: 0.26, lod: 1.5 });
    P.img('shards', cx - w / 2, cy - h / 2, w, h, { uv: q.uv, rot: p.r });
    if (p.hit !== undefined && p.hit < 0.9 && q.c > 0.35) {
      const f = p.hit / 0.9,
        r = 26 + 74 * f;
      P.img('glow', cx - r, ground + 10 - r * 0.8 - 20 * f, r * 2, r * 1.3, {
        tint: [1, 0.86, 0.55],
        a: 0.34 * (1 - f),
      });
    }
  }
  P.img(G.front, 0, 0, G.w, G.h, {});
  const r1 = 23 * R0;
  if (hit < 0 && s > 0.3) {
    // the ball: you can follow it all the way
    const path = (q) => [lerp(G.bat[0], hx, q), lerp(G.bat[1], hy, q) - (own ? 120 : 96) * Math.sin(q * 3.14)],
      k = clamp((s - 0.3) / (HIT - 0.3)),
      r = lerp(r1 * 2.2, r1, k);
    for (let i = 1; i < 9; i++) {
      const [x, y] = path(clamp((s - 0.3 - i * 0.035) / (HIT - 0.3)));
      glow(P, x, y, r * 1.35, [1, 0.16, 0.12], 0.17 * (1 - i / 9));
    }
    const [x, y] = path(k);
    P.img('glow', x - r + 16 * k, y - r + 20, r * 2.2, r * 2, { tint: [0.25, 0.14, 0], a: 0.16 + 0.24 * k });
    P.img('ball', x - r, y - r, r * 2, r * 2, { rot: now * 700 });
    glow(P, x - r * 0.3, y - r * 0.4, r * 0.9, [1, 0.75, 0.6], 0.35);
  } else if (hit >= 0 && open < 0) {
    const r = r1 * (1 - (0.1 * hit) / BURST),
      a = now * 26;
    P.img('ball', hx - r, hy - r, r * 2, r * 2, { rot: now * 2200 });
    glow(P, hx, hy, r * (2.2 + 2.4 * hit), [1, 0.55, 0.15], 0.3 + 0.5 * hit);
    for (const c of DROPS) {
      const f = (now * (2.2 + c.a) + c.b) % 1,
        an = a + c.c * 6.28,
        d = r + 90 * f * R0,
        q = 2 + 4 * c.d;
      P.img('glow', hx + Math.cos(an) * d - q, hy + Math.sin(an) * d + 40 * f * f - q, q * 2, q * 2, {
        tint: [1, 0.8, 0.35],
        a: 1 - f,
      });
    }
  } // it drills itself in
  if (open > 0 && open < 1.6) {
    glow(P, hx, hy, 200 * (1 + open) * R0, [1, 0.92, 0.6], 0.9 * Math.exp(-open * 7));
    for (const c of DROPS) {
      const f = clamp(open / (0.6 + c.a)),
        q = (34 + 130 * c.b * f) * R0;
      P.img(
        'glow',
        hx + (c.c - 0.5) * 380 * (0.3 + f) * R0 - q,
        hy + (c.d - 0.5) * 240 * R0 - 30 * f - q,
        q * 2,
        q * 2,
        { tint: [1, 0.86, 0.5], a: 0.26 * (1 - f) },
      );
    }
  }
  P.end({
    glow: 0.5,
    vignette: 0.2 * (1 - go),
    white: hit > 0 && open < 0 ? 0.1 * Math.exp(-hit / 0.05) : open > 0 ? 0.3 * Math.exp(-open / 0.06) : 0,
    zoomBlur: 0.12 * Math.sin(3.14 * go),
  });
}
export const deskHour = (s) => smooth(3.0, 11.6, s); // 0 morning .. 1 evening
function desk(P, s, now, env) {
  const h = deskHour(s),
    own = env.tall && P.tex.deskTall,
    v = roomView(P, env, s);
  P.begin(v);
  if (own) {
    roomPlate(P, env, 0, 0, 1, { lod: -0.4 });
    P.img('px', v.x, v.y, v.w, v.h, { tint: [0.1, 0.03, 0.02], a: 0.16 * smooth(0.45, 1, h) });
  } else P.back({ tex: 'desk', life: [1.2, 620, now, 0], go: [0, 0, 1, lerp(1, 0.84, smooth(0.45, 1, h))] });
  machine(P, s, now, (own ? WALL.tall : WALL.wide).from);
  P.img('px', v.x, v.y, v.w, v.h, { tint: [1, 0.36, 0.08], a: 0.17 * smooth(0.35, 1, h) }); // nearly six is gold in Bangalore, not dark
  if (own) glow(P, 560, 560, 420, h < 0.6 ? [1, 0.86, 0.55] : [1, 0.38, 0.2], 0.22 + 0.12 * h);
  else glow(P, 100, 330, 520, h < 0.6 ? [1, 0.86, 0.55] : [1, 0.38, 0.2], 0.3 + 0.12 * h);
  const on = smooth(0.1, 0.5, h);
  if (own)
    [
      [771, 713, 760],
      [1067, 713, 1022],
    ].forEach(([x, y, u]) => {
      P.img('deskOn', x + 10, y + 8, 150, 115, {
        add: 1,
        a: 0.16 + 0.84 * on,
        uv: [u / 1672, 540 / 941, 130 / 1672, 100 / 941],
      });
      glow(P, x + 96, y + 62, 170, [0.35, 0.55, 1], 0.05 + 0.2 * on);
    });
  else {
    P.img('deskOn', 0, 0, 1672, 941, { add: 1, a: 0.16 + 0.84 * on });
    glow(P, 844, 592, 230, [0.35, 0.55, 1], 0.05 + 0.22 * on);
    glow(P, 1109, 592, 230, [0.35, 0.55, 1], 0.05 + 0.22 * on);
    glow(P, 620, 638, 130, [0.35, 0.55, 1], 0.04 + 0.16 * on);
  }
  P.end({ glow: 0.5, vignette: 0.2 + 0.1 * h });
}

// ---- 3. six o'clock
const RIDER = { x: 836, y: 902, h: 476 }; // where he sits in the frame for the whole ride
function leave(P, s, now, env) {
  const v = cover(env, 1672, 941, 836, 520);
  P.begin({ ...v, clear: [0.012, 0.014, 0.022] });
  const on = smooth(1.15, 1.3, s),
    flick = on * (0.85 + 0.15 * Math.sin(now * 40) * Math.exp(-(s - 1.2) * 3));
  P.stand('riderRear', RIDER.x, RIDER.y, RIDER.h, {
    tint: [0.028 + 0.06 * on, 0.03 + 0.012 * on, 0.042 + 0.012 * on],
    a: smooth(0.1, 0.8, s),
  });
  tail(P, 0, flick * 1.1);
  P.end({ glow: 0.9, vignette: 0.5, black: smooth(3.15, 3.4, s) * 0.0 });
}
function tail(P, dx, k) {
  // his tail light
  const x = RIDER.x + dx - 2,
    y = RIDER.y - RIDER.h * 0.433;
  glow(P, x, y, 92, [1, 0.1, 0.05], 0.55 * k);
  glow(P, x, y, 26, [1, 0.35, 0.22], 0.9 * k);
}

// ---- 4. the underpass and the city
const GEO = [820, 668, 900, 1.35]; // vanishing point, horizon, focal length, eye height (m)
const V0 = 12,
  dist = (s) => (s < 0 ? 0 : s < 9 ? V0 * s + 0.65 * s * s : V0 * 9 + 0.65 * 81 + 23.7 * (s - 9));
const TREES = (() => {
  const r = rng(23),
    a = [];
  for (let i = 0; i < 46; i++) {
    const left = i % 2,
      kind = r();
    a.push({
      z: 13 + i * 7.6 + r() * 4,
      x: (left ? -1 : 1) * (10.3 + r() * 3.2),
      t: kind < 0.4 ? 'pinkTree' : kind < 0.72 ? 'rainTree' : 'greenTree',
      h: 0,
      f: !left,
      k: r(),
    });
  }
  for (const t of a) t.h = t.t === 'rainTree' ? 12.5 + t.k * 3 : t.t === 'pinkTree' ? 8.5 + t.k * 2 : 11 + t.k * 3;
  return a;
})();
const CARS = [
  // traffic he passes: type (cell in the sheet), lane x, start distance, own speed
  { c: 0, x: -3.5, z: 24, v: 9 },
  { c: 3, x: 3.3, z: 34, v: 11.5 },
  { c: 1, x: -6.2, z: 46, v: 9.5 },
  { c: 2, x: 5.6, z: 58, v: 10.5 },
  { c: 4, x: -2.8, z: 72, v: 11 },
  { c: 0, x: 3.4, z: 88, v: 10 },
  { c: 5, x: -5.8, z: 104, v: 9 },
  { c: 1, x: 6.2, z: 128, v: 10 },
  { c: 3, x: -3.2, z: 132, v: 12 },
  { c: 2, x: 3.0, z: 156, v: 11 },
  { c: 0, x: -6.0, z: 170, v: 10 },
];
const CARH = [1.95, 3.1, 1.5, 1.95, 1.8, 2.35];
const cellOf = (P, sheet, c) => P.tex[sheet]?.cells?.[c] || [(c % 3) / 3, ((c / 3) | 0) / 2, 1 / 3, 0.5];
export const speedAt = (s) => clamp((V0 + 1.3 * Math.min(s, 9) - 6) / 20, 0, 1);

// ---- animals: painted key frames, played on their own clock. `frame` keeps counting only while the world moves.
const strip1 = (i, n) => ({ uv: [i / n, 0, 1 / n, 1] }),
  play = (t, fps, n) => ((((t * fps) | 0) % n) + n) % n;
function dogRuns(P, x, y, h, now, tint) {
  const i = play(now, 15, 6),
    o = { ...strip1(i, 6), tint };
  P.mirror('dogRun', x, y - 4, h, { ...o, a: 0.42, k0: 0.7, k1: 0, ripple: 0.05, phase: -now });
  P.stand('dogRun', x, y, h, o);
}
function dogSits(P, x, y, h, a = 1) {
  P.mirror('dogPose', x, y - 5, h, { ...strip1(2, 3), a: 0.45 * a, k0: 0.7, k1: 0, ripple: 0.04 });
  P.stand('dogPose', x, y, h, { ...strip1(2, 3), a });
}
function flock(P, x, y, h, t, n, flip, seed = 0, a = 1) {
  // parakeets in a loose wedge
  for (let i = 0; i < n; i++) {
    const q = PETALS[(i * 5 + seed) % 64],
      row = (i + 1) >> 1,
      side = i % 2 ? 1 : -1,
      bx = x - (flip ? -1 : 1) * row * h * 0.58 + (q.x - 0.5) * h * 0.34 + Math.sin(t * 0.9 + q.k * 9) * h * 0.09,
      by = y + side * row * h * 0.25 + (q.y - 0.5) * h * 0.22 + Math.sin(t * 1.7 + q.s * 9) * h * 0.07;
    P.stand('parakeet', bx, by, h * (0.86 + q.w * 0.28), { ...strip1(play(t + q.k, 13, 6), 6), flip, a });
  }
}
function kite(P, x, y, h, t, a = 1) {
  const c = t % 7,
    i = c < 4.6 ? 0 : c < 5.6 ? 1 : 2 + play(t, 5, 2);
  P.stand('kite', x, y, h, { ...strip1(i, 4), rot: 5 * Math.sin(t * 0.5), a });
}
const LEAN = { ax: 0.7506, h: 0.91 },
  WEAVE = [
    [2.2, 3.9, -1],
    [5.3, 7.0, 1],
  ]; // the leaning drawing: where its tyre stands, its size; when he weaves, to which side
const weave = (o) => {
  let k = 0;
  for (const [a, b, d] of WEAVE) k += d * smooth(a, a + 0.5, o) * (1 - smooth(b - 0.5, b, o));
  return k;
};
function rider(P, x, y, k, o) {
  // k: -1 full left .. 1 full right
  const m = Math.abs(k),
    swap = m > 0.5 ? 1 : 0,
    right = k > 0,
    up = 1 - swap,
    t = P.tex.riderLean;
  if (up > 0) {
    P.mirror('riderRear', x, y - 10, RIDER.h, {
      a: 0.55 * up,
      k0: 0.8,
      k1: 0.1,
      ripple: 0.06,
      phase: o.phase,
      tint: o.tint,
      rot: k * 9,
    });
    P.stand('riderRear', x, y, RIDER.h, {
      rot: k * 13 + o.rot,
      tint: o.tint,
      sway: o.sway,
      a: up < 1 ? Math.min(1, up * 1.6) : 1,
    });
  }
  if (swap > 0 && t) {
    const h = RIDER.h * LEAN.h,
      w = (h * t.w) / t.h,
      cx = x + (right ? 1 : -1) * (LEAN.ax - 0.5) * w;
    P.mirror('riderLean', cx, y - 10, h, {
      flip: right,
      a: 0.5 * swap,
      k0: 0.8,
      k1: 0.1,
      ripple: 0.06,
      phase: o.phase,
      tint: o.tint,
    });
    P.stand('riderLean', cx, y, h, {
      flip: right,
      px: right ? 1 - LEAN.ax : LEAN.ax,
      rot: (right ? -1 : 1) * (1 - m) * 12,
      tint: o.tint,
      sway: o.sway,
      a: Math.min(1, swap * 1.6),
    });
  }
  const lx = lerp(-2, (right ? 1 : -1) * -52, swap),
    ly = lerp(-0.433, -0.47, swap);
  return [x + lx + (right ? 1 : -1) * swap * 0, y + RIDER.h * ly];
}
function ride(P, s0, now, env) {
  const s = s0 + TUN + 0.03,
    o = s - TUN,
    d = dist(s),
    ze = dist(TUN) - d,
    inTun = false,
    sp = speedAt(s),
    [vx, hy, F, H] = GEO;
  const lift = smooth(1.2, 7.5, o),
    zoom = 1 + 0.1 * smooth(-3, 0.2, o) - 0.1 * lift,
    sway = Math.sin(now * 1.7) * 3 + Math.sin(now * 0.53) * 7 * smooth(0, 2, o);
  const v = cover(env, 1672, 941, 836 + sway * 0.5, 520, 1.02 * zoom);
  v.y += Math.sin(now * 31) * 0.7 * sp + Math.sin(now * 17.3) * 0.5;
  P.begin(v);
  const ex = 1 + 0.5 * Math.exp(-o / 0.6);
  const eve =
    env.tall && P.tex.roadTall
      ? { tex: 'roadTall', at: [557, 3.4, 1.78] }
      : { tex: P.tex.chaseEve ? 'chaseEve' : 'chase' };
  P.back({
    ...eve,
    geo: GEO,
    go: [d, sp, 1 + 0.035 * smooth(0, 9, o), ex],
    tun: inTun ? [ze, 5.0, 3.3, 0.85] : null,
    road: [8.2, 1.9, inTun ? 0.35 : 0.92, 0.18 + 0.42 * sp],
    verge: inTun ? 0 : 8.2,
    life: [inTun ? 0 : 1.2, 640, now, 0],
  });
  if (!inTun) {
    const list = [];
    for (const t of TREES) {
      const z = t.z + dist(TUN) - d;
      if (z > 2.6 && z < 150) list.push([z, t]);
    }
    for (const c of CARS) {
      const z = c.z + dist(TUN) - d + c.v * o;
      if (z > 1.6 && z < 170) list.push([z, c, 1]);
    }
    list.sort((a, b) => b[0] - a[0]);
    for (const [z, t, car] of list) {
      const k = F / z,
        x = vx + t.x * k,
        y = hy + H * k,
        hz = clamp(1 - Math.exp(-(z - 14) / 105), 0, 0.72),
        al = smooth(150, 118, z) * smooth(car ? 1.6 : 2.6, car ? 2.6 : 3.8, z);
      if (car) {
        const h = CARH[t.c] * k,
          uv = cellOf(P, 'trafficRear', t.c);
        P.mirror('trafficRear', x, y - h * 0.04, h * 1.0, {
          uv,
          a: al * 0.5,
          k0: 0.75,
          k1: 0,
          ripple: 0.05,
          phase: -now * 0.5 + t.z,
          haze: hz * 0.5,
        });
        P.stand('trafficRear', x + Math.sin(now * 2 + t.z) * 0.02 * k, y + Math.sin(now * 9 + t.z) * 0.008 * k, h, {
          uv,
          a: al,
          haze: hz * 0.8,
          hazeC: [0.8, 0.86, 0.9],
        });
      } else {
        const h = t.h * k,
          lean = t.t === 'rainTree' ? h * 1.5 * 0.37 * (t.x < 0 ? 1 : -1) : 0;
        P.stand(t.t, x + lean, y + 0.1 * k, h, {
          flip: t.f,
          a: al,
          haze: hz,
          hazeC: [0.74, 0.86, 0.84],
          lod: z < 9 ? 1.2 : -0.3,
          sway: [0.01, 0.008, 1.6, now * 0.1 + t.k],
        });
      }
    }
  }
  // him
  const L = inTun ? Math.exp(-sq(((((d / 8) % 1) - 0.5) * 8) / 2.1)) : 0,
    day = inTun ? smooth(60, 4, ze) : 1;
  const tint = [
    lerp(lerp(0.17, 0.95, L), 1, day),
    lerp(lerp(0.19, 0.72, L), 1, day),
    lerp(lerp(0.27, 0.46, L), 1, day),
  ];
  const wv = weave(o),
    lean = Math.sin(now * 1.7) * 0.7,
    y = RIDER.y + Math.sin(now * 23) * 0.9 * sp,
    x =
      RIDER.x +
      sway * 0.4 +
      lean * 4 +
      (env.tall && P.tex.dogRun ? 44 * smooth(0.6, 1.8, o) * (1 - smooth(6.4, 7.6, o)) : 0) +
      (env.tall ? 30 : 120) * (smooth(5.5, 7.1, o) - smooth(2.4, 4.0, o));
  const [tx, ty] = rider(P, x, y, wv, { tint, rot: lean, phase: -now * 1.4, sway: [0.006, 0.003, 3.2, now * 1.1] }),
    tk = inTun ? 0.9 : 0.28;
  glow(P, tx, ty, 92, [1, 0.1, 0.05], 0.55 * tk);
  glow(P, tx, ty, 26, [1, 0.35, 0.22], 0.9 * tk);
  spray(P, x, y, now, sp * (inTun ? 0.5 : 1), tint);
  if (o > 0.8 && o < 7.2 && P.tex.dogRun) {
    // the dog from this morning: catches up, looks at him, gives up
    const come = 1 - smooth(0.8, 2.0, o),
      go = smooth(5.7, 7.1, o),
      back = Math.max(come, go),
      z = 1 + 1.5 * back,
      dx = env.tall ? -146 : -250 - (wv < 0 ? 46 * -wv : 0),
      X = x + dx * (1 + 0.35 * back),
      Y = y + 6 + 330 * back * back,
      h = 178 * z;
    if (o > 3.1 && o < 4.3) P.stand('dogPose', X, Y - 9 * Math.abs(Math.sin(now * 11)), h * 1.05, strip1(0, 3));
    else if (o > 5.3) P.stand('dogPose', X, Y - 5 * Math.abs(Math.sin(now * 8)), h * 1.05, strip1(1, 3));
    else dogRuns(P, X, Y, h, now);
  }
  if (!inTun) petals(P, v, now * 2.2, 34, { size: 22, wind: -10, fall: 90, near: 0.22 });
  const near = inTun ? smooth(34, 0, ze) : 0;
  const dog = P.tex.dogRun ? smooth(0.8, 1.6, o) * (1 - smooth(6.4, 7.2, o)) : 0;
  P.end({
    keep: [
      (x - 95 * dog - v.x) / v.w,
      1 - (y - RIDER.h * 0.5 - v.y) / v.h,
      (150 + 120 * dog) / v.w,
      (RIDER.h * 0.56) / v.h,
    ],
    zoomBlur: inTun ? 0.12 + 0.12 * sp : 0.045 * sp + 0.3 * Math.exp(-Math.max(o, 0) / 0.4),
    vpx: (vx - v.x) / v.w,
    vpy: 1 - (hy - v.y) / v.h,
    white: 0.16 * Math.exp(-Math.max(o, 0) / 0.5),
    glow: inTun ? 0.8 : 0.5,
    vignette: inTun ? 0.45 : 0.2,
  });
}
const DROPS = Array.from({ length: 46 }, () => ({ a: R(), b: R(), c: R(), d: R() }));
function spray(P, x, y, now, k, tint) {
  // water off the rear tyre
  if (k < 0.05) return;
  for (const p of DROPS) {
    const f = (now * (1.5 + p.a) + p.b) % 1,
      side = (p.c - 0.5) * 2,
      X = x + side * (24 + 190 * f),
      Y = y - 6 - 120 * p.d * f + 190 * f * f,
      r = (3.5 + 9 * p.a) * (1 + f * 1.2);
    P.img('glow', X - r, Y - r, r * 2, r * 2.2, {
      tint: [tint[0] * 0.95, tint[1] * 0.97, tint[2]],
      a: k * 0.5 * (1 - f) * smooth(0, 0.1, f),
    });
  }
}

// ---- 5. a highway on a highway
const HW = { rail: 505, road: 594, foot: 640, beam: 760 }; // rows in the painting
export const BOARDS = [
  // distance along the road, depth, height of the whole sign, who. Never two at once
  { at: 1700, z: 0.62, h: 545, id: 'vivid' },
  { at: 4300, z: 0.62, h: 525, id: 'arrivo' },
  { at: 6700, z: 0.62, h: 525, id: 'unfold' },
  { at: 9300, z: 0.66, h: 565, id: 'available' },
];
const ROAD = [
  [0, 0],
  [2.3, 1480],
  [5.2, 1840],
  [7.2, 4160],
  [8.8, 4400],
  [10.6, 6560],
  [12.0, 6790],
  [13.9, 9110],
  [16.6, 9430],
  [18.2, 10500],
  [21, 12600],
]; // seconds, distance: slow where a board stands
const SLOPE = ROAD.map((_, i) => {
  if (!i || i === ROAD.length - 1) {
    const k = i ? i : 1;
    return (ROAD[k][1] - ROAD[k - 1][1]) / (ROAD[k][0] - ROAD[k - 1][0]);
  }
  const a = (ROAD[i][1] - ROAD[i - 1][1]) / (ROAD[i][0] - ROAD[i - 1][0]),
    b = (ROAD[i + 1][1] - ROAD[i][1]) / (ROAD[i + 1][0] - ROAD[i][0]);
  return (2 * a * b) / (a + b);
});
const TURN = [
  [2.7, 5.0, 2],
  [7.3, 9.4, 2],
  [10.9, 12.2, 1],
  [13.8, 16.9, 2],
]; // he looks at a board: from, to, how far his head turns
const turned = (s) => {
  let k = 0;
  for (const [a, b, d] of TURN) k = Math.max(k, d * smooth(a, a + 0.55, s) * (1 - smooth(b - 0.5, b, s)));
  return k;
};
function sideRider(P, x, y, h, turn, o) {
  // one body, three painted heads. In between both are there for a blink, so nothing flickers
  if (!P.tex.rideHead2) return P.stand('riderSide', x, y, h, o);
  P.stand('rideBody', x, y, h, o);
  const i = Math.min(1, Math.floor(turn)),
    f = clamp((turn - i - 0.25) * 2);
  if (f < 1) P.stand('rideHead' + i, x, y, h, { ...o, a: Math.min(1, 2 * (1 - f)) });
  if (f > 0) P.stand('rideHead' + (i + 1), x, y, h, { ...o, a: Math.min(1, 2 * f) });
}
export const FACE = { x0: 0.02, y0: 0.02, x1: 0.98, y1: 0.5 }; // the painted white face inside the sign, set from the artwork
const PX = (s) => {
  s = clamp(s, 0, 20.9);
  let i = 0;
  while (s >= ROAD[i + 1][0]) i++;
  const [x0, y0] = ROAD[i],
    [x1, y1] = ROAD[i + 1],
    h = x1 - x0,
    t = (s - x0) / h,
    t2 = t * t,
    t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * y0 +
    (t3 - 2 * t2 + t) * h * SLOPE[i] +
    (3 * t2 - 2 * t3) * y1 +
    (t3 - t2) * h * SLOPE[i + 1]
  );
};
export function highwayView(env, s) {
  const z = env.tall ? 0.66 : 1,
    out = smooth(12.6, 14.0, s) * 0.55,
    k = Math.max(env.W / 1672, env.H / (env.tall ? 1500 : 941)) * lerp(1.18, 1, smooth(0, 3, s)) * (1 - 0.1 * out);
  const w = env.W / k,
    h = env.H / k,
    fx = env.tall ? 836 : 780,
    cy = (env.tall ? 470 : lerp(420, 470, smooth(0, 3, s))) + (env.tall ? 0 : 78 * out);
  return { x: fx - w / 2, y: cy - h / 2, w, h, z };
}
export function boardRect(b, s, view) {
  // where a sign's face is, in painting px (also used for clicking)
  const T = b.t || { w: 700, h: 900 },
    h = b.h,
    w = (h * T.w) / T.h,
    base = HW.rail + 70 * (1 - b.z) + 60,
    x = 836 + (b.at - PX(s)) * b.z,
    y = base - h;
  return {
    x: x - w / 2,
    y,
    w,
    h,
    fx: x - w / 2 + FACE.x0 * w,
    fy: y + FACE.y0 * h,
    fw: (FACE.x1 - FACE.x0) * w,
    fh: (FACE.y1 - FACE.y0) * h,
  };
}
function strip(P, name, y, h, off, v, o = {}) {
  // a wide painted strip that repeats, mirrored, forever
  const t = P.tex[name];
  if (!t) return;
  const w = (h * t.w) / t.h;
  P.img(name, v.x, y, v.w, h, { ...o, uv: [(v.x + off) / w, 0, v.w / w, 1] });
}
function highway(P, s, now, env) {
  const v = highwayView(env, s),
    d = PX(s),
    bob = Math.sin(now * 19) * 0.8;
  v.y += bob * 0.4;
  P.begin(v);
  const sky = env.tall && P.tex.skyTall ? 'skyTall' : P.tex.skyEve ? 'skyEve' : 'sky',
    st = P.tex[sky] || { w: 1664, h: 936 },
    sh = Math.max(v.h, (v.w * st.h) / st.w) * 1.16,
    sw = (sh * st.w) / st.h; // sky covers the window and barely moves
  P.img(sky, v.x + (v.w - sw) / 2 - d * 0.008, v.y + v.h * 0.5 - sh * 0.56, sw, sh, { lod: 0 });
  const px = lerp(v.x - 900, v.x + v.w + 500, clamp(s / 14));
  P.img(
    'plane',
    px,
    90 - 40 * (s / 17) + (env.tall ? -190 : 0),
    880,
    880 * (P.tex.plane ? P.tex.plane.h / P.tex.plane.w : 0.3),
    { rot: 1.4, haze: 0.08 },
  );
  strip(P, 'city', 318, 250, d * 0.035, v, { lod: 0 });
  strip(P, 'treetops', 402, 220, d * 0.16, v, { sway: [0.0016, 0.006, 3, now * 0.08] });
  const seen = [...BOARDS].sort((a, b) => a.z - b.z);
  if (s > 5.6 && s < 10.6) P.upload('ad-arrivo', parking(s - 7.4));
  for (const b of seen) {
    b.t = P.tex.billboard;
    const r = boardRect(b, s, v);
    if (r.x > v.x + v.w || r.x + r.w < v.x) continue;
    P.img('billboard', r.x, r.y, r.w, r.h, { haze: (1 - b.z) * 0.28 });
    P.img('ad-' + b.id, r.fx, r.fy, r.fw, r.fh, { haze: (1 - b.z) * 0.22, lod: -0.6 });
  }
  strip(P, 'treetops', 470, 190, d * 0.55 + 700, v, { lod: 0.4, sway: [0.0016, 0.006, 3, now * 0.1 + 0.4] });
  // the road below, then the pillars, then the deck he is on
  const low = v.y + v.h - HW.beam,
    jw = Math.max(v.w * 1.16, ((low / 0.52) * 1664) / 936),
    jh = (jw * 936) / 1664,
    jy = HW.beam - jh * (env.tall ? 0.16 : 0.34);
  P.img('jam', v.x - (jw - v.w) * lerp(0.15, 0.85, clamp(s / 17)), jy, jw, jh, {
    lod: 0,
    box: [-1e6, HW.beam - 12, 1e6, 1e6],
  });
  const gap = 900;
  for (let i = Math.floor((d + v.x - 400) / gap); i * gap - d < v.x + v.w + 400; i++)
    P.stand('pillar', i * gap - d + 300, HW.beam - 8 + 520, 540, {});
  strip(P, 'deck', HW.rail - 6, HW.beam - HW.rail + 12, d, v, {});
  // others up here, slower than him
  for (const c of [
    { c: 0, at: 1250, v: 0.62 },
    { c: 2, at: 1850, v: 0.7 },
    { c: 4, at: 2150, v: 0.72 },
  ]) {
    const x = 836 + c.at - d * (1 - c.v),
      h = [318, 500, 236, 286, 284, 396][c.c];
    if (x < v.x - 400 || x > v.x + v.w + 400) continue;
    P.mirror('trafficSide', x, HW.foot - 28, h, {
      uv: cellOf(P, 'trafficSide', c.c),
      a: 0.4,
      k0: 0.7,
      k1: 0,
      squash: 0.5,
      ripple: 0.02,
      phase: now * 0.4,
    });
    P.stand('trafficSide', x, HW.foot - 24 + Math.sin(now * 8 + c.at) * 0.7, h, { uv: cellOf(P, 'trafficSide', c.c) });
  }
  if (P.tex.parakeet && s > 10.8) {
    const q = smooth(10.8, 13.4, s),
      out = smooth(16.0, 18.5, s);
    flock(
      P,
      lerp(v.x - 260, env.tall ? 1060 : 1130, q) + out * (v.w * 0.7),
      (env.tall ? 470 : 500) - 60 * out + 12 * Math.sin(now * 0.8),
      env.tall ? 120 : 112,
      now,
      env.tall ? 5 : 7,
      false,
      3,
    );
  }
  if (P.tex.kite && s > 11.5)
    kite(
      P,
      v.x + v.w * lerp(1.12, 0.7, smooth(11.5, 16.5, s)),
      v.y + v.h * 0.24 + 16 * Math.sin(now * 0.35),
      118,
      now,
      0.95,
    );
  const rx = 800 + 34 * Math.sin(s * 0.55),
    ry = HW.foot + bob * 0.5;
  P.mirror('riderSide', rx, ry - 6, 330, { a: 0.5, k0: 0.75, k1: 0, squash: 0.38, ripple: 0.03, phase: now * 0.8 });
  sideRider(P, rx, ry, 330, turned(s), { rot: -0.6 + Math.sin(now * 1.3) * 0.5, sway: [0.006, 0.004, 3, now * 1.2] });
  for (const p of DROPS) {
    const f = (now * (1.2 + p.a) + p.b) % 1,
      r = (2.5 + 6 * p.a) * (1 + f);
    P.img('glow', rx - 150 - 200 * f - r, ry - 8 - 46 * p.d * f + 26 * f * f - r, r * 2.6, r * 1.8, {
      a: 0.45 * (1 - f),
    });
  }
  if (s < 2.6)
    P.img('branch', v.x - 120 - d * 1.25, v.y - 40, 980, 980 * (P.tex.branch ? P.tex.branch.h / P.tex.branch.w : 0.4), {
      lod: 1.5,
    });
  petals(P, v, now * 1.4, 18, { size: 17, wind: -360, fall: 26 });
  const cloud = smooth(16.2, 17.8, s);
  P.end({ glow: 0.5, vignette: 0.16 + 0.16 * cloud, grey: 0.62 * cloud, exposure: 1 - 0.22 * cloud }); // the sun goes, and the colour with it
}

// ---- 6. red light, Richmond Circle
const CROSS = [
  // crossing traffic: sheet cell, row (foot y), size, start x, speed (+ = to the right). Placed so nothing stands before the car at the freeze.
  { c: 1, y: 0, h: 0.74, x: -1310, v: 210 },
  { c: 0, y: 6, h: 0.44, x: -1560, v: 250 },
  { c: 3, y: 12, h: 0.42, x: -260, v: 300 },
  { c: 2, y: 4, h: 0.34, x: -2060, v: 270 },
  { c: 5, y: 2, h: 0.46, x: -3300, v: 225 },
  { c: 4, y: 26, h: 0.46, x: 2300, v: -290 },
  { c: 5, y: 20, h: 0.54, x: 2160, v: -230 },
  { c: 0, y: 30, h: 0.5, x: 4240, v: -260 },
  { c: 2, y: 34, h: 0.42, x: 5000, v: -300 },
  { c: 3, y: 28, h: 0.44, x: 5700, v: -310 },
  { c: 1, y: 18, h: 0.74, x: 6300, v: -240 },
];
export const LIGHT = {
  wide: { road: 517, car: 562, line: 780, h: 268 },
  tall: { road: 1012, car: 1078, line: 1405, h: 250 },
};
export function lightState(T, env) {
  // world seconds stop at the freeze and go on after the horn
  const fz = T >= FREEZE,
    honk = env.honk,
    since = honk ? env.now - honk : -1;
  return {
    frozen: fz && (!honk || since < 0),
    since,
    world: T - AT.light,
    held: fz && !honk ? env.now - env.froze : 0,
  };
}
const CLOSE = [
  ['heart', 0, 1.7],
  ['visor', 5.5, 7.2],
];
const beat = (t) => {
  const k = t % 1.05;
  return Math.exp(-sq((k - 0.1) / 0.07)) + 0.6 * Math.exp(-sq((k - 0.36) / 0.08));
};
function close(P, id, s, L, now, env) {
  // an insert: one thing, filling the screen
  const phone = id === 'visor' && env.tall && P.tex.visorTall;
  if (phone) return visorPhone(P, s, L, now, env);
  if (id === 'heart' && env.tall && P.tex.heartTall) {
    const t = P.tex.heartTall,
      k = s / L,
      b = beat(now),
      v = cover(env, t.w, t.h, t.w * 0.5, t.h * 0.47, 1.0 + 0.06 * k);
    P.begin(v);
    P.back({ tex: 'heartTall', life: [1.2, t.h * 0.4, now, 0] });
    glow(P, t.w * 0.5, t.h * 0.47, t.w * (0.5 + 0.05 * b), [1, 0.1, 0.06], 0.12 + 0.26 * b);
    petals(P, v, now, 8, { size: 24, wind: -24, fall: 44, near: 0.6 });
    P.end({ glow: 0.7, vignette: 0.3 });
    return;
  }
  const t = P.tex[id],
    k = s / L,
    v = cover(
      env,
      t.w,
      t.h,
      t.w * (id === 'visor' ? lerp(0.485, 0.515, k) : 0.5),
      t.h * 0.5,
      id === 'heart' ? 1.03 + 0.07 * k : 1.02 + 0.06 * k,
    ),
    b = beat(now);
  P.begin(v);
  P.back({ tex: id, life: [1.2, t.h * 0.5, now, 0] });
  if (id === 'heart') {
    glow(P, t.w * 0.5, t.h * 0.46, t.h * (0.52 + 0.05 * b), [1, 0.1, 0.06], 0.16 + 0.3 * b);
  } else {
    // the car slides across the glass, following its curve; at q = 0 it sits exactly where it was painted
    const q = lerp(255, -205, k),
      cx = 851 + q,
      cy = 509 - 30 * sq(q / 255);
    P.img('glassCar', cx - 181, cy - 79, 362, 158, { rot: (-q / 255) * 6, a: smooth(275, 235, Math.abs(q)) });
    glow(P, cx, cy + 34, 150, [1, 0.08, 0.05], 0.2);
  }
  petals(P, v, now, 8, { size: 24, wind: -24, fall: 44, near: 0.6 });
  P.end({ glow: 0.7, vignette: 0.3, white: id === 'heart' ? 0 : 0.22 * Math.exp(-s / 0.05) });
}
function visorPhone(P, s, L, now, env) {
  const t = P.tex.visorTall,
    k = s / L,
    v = cover(env, t.w, t.h, t.w * 0.5, t.h * 0.47, 1.02 + 0.06 * k),
    c = P.tex.glassCarTall;
  P.begin(v);
  P.back({ tex: 'visorTall', life: [1.4, t.h * 0.4, now, 0] });
  const q = lerp(215, -170, k),
    cx = 556.5 + q,
    cy = 1047.5 - 24 * sq(q / 215);
  P.img('glassCarTall', cx - c.w / 2, cy - c.h / 2, c.w, c.h, {
    rot: (-q / 215) * 6,
    a: smooth(232, 196, Math.abs(q)),
  });
  glow(P, cx, cy + 22, 110, [1, 0.08, 0.05], 0.2);
  petals(P, v, now, 8, { size: 24, wind: -24, fall: 44, near: 0.6 });
  P.end({ glow: 0.7, vignette: 0.28, white: 0.22 * Math.exp(-s / 0.05) });
}
function light(P, s, now, env) {
  for (const [id, a, b] of CLOSE)
    if (s >= a && s < b && (P.tex[id] || (env.tall && P.tex[id + 'Tall']))) {
      env.signal = null;
      return close(P, id, s - a, b - a, now, env);
    }
  const T = AT.light + s,
    st = lightState(T, env),
    tall = env.tall,
    G = tall ? LIGHT.tall : LIGHT.wide,
    w = s; // s itself stops at the gate
  const after = env.honk ? Math.max(0, s - (FREEZE - AT.light)) : 0,
    stop = 1 - Math.pow(1 - clamp(s / 2.6), 3),
    held = Math.min(st.held, 14);
  const push =
    1 +
    0.16 * (1 - stop) +
    0.05 * smooth(3, 8.2, s) +
    0.1 * smooth(0, 9, held) * (env.honk ? 0 : 1) +
    (env.honk ? 0.1 * Math.exp(-after / 1.2) * smooth(0, 9, env.heldAt || 0) : 0) +
    0.1 * smooth(2.2, 9, after);
  const pw = tall ? 941 : 1672,
    ph = tall ? 1672 : 941,
    fx = tall ? 500 : 836 + 60 * smooth(3, 8, s),
    fy = tall ? 980 : 520,
    v = cover(env, pw, ph, fx, fy, push);
  P.begin(v);
  const amb = st.frozen ? env.froze || now : now; // ambient life also holds its breath
  P.back({
    tex: tall ? 'lightTall' : 'lightWide',
    life: [st.frozen ? 0 : 1.6, tall ? 900 : 430, amb, st.frozen ? 0 : G.road + 26],
  });
  const cars = [...CROSS].sort((a, b) => a.y - b.y),
    carX = redCar(w, tall),
    kH = tall ? 0.82 : 1;
  const drawCross = (lo) => {
    for (const c of cars) {
      if (c.y > 24 !== lo) continue;
      const h = c.h * G.h * kH,
        x = (tall ? 470 : 836) + (c.x - 836 + c.v * w) * kH,
        y = G.road + c.y * (tall ? 1.6 : 1.2);
      if (x < v.x - 300 || x > v.x + v.w + 300) continue;
      P.mirror('trafficSide', x, y - 5, h, {
        uv: cellOf(P, 'trafficSide', c.c),
        flip: c.v < 0,
        a: 0.5,
        k0: 0.75,
        k1: 0,
        ripple: 0.03,
        phase: amb * 0.3,
      });
      P.stand('trafficSide', x, y, h, { uv: cellOf(P, 'trafficSide', c.c), flip: c.v < 0 });
    }
  };
  drawCross(false);
  // the car
  if (P.tex.car && carX < v.x + v.w + 600 && carX > v.x - 900) {
    const ch = tall ? 118 : 146,
      y = G.car;
    P.mirror('car', carX, y - 7, ch, {
      squash: 1.35,
      a: 0.95,
      k0: 0.8,
      k1: 0.04,
      ripple: 0.035,
      phase: amb * 0.35,
      lod: 1.8,
      tint: [1.12, 0.85, 0.85],
    });
    glow(P, carX, y + 70, tall ? 330 : 420, [0.9, 0.06, 0.04], 0.22);
    P.stand('car', carX, y, ch, {});
    if (!st.frozen || s > 5)
      for (const p of DROPS) {
        const f = st.frozen ? p.b : (now * (1.1 + p.a) + p.b) % 1,
          r = 2 + 5 * p.a;
        P.img('glow', carX + (tall ? 190 : 236) + 150 * f - r, y - 6 - 40 * p.d * f + 20 * f * f - r, r * 2, r * 2, {
          a: 0.6 * (1 - f),
        });
      }
  }
  drawCross(true);
  // parakeets cross over the junction and hang there when the world stops; a kite circles
  if (P.tex.parakeet) {
    const t = w * (tall ? 0.093 : 0.092);
    flock(P, v.x + v.w * (1.22 - t), v.y + v.h * (tall ? 0.41 : 0.325) - 30 * t, tall ? 112 : 138, amb, 7, true, 9);
  }
  if (P.tex.kite)
    kite(
      P,
      v.x + v.w * ((tall ? 0.8 : 0.4) + (tall ? 0.06 : 0.1) * Math.sin(amb * 0.3)),
      v.y + v.h * (tall ? 0.2 : 0.19) + v.h * 0.025 * Math.cos(amb * 0.3),
      tall ? 104 : 116,
      amb,
    );
  // him, waiting; then he goes
  const go = env.honk ? smooth(2.0, 6.4, after) * 0.15 : 0,
    rx0 = tall ? 372 : 560,
    roll = 1 - stop,
    z = 1 / (1 + go * 13),
    hy = G.road - 8,
    gone = 1;
  const rh = (tall ? 520 : 560) * z * (1 + 0.35 * roll),
    ry = lerp(hy, G.line + (tall ? 190 : 130) + 160 * roll, z),
    rx = lerp(tall ? 300 : 700, rx0, z) + 6 * Math.sin(amb * 0.9) * (st.frozen ? 0 : 1);
  const name = go > 0.02 ? 'riderRear' : 'riderStop';
  P.mirror(name, rx, ry - 12 * z, rh, { a: 0.5 * gone, k0: 0.8, k1: 0, ripple: 0.05, phase: amb * 0.4 });
  P.stand(name, rx, ry, rh, {
    a: gone,
    haze: 0.35 * go,
    sway: [st.frozen ? 0 : 0.003, st.frozen ? 0 : 0.002, 2.4, amb * 0.4],
  });
  if (P.tex.dogPose && s > 3.4) {
    // same dog. Also just looking.
    const dg = env.honk ? smooth(2.6, 6.6, after) * 0.15 : 0,
      dz = 1 / (1 + dg * 13),
      dx0 = tall ? 252 : 335,
      X = lerp(tall ? 268 : 660, dx0, dz),
      Y = lerp(hy, G.line + (tall ? 176 : 116), dz),
      h = (tall ? 172 : 190) * dz;
    if (dg > 0.015) {
      if (after < 6.6) dogRuns(P, X, Y, h * 0.92, now);
    } else dogSits(P, X, Y, h);
  }
  // the light itself
  const sg = P.tex.signalRed;
  if (sg) {
    const sh = tall ? 330 : 236,
      sw = (sh * sg.w) / sg.h,
      x = v.x + v.w - sw * (tall ? 0.92 : 0.98),
      y = v.y + v.h * (tall ? 0.13 : 0.105),
      green = env.honk ? 1 : 0;
    P.img('signalRed', x, y, sw, sh, { a: 1 });
    if (green) P.img('signalGreen', x, y, sw, sh, { a: green });
    env.signal = { x, y, w: sw, h: sh, green };
  }
  if (env.honk && after > 2.6) {
    // the red car is ahead of him now: two red lights to follow
    const q = smooth(2.6, 5.4, after),
      X = lerp(tall ? 150 : 420, tall ? 330 : 720, q),
      Y = hy - 8 - 22 * q,
      gp = lerp(46, 17, q),
      e = smooth(2.6, 3.2, after);
    for (const d of [-1, 1]) {
      glow(P, X + d * gp, Y, 64, [1, 0.09, 0.05], 0.75 * e);
      glow(P, X + d * gp, Y, 15, [1, 0.45, 0.35], e);
      P.img('glow', X + d * gp - 16, Y + 26, 32, 150, { tint: [1, 0.1, 0.06], add: 1, a: 0.3 * e });
    }
  }
  petals(P, v, st.frozen ? env.froze : amb, 26, { size: 21, wind: -20, fall: 40 });
  const fz = st.frozen ? smooth(0, 0.35, st.held) : env.honk && after < 3.2 ? 1 : 0,
    wave =
      env.honk && after < 3.4
        ? [0.5, -0.08, 0.02 + 1.55 * smooth(0, 3.0, after), 1 - smooth(2.4, 3.3, after)]
        : st.frozen && st.held < 0.5
          ? [0.5, 0.4, 0, 0]
          : null;
  P.end({
    freeze: env.honk ? (after < 3.3 ? 1 : 0) : fz,
    wave,
    glow: 0.5,
    vignette: 0.2 + 0.16 * fz,
    white: 0.5 * Math.exp(-s / 0.06),
    exposure: st.frozen ? 1 - 0.06 * smooth(0, 2, st.held) : 1,
    black: env.honk ? smooth(13.4, 15.6, after) * 0.0 : 0,
  });
}
function redCar(w, tall) {
  // glides in from the right, slows as he falls for it
  const t = Math.max(0, w - 3.6),
    stopAt = tall ? 560 : 1080,
    from = tall ? 1500 : 2300,
    f = 1 - Math.pow(1 - clamp(t / 4.6), 2.1);
  return w <= 8.2 ? lerp(from, stopAt, f) : stopAt - 60 * (w - 8.2) - 165 * sq(Math.max(0, w - 8.2));
}

// ---- 7. the flyover: stuck, and the day goes
export const SPOTS = [
  ['medrag', [130, 575, 230, 240], [70, 905, 180, 240]],
  ['tabla', [940, 370, 330, 200], [460, 670, 280, 200]],
  ['upi', [1290, 400, 370, 460], [580, 830, 350, 470]],
]; // what you can find if you look around: wide, tall
const JAM = Array.from({ length: 70 }, () => ({ a: R(), b: R(), c: R(), d: R() }));
function fly(P, s, now, env) {
  const tall = env.tall,
    w = tall ? 941 : 1672,
    h = tall ? 1672 : 941,
    n = smooth(3.4, 7.2, s),
    v = cover(env, w, h, w * lerp(0.47, 0.52, s / 8), h * 0.52, 1.07 - 0.05 * smooth(0, 6, s));
  P.begin(v);
  P.back({ tex: tall ? 'flyTall' : 'flyWide', life: [1.0, tall ? 900 : 560, now, 0], go: [0, 0, 1, lerp(1, 0.5, n)] });
  P.img('px', v.x, v.y, v.w, v.h, { tint: [0.05, 0.07, 0.28], a: 0.42 * n });
  for (const q of JAM) {
    const z = q.a * q.a,
      x = tall ? lerp(330 + 330 * q.b, 180 + 640 * q.b, z) : lerp(700 + 230 * q.b, 480 + 760 * q.b, z),
      y = (tall ? 690 : 392) + z * (tall ? 190 : 120),
      r = 5 + 20 * z,
      on = 0.35 + 0.65 * (Math.sin(now * (0.4 + q.c) + q.d * 9) > -0.2 ? 1 : 0.3);
    glow(P, x, y, r * 2.2, [1, 0.1, 0.05], (0.16 + 0.55 * n) * on);
    if (n > 0.3) glow(P, x + 6 * z, y, r * 0.6, [1, 0.6, 0.45], 0.7 * n * on);
  }
  if (tall ? P.tex.flyTall : P.tex.flyWide)
    for (let i = 0; i < 9; i++)
      glow(
        P,
        (tall ? 560 : 1010) + i * (tall ? 42 : 70),
        (tall ? 470 : 330) - i * (tall ? 34 : 34),
        40,
        [1, 0.85, 0.5],
        0.34 * n,
      );
  P.end({ glow: 0.5 + 0.5 * n, vignette: 0.22 + 0.16 * n });
}

// ---- 8. midnight on a roof in HSR
export const BOARD = {
  wide: [
    [914, 152],
    [1613, 142],
    [1631, 376],
    [900, 378],
  ],
  tall: [
    [52, 296],
    [875, 284],
    [891, 579],
    [54, 579],
  ],
};
const WIN = Array.from({ length: 200 }, () => ({ a: R(), b: R(), c: R(), d: R() })).sort((a, b) => a.c - b.c); // one window for every sign-up we show
export const NIGHT = { song: 2.2, board: 5.8 };
function roof(P, s, now, env) {
  const tall = env.tall,
    w = tall ? 941 : 1672,
    h = tall ? 1672 : 941,
    on = smooth(NIGHT.board, NIGHT.board + 0.18, s) * (s > NIGHT.board + 0.3 && s < NIGHT.board + 0.42 ? 0.35 : 1),
    lights = smooth(NIGHT.song, 5.6, s),
    v = cover(
      env,
      w,
      h,
      w * lerp(0.5, 0.53, smooth(4, 9, s)),
      h * lerp(0.52, 0.46, smooth(4, 9, s)),
      1.02 + 0.05 * smooth(4, 9.5, s),
    );
  P.begin(v);
  P.back({
    tex: tall ? 'roofTall' : 'roofWide',
    life: [1.2, tall ? 1270 : 640, now, 0],
    go: [0, 0, 1, lerp(0.62, 1, 0.35 * lights + 0.65 * on)],
  });
  const q = tall ? BOARD.tall : BOARD.wide;
  P.warp('px', q, { tint: [0.055, 0.065, 0.11], a: 1 });
  P.warp('ad-midnight', q, { a: on, lod: -0.5 });
  if (on < 1)
    P.img('px', q[3][0] - 30, tall ? 1290 : 690, q[2][0] - q[3][0] + 60, tall ? 400 : 260, {
      tint: [0.02, 0.03, 0.1],
      a: 0.5 * (1 - on),
    }); // no light in the puddles yet
  WIN.forEach((c, i) => {
    const k = clamp(lights * 215 - i, 0, 1);
    if (!k) return;
    const far = i % 4 === 0,
      x = tall ? (far ? lerp(160, 610, c.a) : lerp(490, 930, c.a)) : far ? lerp(575, 890, c.a) : lerp(590, 1655, c.a),
      y = tall ? (far ? lerp(700, 768, c.b) : lerp(810, 1110, c.b)) : far ? lerp(345, 402, c.b) : lerp(440, 592, c.b),
      r = far ? 3 + 3 * c.d : 4 + 6 * c.d * (c.b + 0.4),
      pop = 1 + 1.4 * Math.exp(-(lights * 215 - i) / 9);
    glow(P, x, y, r * 2.4 * pop, [1, 0.72, 0.3], 0.55 * k);
    glow(P, x, y, r * 0.7, [1, 0.93, 0.7], 0.95 * k * (0.85 + 0.15 * Math.sin(now * 2 + i)));
  });
  if (on > 0.01) {
    const cx = (q[0][0] + q[1][0]) / 2,
      cy = (q[0][1] + q[3][1]) / 2;
    glow(P, cx, cy, (q[1][0] - q[0][0]) * 0.75, [1, 0.93, 0.75], 0.2 * on);
  }
  P.end({ glow: 0.7, vignette: 0.3 });
}

export const DRAW = {
  open,
  step,
  mg,
  cricket,
  desk,
  leave,
  ride,
  highway,
  light,
  fly,
  roof,
  run: day('run'),
  dosa: day('dosa'),
  church: day('church'),
  biscuit: day('biscuit'),
};

// ---- one moment of the film. Around a handover both scenes are painted and mixed.
export function paint(P, T, now, env) {
  for (let i = 1; i < SHOTS.length; i++) {
    const b = SHOTS[i],
      t = TR[b.id];
    if (!t || T < b.at - t[1] || T >= b.at + t[2] || env.still) continue;
    if (b.id === 'light' && T < b.at) env.signal = null;
    const a = SHOTS[i - 1],
      p = clamp((T - b.at + t[1]) / (t[1] + t[2])),
      kind = t[0];
    if (kind === 2) {
      const beatNo = Math.floor(p * 4);
      const pick = beatNo % 2 ? b : a;
      P.into(null);
      DRAW[pick.id](P, pick === b ? 0.02 : T - a.at, now, env);
      return;
    }
    P.into('a');
    DRAW[a.id](P, a.id === 'light' && !env.honk ? FREEZE - a.at : T - a.at, now, env);
    P.into('b');
    DRAW[b.id](P, Math.max(0, T - b.at), now, env);
    P.into(null);
    P.begin({ x: 0, y: 0, w: env.W, h: env.H });
    P.mix('a', 'b', Math.floor(kind), kind === 7 ? (p * 0.5) / 0.79 : kind === 7.2 ? 0.5 + 0.5 * p : p, now, t[3]);
    extras(P, b.id, p, now, env);
    P.end({ glow: 0, vignette: 0, zoomBlur: b.id === 'highway' ? 0.1 * Math.sin(3.14 * p) : 0 });
    return;
  }
  const c = shotAt(T);
  P.into(null);
  DRAW[c.id](P, T - c.at, now, env);
}
function extras(P, id, p, now, env) {
  // things that belong to neither scene
  const W = env.W,
    H = env.H;
  if (id === 'highway') {
    const t = P.tex.rainTree,
      h = H * 5.2,
      w = (h * t.w) / t.h,
      x = lerp(-0.3, 1.3, p) * W;
    P.img('rainTree', x - w * 0.13, H * 0.5 - h * 0.8, w, h, { lod: 3, tint: [0.42, 0.4, 0.36] });
  }
  if (id === 'cricket') {
    const k = smooth(0.3, 0.8, p),
      y = lerp(1.15, 0.42, k) * H,
      r = Math.min(W, H) * 0.055 * lerp(1.7, 0.8, p),
      a = smooth(0.28, 0.36, p) * (1 - smooth(0.86, 1, p));
    P.img('ball', W * 0.42 - r, y - r, r * 2, r * 2, { rot: now * 500, a });
    for (const d of DROPS) {
      const f = clamp((p - 0.42) / (0.25 + 0.3 * d.c));
      if (f <= 0 || f >= 1) continue;
      const q = 3 + 12 * d.d;
      P.img(
        'glow',
        W * 0.42 + (d.a - 0.5) * W * 0.42 * f - q,
        y + H * (0.1 - 0.3 * d.b * f + 0.5 * f * f) - q,
        q * 2,
        q * 2.2,
        { tint: [0.55, 0.32, 0.15], a: 0.9 * (1 - f) },
      );
    }
  }
  if (id === 'fly')
    for (const [i, q] of JAM.entries()) {
      const e = smooth(q.c * 0.5, q.c * 0.5 + 0.3, p) * (1 - smooth(0.72, 1, p)),
        g = smooth(0, 1, p),
        x = W * lerp(0.46 + (i % 2) * 0.02, q.a, g),
        y = H * lerp(0.52, 0.4 + 0.5 * q.b, g),
        r = H * (0.012 + 0.075 * q.d * g);
      glow(P, x, y, r * 1.8, [1, 0.1, 0.05], 0.75 * e);
      glow(P, x, y, r * 0.6, [1, 0.5, 0.35], 0.6 * e);
    }
  if (id === 'roof')
    for (const q of JAM) {
      const f = clamp(p * 1.35 - q.c * 0.35),
        e = Math.sin(3.14 * f),
        x = W * (q.a + 0.03 * Math.sin(now + q.d * 9)),
        y = H * lerp(1.0, 0.28 + 0.35 * q.b, f),
        r = H * (0.008 + 0.02 * q.d),
        m = smooth(0.2, 0.8, f);
      glow(P, x, y, r * 2.4, [1, lerp(0.12, 0.72, m), lerp(0.06, 0.3, m)], 0.8 * e);
      glow(P, x, y, r * 0.8, [1, lerp(0.5, 0.93, m), lerp(0.4, 0.7, m)], e);
    }
}
