// The billboards: real products, painted like Bangalore hoardings. Drawn once into canvases, then lit by the film.
const p1 = new URL('../../assets/screenshots/v2.webp', import.meta.url).href,
  p2 = new URL('../../assets/screenshots/v1.webp', import.meta.url).href,
  p3 = new URL('../../assets/screenshots/v4.webp', import.meta.url).href;
const W = 1360,
  H = 512;
const load = (u) =>
  new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = u;
  });
export async function makeAds() {
  const pics = await Promise.all([p1, p2, p3].map(load)),
    out = {};
  const ad = (id, bg, fn) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const text = (
      s,
      x,
      y,
      size,
      color,
      { w = 800, a = 'left', st = 'condensed', ls = -0.03, max = a === 'left' ? W - x - 20 : W - 40 } = {},
    ) => {
      g.font = `${w} ${size}px Anek`;
      g.fontStretch = st;
      g.letterSpacing = size * ls + 'px';
      g.textAlign = a;
      g.fillStyle = color;
      g.fillText(s, x, y, max); // Safari may ignore fontStretch: then the text is squeezed instead of cut
    };
    fn(g, text);
    const l = g.createLinearGradient(0, 0, W, H);
    l.addColorStop(0, 'rgba(255,244,214,.10)');
    l.addColorStop(1, 'rgba(20,40,90,.12)');
    g.fillStyle = l;
    g.fillRect(0, 0, W, H);
    out[id] = c;
  };
  ad('vivid', '#fff', (g, t) => {
    pics.forEach((im, i) => {
      if (!im) return;
      const w = 292,
        h = 456,
        x = 440 + i * 304,
        s = Math.max(w / im.width, h / im.height),
        sw = w / s,
        sh = h / s,
        fx = [0.5, 0.5, 0.52][i] * im.width;
      g.drawImage(im, Math.max(0, Math.min(im.width - sw, fx - sw / 2)), (im.height - sh) / 2, sw, sh, x, 28, w, h);
    });
    t('Vivid', 40, 270, 236, '#111');
    t('Script in.', 46, 372, 66, '#111', { w: 600, ls: -0.01 });
    t('Storyboard out.', 46, 440, 58, '#111', { w: 600, ls: -0.01 });
  });
  out.arrivo = parking(-1);
  ad('available', '#fff', (g, t) => {
    t('This engineer', 44, 218, 226, '#111');
    t('is available.', 44, 420, 226, '#111');
    g.fillStyle = '#ffb21a';
    g.beginPath();
    g.roundRect(978, 300, 340, 150, 26);
    g.fill();
    t('Call', 1148, 408, 104, '#111', { a: 'center' });
  });
  ad('midnight', '#fffdf2', (g, t) => {
    t('This engineer', 680, 232, 226, '#111', { a: 'center' });
    t('is available.', 680, 434, 226, '#111', { a: 'center' });
  });
  ad('unfold', '#e9e4ff', (g, t) => {
    t('Unfold', 46, 250, 236, '#2a1c7a');
    t('It writes. It can’t send.', 54, 356, 66, '#2a1c7a', { w: 600, ls: -0.01 });
    t('One wrong fact, and it stops.', 54, 436, 50, '#2a1c7a', { w: 500, ls: 0 });
    g.save();
    g.translate(1080, 258);
    g.rotate(-0.06);
    g.fillStyle = '#fff';
    g.fillRect(-190, -196, 380, 392);
    g.fillStyle = '#c9c1ee';
    for (let i = 0; i < 9; i++) if (i !== 4) g.fillRect(-150, -150 + i * 34, i % 3 === 2 ? 210 : 300, 12);
    g.fillStyle = '#fff';
    g.fillRect(-170, -66, 340, 150);
    g.fillStyle = '#ffd3cc';
    g.fillRect(-160, -58, 320, 132);
    g.font = '800 62px Anek';
    g.fontStretch = 'condensed';
    g.textAlign = 'left';
    g.letterSpacing = '0px';
    g.fillStyle = '#c2381b';
    g.fillText('40 people', -142, -4);
    g.fillRect(-150, -26, 236, 8);
    g.fillStyle = '#176b3a';
    g.fillText('40 bookings', -142, 60);
    g.restore();
  });
  return out;
}
// Arrivo's real test: 40 bookings in the same second, 3 spaces left, exactly 3 go through. Drawn live: k is seconds since they all tapped.
const lot = document.createElement('canvas');
lot.width = W;
lot.height = H;
const CAR = Array.from({ length: 40 }, (_, i) => ({
  a: ((i * 137) % 97) / 97,
  b: ((i * 61) % 89) / 89,
  c: ['#e4574c', '#3d7be0', '#f4f4f0', '#2fa36b', '#f39a2b'][i % 5],
}));
export function parking(k) {
  const g = lot.getContext('2d'),
    cl = (v) => Math.min(1, Math.max(0, v)),
    ez = (v) => 1 - Math.pow(1 - cl(v), 3),
    text = (s, x, y, size, w = 800, c = '#111', st = 'condensed') => {
      g.font = `${w} ${size}px Anek`;
      g.fontStretch = st;
      g.letterSpacing = -0.02 * size + 'px';
      g.textAlign = 'left';
      g.fillStyle = c;
      g.fillText(s, x, y, 690 - x);
    };
  g.fillStyle = '#ffcf0a';
  g.fillRect(0, 0, W, H);
  text('Arrivo', 40, 232, 226);
  text('Parking app.', 46, 312, 62, 600);
  const done = cl((k - 1.5) / 0.3);
  g.globalAlpha = 1 - done;
  text('40 people. 3 spaces.', 46, 424, 78, 700);
  g.globalAlpha = done;
  text('3 got in. Not 4.', 46, 424, 78, 700);
  g.globalAlpha = 1;
  g.fillStyle = '#2b2f3a';
  g.beginPath();
  g.roundRect(700, 28, 632, 456, 24);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(726, 72 + i * 124);
    g.lineTo(876, 72 + i * 124);
    g.stroke();
  }
  const car = (x, y, s, c, a = 1) => {
    g.globalAlpha = a;
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x - 34 * s, y - 17 * s, 68 * s, 34 * s, 11 * s);
    g.fill();
    g.fillStyle = 'rgba(16,22,40,.75)';
    g.beginPath();
    g.roundRect(x - 20 * s, y - 12 * s, 13 * s, 24 * s, 4 * s);
    g.fill();
    g.beginPath();
    g.roundRect(x + 6 * s, y - 12 * s, 14 * s, 24 * s, 4 * s);
    g.fill();
    g.globalAlpha = 1;
  };
  CAR.forEach((q, i) => {
    const win = i === 11 || i === 24 || i === 37,
      n = i === 11 ? 0 : i === 24 ? 1 : 2,
      col = i % 8,
      row = (i / 8) | 0,
      x0 = 1000 + col * 44,
      y0 = 86 + row * 86 + (col % 2) * 14,
      r = ez((k - q.a * 0.35) / 1.2);
    if (win) car(x0 + (800 - x0) * r, y0 + (134 + n * 124 - y0) * r, 1 + 0.45 * r, q.c);
    else {
      const go = Math.sin(cl((k - q.a * 0.3) / 0.9) * 3.14),
        x = x0 - 74 * go,
        a = 1 - 0.62 * done;
      car(x, y0, 1, q.c, a);
    }
  });
  if (k > 0) {
    g.strokeStyle = '#ff4a36';
    g.lineWidth = 9;
    g.globalAlpha = cl((k - 1.0) / 0.25);
    g.beginPath();
    g.moveTo(918, 50);
    g.lineTo(918, 462);
    g.stroke();
    g.globalAlpha = 1;
  }
  return lot;
}
