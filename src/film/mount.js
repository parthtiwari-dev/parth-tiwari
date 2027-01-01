// Page around the film: loading, scroll as throttle, words, horn, billboards, cards.
import { createPainter, clamp, smooth, lerp, through } from './engine/painter.js';
import {
  SHOTS,
  AT,
  LENGTH,
  OUT,
  FREEZE,
  PPS,
  HOLD,
  TR,
  BOARDS,
  FACE,
  HIT,
  BURST,
  ASK,
  SPOTS,
  paint,
  shotAt,
  boardRect,
  mgView,
  deskHour,
} from './scenes/film.js';
import { MGT, PARTS, off, clock as soundClock } from './scenes/song-stop.js';
import { CHAT, DAY, PLACE, SAY, LOOKING, MG, PHONE, FOUND, SHIP } from './script.js';
import { makeAds } from './scenes/billboards.js';
import { FLY, songSheet } from './scenes/machine.js';
import { createSound } from './engine/sound.js';
import textures from './media/paintings.js';
import sizes from './data/manifest.json';

// root: the element around #film. names: project names by id. openProject(id), panelOpen(): the side panel, which React owns.
export function mountFilm({ root, names, callUrl, openProject, panelOpen }) {
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)],
    el = (t, c, h) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (h !== undefined) e.innerHTML = h;
      return e;
    };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; // page pixels per second of film
  const gone = new AbortController(),
    life = { signal: gone.signal };
  let dead = false,
    raf = 0; // everything this film started ends with it
  const film = $('#film'),
    stage = $('.stage'),
    canvas = el('canvas'),
    env = {
      W: innerWidth,
      H: innerHeight,
      tall: false,
      now: 0,
      honk: 0,
      froze: 0,
      heldAt: 0,
      still,
      peel: null,
      fixed: null,
      by: null,
    };
  canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas);

  // ---- words
  const chat = $('.chat'),
    msgs = $$('.chat .msg');
  const stack = $('.stack'),
    stackT = $('.stack time'),
    stackB = $('.stack div'),
    say = $('.say'),
    title = $('.title'),
    five = $('.five'),
    intro = $('.intro'),
    playB = $('.play'),
    playT = $('.play b'),
    clockT = $('.clock time'),
    digits = $('.digits'),
    hint = $('.hint'),
    stopEl = $('.stop'),
    rowsEl = $('.rows'),
    goOn = $('.goon');
  const bar = document.querySelector('.bar'),
    who = document.querySelector('.who'),
    boardsEl = $('.boards');
  for (const b of BOARDS) {
    const x = el('button');
    x.type = 'button';
    x.hidden = true;
    x.setAttribute(
      'aria-label',
      b.id === 'available' ? 'This engineer is available. Book a call' : `Open ${names[b.id]}`,
    );
    x.onclick = () => (b.id === 'available' ? window.open(callUrl, '_blank', 'noopener') : openProject(b.id));
    b.el = x;
    boardsEl.append(x);
  }
  PARTS.forEach(([n], p) => {
    const x = el('button');
    x.type = 'button';
    x.setAttribute('aria-pressed', 'true');
    x.setAttribute('aria-label', `${n}, on`);
    x.onclick = () => {
      off[p] = !off[p];
      x.setAttribute('aria-pressed', !off[p]);
      x.setAttribute('aria-label', `${n}, ${off[p] ? 'off' : 'on'}`);
    };
    rowsEl.append(x);
  });
  const rows = [...rowsEl.children];
  goOn.onclick = () => {
    // open the song, go to its next step, and at the end back into the run
    const p = env.peel;
    if (!p) {
      env.peel = { t: MGT.stop, to: MGT.hold[0][0], y: scrollY };
      return;
    }
    const i = MGT.edge.findIndex((e) => e > p.t + 0.06);
    p.t = Math.max(p.t, MGT.edge[i]);
    p.to = MGT.hold[i] ? MGT.hold[i][0] : MGT.go + 0.9;
    if (still) p.t = p.to;
  };
  const phone = $('.phone'),
    spotsEl = $('.spots');
  phone.onclick = (e) => {
    if (e.target.closest('[data-fix]')) fix('you');
    if (e.target.closest('[data-ship]')) honk('you');
  };
  function fix(by) {
    if (env.fixed) return;
    env.fixed = by;
    env.fixedAt = performance.now();
    if (by === 'you') {
      sound?.tap?.();
      play(true);
    }
  }
  for (const [id] of SPOTS) {
    const x = el('button', '', '<i></i>');
    x.type = 'button';
    x.hidden = true;
    x.setAttribute('aria-label', `Look: ${names[id]}`);
    x.onclick = () => openProject(id);
    spotsEl.append(x);
  }
  function hear() {
    sound ||= createSound();
    const on = sound.toggle(),
      b = $('.snd');
    b.textContent = on ? 'Sound off' : 'Sound on';
    b.setAttribute('aria-pressed', on);
    env.sound = on;
  }
  const cache = new Map(),
    put = (e, k, v) => {
      let m = cache.get(e);
      if (!m) cache.set(e, (m = {}));
      if (m[k] === v) return;
      m[k] = v;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'hidden') e.hidden = v;
      else if (k === 'k') e.dataset.k = v;
      else if (k[0] === '.') e.classList.toggle(k.slice(1), v);
      else e.style.setProperty(k, v);
    };
  const mins = (s) => {
    const [, h, m, p] = s.match(/(\d+):(\d+) (AM|PM)/);
    return ((h % 12) + (p === 'PM' ? 12 : 0)) * 60 + +m;
  };
  const tell = (m) => {
    m = Math.round(m);
    const h = ((m / 60) | 0) % 24;
    return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const DAYS = Object.keys(DAY);

  function mgWords(id) {
    // the text next to the live screen, and the five rows on it
    const s = env.peel ? env.peel.t : 0,
      on = id === 'mg' && s > MGT.stop + 0.55 && s < MGT.go - 0.05,
      i = s < MGT.broke ? 0 : s < MGT.built ? 1 : 2,
      st = MG.steps[i],
      edge = [MGT.stop + 0.55, MGT.broke, MGT.built, MGT.go],
      k = on ? smooth(0, 0.45, s - edge[i]) * (1 - smooth(-0.4, 0, s - edge[i + 1])) : 0;
    put(stopEl, 'opacity', k.toFixed(2));
    put(stopEl, 'visibility', k > 0.02 ? 'visible' : 'hidden');
    put(stopEl, 'transform', `translateY(${((1 - k) * 14).toFixed(1)}px)`);
    if (on && cache.get(stopEl)?.step !== i) {
      const [h, p, sm, go] = stopEl.children;
      h.textContent = st.h;
      p.textContent = st.p;
      sm.textContent = st.small || '';
      sm.hidden = !st.small;
      go.hidden = !st.go;
      go.innerHTML = (st.go || [])
        .map((g) =>
          g.hear
            ? `<button type="button" data-hear>${g.label}</button>`
            : g.card
              ? `<button type="button" data-project="${g.card}">${g.label}</button>`
              : `<a href="${g.href}" target="_blank" rel="noopener">${g.label}</a>`,
        )
        .join('');
    }
    if (cache.get(stopEl)) cache.get(stopEl).step = on ? i : -1;
    if (on) {
      put(goOn, 'text', st.next);
      if (i === 0) put(stopEl, '.heard', !!env.sound);
    }
    const show = on && i === 0 && s > MGT.stop + 1.2 && P;
    put(rowsEl, 'hidden', !show);
    if (show) {
      const { v, m } = mgView(env, s),
        kx = env.W / v.w;
      rows.forEach((x, p) => {
        const n = PARTS.length,
          a = through(m, 0, p / n),
          b = through(m, 1, p / n),
          c = through(m, 1, (p + 1) / n),
          d = through(m, 0, (p + 1) / n),
          y0 = (a[1] + b[1]) / 2,
          y1 = (c[1] + d[1]) / 2;
        x.style.cssText = `width:${(b[0] - a[0]) * kx}px;height:${(y1 - y0) * kx}px;transform:translate(${(a[0] - v.x) * kx}px,${(y0 - v.y) * kx}px) skewY(${(Math.atan2(b[1] - a[1] + c[1] - d[1], 2 * (b[0] - a[0])) * 57.3).toFixed(2)}deg)`;
      });
    }
  }
  const bars = (n, f) =>
    `<span class="wave" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="height:${Math.round(f(i))}%;animation-delay:${-((i * 137) % 900)}ms"></i>`).join('')}</span>`;
  const card2 = (t, lines) => `<b>${t}</b>${lines.map((l) => `<span>${l}</span>`).join('')}`;
  let said = ''; // what the phone shows now
  function phoneWords(T, id, s, held, after) {
    // his phone, bottom right. Two of its messages are questions to the visitor
    let h = '',
      big = '';
    for (const [sh, a, b, t, l] of PHONE) if (sh === id && s >= a && s < b) h = card2(t, l);
    if (id === 'dosa' && s > 4.6)
      h = env.fixed
        ? card2(env.fixed === 'you' ? FOUND.you : FOUND.me, [FOUND.next])
        : `<b>${FOUND.title}</b><span>${FOUND.told}</span><q>${FOUND.line}</q><button type="button" data-fix>${FOUND.tap}</button>`;
    if (held && T >= FREEZE) {
      big = 'ship';
      h = `<b>${SHIP.title}</b><span>${SHIP.ask}</span><div class="ab"><p class="was"><span>${SHIP.was[0]}</span>${bars(16, (i) => 30 + 65 * Math.abs(Math.sin(i * 2.1)))}<b>${SHIP.was[1]}</b></p><p class="now"><span>${SHIP.now[0]}</span>${bars(16, (i) => 18 + 16 * Math.sin(i * 0.55) + 8)}<b>${SHIP.now[1]}</b></p></div><button type="button" data-ship>${SHIP.tap}</button>`;
    } else if (id === 'light' && after > 0.3 && after < 2.1)
      h = card2(env.by === 'you' ? SHIP.you : SHIP.me, [SHIP.next]);
    if (h !== said) {
      if (h) {
        phone.innerHTML = h;
        phone.className = 'phone in ' + big;
        cache.get(phone) && (cache.get(phone)['.low'] = null);
        phone.style.animation = 'none';
        void phone.offsetWidth;
        phone.style.animation = '';
      }
      said = h;
    }
    put(phone, 'hidden', !h);
    put(phone, '.low', id === 'open' || id === 'dosa');
  }
  function words(T, shot, s, now) {
    const id = shot.id,
      day = DAYS.indexOf(id),
      held = T >= FREEZE && !env.honk,
      after = env.honk ? T - FREEZE : -1,
      mix = Object.entries(TR).some(([b, t]) => T >= AT[b] - t[1] && T < AT[b] + t[2]);
    put(intro, '.off', id !== 'open' || s > 10.2);
    put(chat, '.off', id !== 'open' || s > 8.1);
    if (id === 'open') msgs.forEach((m, i) => put(m, '.on', s >= CHAT[i].at));
    phoneWords(T, id, s, held, after);
    const busy = !phone.hidden;
    let line = '';
    for (const [sh, a, b, t] of SAY) if (sh === id && s >= a && s < b) line = t;
    if (after > 2.3 && after < 4.2) line = LOOKING;
    if (busy || env.peel) line = ''; // one thing to read at a time
    const place = day >= 0 && !env.peel && !busy && !line && s < (id === 'cricket' ? 1.5 : 2.4);
    put(stack, '.off', !place);
    let minute = 420 + s * 0.2;
    mgWords(id);
    const ask = id === 'mg' && !env.peel && s > 2.6 && s < 6.1;
    put(goOn, 'hidden', !(ask || (env.peel && env.peel.t < MGT.go)));
    if (ask) put(goOn, 'text', MG.open);
    if (day >= 0) {
      const a = day ? mins(DAY[DAYS[day - 1]]) : 421,
        b = mins(DAY[id]);
      minute = lerp(a, b, smooth(0, 0.55, s));
      const [t, p] = tell(minute).split(' ');
      put(stackT, 'html', `${t}<small>${p}</small>`);
      put(stackB, 'text', PLACE[id]);
    } else if (id === 'step') minute = 421;
    else if (id === 'desk') minute = lerp(570, 1075, deskHour(s));
    else if (id === 'leave') minute = 1080;
    else if (id === 'ride') minute = 1080 + s * 0.4;
    else if (id === 'highway') minute = 1084 + s * 0.4;
    else if (id === 'light') minute = 1092 + s * 0.3;
    else if (id === 'fly') minute = lerp(1110, 1165, clamp(s / 7));
    else if (id === 'roof') minute = s < 2.2 ? 1438 + s * 0.9 : 1440 + (s - 2.2) * 0.5;
    put(clockT, 'text', tell(minute));
    put(clockT, '.off', place || id === 'open' || id === 'step' || id === 'leave' || (id === 'ride' && s < 5.2));
    put(playB, 'k', playing ? 'stop' : 'play');
    put(playT, 'text', playing ? 'Pause' : 'Play');
    put(playB, 'hidden', still);
    put(who, '.hurt', T > AT.cricket + HIT + BURST + 0.1 && T < AT.desk + FLY + 7.4);
    put(five, 'opacity', id === 'leave' ? (smooth(0.15, 0.4, s) * (1 - smooth(1.9, 2.2, s))).toFixed(2) : '0');
    const o = id === 'ride' ? s - OUT : -1,
      k = smooth(0.55, 1.5, o) * (1 - smooth(4.2, 4.9, o));
    put(title, 'opacity', k.toFixed(3));
    if (k)
      put(
        title,
        'transform',
        `translateY(${((1 - smooth(0.55, 2.4, o)) * 34).toFixed(1)}px) scale(${(1.05 - 0.05 * smooth(0.5, 4, o)).toFixed(4)})`,
      );
    put(say, 'text', line);
    const over = id === 'roof' && s > 7.4;
    put(hint, 'text', over ? 'Keep scrolling' : 'Scroll at your own pace');
    put(hint, 'opacity', (id === 'open' && s > 2) || over ? '1' : '0');
    // countdown in the painted box: until Parth decides himself
    const sg = id === 'light' && !mix && env.signal,
      rem = AT.light + 8.2 + HOLD - (T + (held ? now - env.froze : 0)),
      big = P && !mix ? P.view : null;
    put(digits, 'hidden', !sg || env.honk > 0 || rem <= 0);
    if (sg && rem > 0 && big) {
      const v = big,
        kx = env.W / v.w,
        bw = sg.w * 0.231 * kx,
        x = (sg.x + sg.w * 0.287 - v.x) * kx,
        y = (sg.y + sg.h * 0.319 - v.y) * kx,
        h = sg.h * 0.278 * kx;
      put(digits, 'text', String(Math.ceil(rem)).padStart(2, '0'));
      digits.style.cssText += `;width:${bw}px;transform:translate(${x}px,${y + h * 0.14}px);font-size:${h * 0.84}px`;
    }
    for (const b of BOARDS) {
      let on = false;
      if (id === 'highway' && big && big.z) {
        const v = big,
          r = boardRect(b, s, v),
          kx = env.W / v.w,
          x = (r.fx - v.x) * kx,
          w = r.fw * kx;
        on = x + w > 20 && x < env.W - 20;
        if (on)
          b.el.style.cssText = `width:${w}px;height:${r.fh * kx}px;transform:translate(${x}px,${(r.fy - v.y) * kx}px)`;
      }
      put(b.el, 'hidden', !on);
    }
    SPOTS.forEach(([, wide, tall], i) => {
      const x = spotsEl.children[i],
        on = id === 'fly' && big && !mix && s > 0.9;
      if (on) {
        const r = env.tall ? tall : wide,
          kx = env.W / big.w;
        x.style.cssText = `width:${r[2] * kx}px;height:${r[3] * kx}px;transform:translate(${(r[0] - big.x) * kx}px,${(r[1] - big.y) * kx}px)`;
      }
      put(x, 'hidden', !on);
    });
  }

  // ---- time: the page scrolls by itself, slowly; scrolling faster rides faster
  let playing = !still;
  const play = (on) => {
    playing = on && !still;
    idle = 9;
    pos = scrollY;
  };
  playB.onclick = () => play(!playing);
  addEventListener('keydown', (e) => e.key === 'Tab' && play(false), life); // nothing may run away from the keyboard
  let P = null,
    T = 0,
    pos = 0,
    idle = 9,
    lastY = -1,
    limit = 1e9,
    waited = 0,
    ready = false,
    seek = null,
    touching = false,
    fps = [],
    sound = null;
  const top0 = () => film.offsetTop,
    target = () => clamp((scrollY - top0()) / PPS, 0, LENGTH);
  addEventListener(
    'touchstart',
    () => {
      touching = true;
    },
    { passive: true, ...life },
  );
  addEventListener(
    'touchend',
    () => {
      touching = false;
    },
    { passive: true, ...life },
  );
  addEventListener(
    'touchcancel',
    () => {
      touching = false;
    },
    { passive: true, ...life },
  );
  function honk(by = 'parth') {
    // somebody says yes, and the city moves again
    if (T >= FREEZE && !env.honk) {
      const n = performance.now() / 1000 - t0;
      if (n - env.froze < 0.5) return;
      env.by = by;
      env.honk = n;
      env.heldAt = n - env.froze;
      pos = top0() + FREEZE * PPS + 2;
      scrollTo(0, pos);
      lastY = scrollY;
      play(true);
      sound?.thaw();
    }
  }
  $('.snd').onclick = hear;
  stopEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-hear]')) hear();
  });

  // Only the paintings for this shape of screen are loaded. When the screen turns, the film keeps the old ones until the
  // other set is here, and that waits until the first set is complete.
  let turn = null,
    turning = null,
    loaded = null; // 'tall' or 'wide' once loading has begun
  function fit() {
    env.W = stage.clientWidth;
    env.H = stage.clientHeight;
    const t = env.W / env.H < 0.8;
    if (loaded === null) env.tall = t;
    else if (t !== env.tall && turn && !turning) {
      turning = turn(t).then(() => {
        env.tall = t;
        turning = null;
        fit(); // the screen may have turned back in the meantime
      });
    }
    P?.resize(env.W, env.H, Math.min(devicePixelRatio || 1, 2));
  }
  addEventListener(
    'resize',
    () => {
      fit();
    },
    life,
  );

  const t0 = performance.now() / 1000;
  let prev = t0;
  function frame() {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (!ready) return;
    const abs = performance.now() / 1000,
      dt = Math.min(0.05, abs - prev),
      now = abs - t0;
    prev = abs;
    if (document.hidden) return;
    const y = scrollY;
    if (lastY >= 0 && Math.abs(y - lastY) > 1.6) {
      idle = 0;
      pos = y;
      if (seek === null) playing = false;
    } else idle += dt;
    const held = T >= FREEZE && !env.honk && seek === null,
      tg = target(),
      asked = !env.fixed && tg >= ASK && tg < ASK + 0.35,
      wait = !!env.peel || asked || tg >= limit - 0.1;
    if (env.peel) {
      const p = env.peel;
      p.t = Math.min(p.t + dt, p.to);
      if (Math.abs(scrollY - p.y) > 60 && p.to < MGT.go) {
        p.t = Math.max(p.t, MGT.go);
        p.to = MGT.go + 0.9;
      }
      if (p.t >= MGT.go + 0.9) env.peel = null;
    }
    soundClock.ps = env.peel ? env.peel.t : 0;
    waited = asked && !panelOpen() ? waited + dt : 0;
    if (waited > 8 || (!env.fixed && T > ASK + 0.6)) fix('parth');
    if (T < AT.dosa + 1.5) env.fixed = null;
    if (
      playing &&
      !touching &&
      seek === null &&
      !panelOpen() &&
      !held &&
      !wait &&
      y < top0() + LENGTH * PPS - 4 &&
      y >= top0() - 2
    ) {
      if (Math.abs(pos - y) > 3) pos = y;
      pos += PPS * 0.9 * dt;
      scrollTo(0, pos);
    }
    if (playing && y >= top0() + LENGTH * PPS - 4) playing = false;
    lastY = scrollY;
    if (
      held &&
      env.froze &&
      (now - env.froze > HOLD || (now - env.froze > 1.7 && y > top0() + FREEZE * PPS + env.H * 0.6)) &&
      !panelOpen()
    )
      honk();
    put(bar, '.solid', scrollY > top0() + LENGTH * PPS + env.H * 0.8);
    const away = scrollY > top0() + LENGTH * PPS + env.H; // the film is off screen
    sound?.rest(away || 'listening' in document.documentElement.dataset); // or a project's own song is playing
    if (away) return;
    let want = seek ?? Math.min(target(), limit);
    if (env.peel && seek === null) want = clamp(T, AT.mg + 1, AT.mg + 8);
    if (seek === null && !env.honk) want = Math.min(want, FREEZE);
    if (seek !== null || still || Math.abs(want - T) > 14) T = want;
    else T += clamp((want - T) * 6, -9, 9) * dt;
    if (T < FREEZE - 0.3) {
      env.honk = 0;
      env.froze = 0;
      env.by = null;
    }
    if (T >= FREEZE - 0.002 && !env.honk) {
      T = FREEZE;
      if (!env.froze) {
        env.froze = now;
        sound?.freeze();
      }
    }
    const shot = shotAt(T),
      s = T - shot.at;
    env.now = still ? 0 : now; // what moves by itself stands still for visitors who asked for less motion
    env.clock = now;
    sound?.at(T, shot.id, s, { held: T >= FREEZE && !env.honk, dt });
    const c0 = performance.now();
    paint(P, T, now, env);
    words(T, shot, s, now);
    fps.push(dt);
    if (fps.length > 50) {
      fps.shift();
      const a = fps.reduce((x, z) => x + z) / 50;
      if (a > 0.024 && P.stats.quality > 0.6 && seek === null) {
        P.setQuality(P.stats.quality - 0.15);
        fps = [];
      }
    }
    env.cpu = performance.now() - c0;
  }

  // ---- if the graphics card drops the film: start it again once, at the same place; after that show the opening picture and the work
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      if (document.documentElement.dataset.failed) return;
      ready = false;
      let again = false;
      try {
        again = !sessionStorage.omwLost;
        sessionStorage.omwLost = '1';
      } catch {}
      if (again) setTimeout(() => location.reload(), 300);
      else giveUp();
    },
    life,
  );
  function giveUp() {
    ready = false;
    document.documentElement.dataset.failed = '1';
    canvas.hidden = true;
    stage.style.background = `#0d1a3a url("${textures[innerWidth / innerHeight < 0.8 ? 'openTall' : 'openWide']}") center/cover`;
    film.style.height = '100vh';
    film.style.height = '100svh';
    intro.classList.remove('off');
    for (const x of [stack, digits, say, chat, stopEl, rowsEl, goOn, phone, spotsEl, $('.foot')]) x.hidden = true;
    five.style.opacity = title.style.opacity = 0;
    $('.load').classList.add('done');
  }

  // ---- loading: the count is real, the sunrise is the wait
  const image = (u) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.decoding = 'async';
      const late = setTimeout(() => no(new Error('too slow')), 30000);
      i.onload = () => (clearTimeout(late), ok(i));
      i.onerror = (e) => (clearTimeout(late), no(e));
      i.src = u;
    });
  function extras() {
    // small things drawn here, not painted
    const c = (w, h, f) => {
      const k = document.createElement('canvas');
      k.width = w;
      k.height = h;
      f(k.getContext('2d'));
      return k;
    };
    P.upload(
      'glow',
      c(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, 'rgba(255,255,255,1)');
        r.addColorStop(0.28, 'rgba(255,255,255,.55)');
        r.addColorStop(0.6, 'rgba(255,255,255,.14)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
    );
    P.upload('songs', songSheet());
    P.upload(
      'px',
      c(4, 4, (g) => {
        g.fillStyle = '#fff';
        g.fillRect(0, 0, 4, 4);
      }),
    );
  }
  const NEED = {
    open: 'openWide openTall petals kite',
    step: 'step',
    mg: 'mgWide mgTall',
    run: 'run runTall uncle',
    dosa: 'dosa dosaTall',
    church: 'church churchTall',
    biscuit: 'biscuit biscuitTall',
    cricket: 'lane laneFront laneTall laneTallFront nameInk shards hole holeRim ball desk deskTall',
    desk: 'deskOn bell',
    leave: 'riderRear',
    ride: '*',
    highway:
      'skyEve skyTall city treetops deck pillar billboard plane jam riderSide rideBody rideHead0 rideHead1 rideHead2 branch trafficSide parakeet',
    light:
      'heart heartTall visor visorTall glassCar glassCarTall lightWide lightTall riderStop car signalRed signalGreen',
    fly: 'flyWide flyTall',
    roof: 'roofWide roofTall',
  };
  async function start() {
    $('.load').classList.remove('done');
    if (scrollY >= top0() + LENGTH * PPS) $('.load').classList.add('done'); // came for the work, not for the film
    const load = $('.load'),
      num = $('.load b'),
      WIDE = /Wide$|^(run|dosa|church|biscuit|lane|laneFront|desk|chaseEve|skyEve|heart|visor|glassCar)$/,
      TALL = /Tall/,
      tallNow = innerWidth / innerHeight < 0.8,
      wrong = tallNow ? WIDE : TALL,
      listed = new Set(Object.values(NEED).join(' ').split(' ')),
      strips = new Set(['city', 'treetops', 'deck']),
      c0 = performance.now();
    let done = 0,
      shown = 0;
    const of = (id) =>
        (NEED[id] === '*' ? Object.keys(textures).filter((n) => !listed.has(n)) : NEED[id].split(' ')).filter(
          (n) => textures[n] && !wrong.test(n),
        ),
      first = of('open'),
      all = first.length + 2;
    const tick = () => {
      const real = (done / all) * 100,
        floor = Math.min(100, (performance.now() - c0) / (still ? 2 : 9));
      shown = Math.min(100, Math.max(shown, Math.min(real, floor)));
      num.textContent = Math.floor(shown);
      load.style.setProperty('--p', (shown / 100).toFixed(3));
      if (dead) return;
      if (shown < 100) requestAnimationFrame(tick);
      else open();
    };
    const coming = new Map(); // downloads that have started; a few at a time, in the order of the film
    const ask = (names) => {
      for (const n of names) {
        if (coming.size >= 4) return;
        if (coming.has(n) || P?.tex[n]) continue;
        const p = image(textures[n]);
        p.catch(() => {}); // put1 looks at it
        coming.set(n, p);
      }
    };
    const put1 = async (n) => {
      if (dead) return;
      try {
        const im = await (coming.get(n) || image(textures[n])).catch(() => image(textures[n])); // one more try
        coming.delete(n);
        if (dead) return;
        P.upload(n, im, strips.has(n) ? { wrap: P.MIRROR } : {});
        if (sizes[n]?.[2]) P.tex[n].cells = sizes[n][2];
      } catch {
        console.warn('missing', n);
      }
    };
    ask(first);
    requestAnimationFrame(tick);
    document.fonts.load('400 40px TiroK', 'ಬ').catch(() => {}); // for the title in Kannada, a minute from now
    await Promise.all([
      document.fonts.load('800 80px Anek'),
      document.fonts.load('600 80px Anek'),
      document.fonts.load('400 80px Tiro'),
    ]).catch(() => {});
    done++;
    if (dead) return;
    P = createPainter(canvas);
    fit();
    env.tall = tallNow; // the shape of screen whose paintings are on their way
    loaded = tallNow ? 'tall' : 'wide';
    extras();
    done++;
    Object.assign(FACE, { x0: 0.0227, y0: 0.074, x1: 0.9773, y1: 0.4926 });
    limit = AT.step;
    for (const n of first) {
      await put1(n);
      done++;
    }
    const queue = SHOTS.slice(1).flatMap((x) => of(x.id));
    for (let i = 1; i < SHOTS.length; i++) {
      // in the order of the film; the film never runs ahead of what is here
      const id = SHOTS[i].id;
      if (id === 'highway' || id === 'roof') {
        const ads = await makeAds();
        for (const k in ads) P.upload('ad-' + k, ads[k]);
      }
      for (const n of of(id)) {
        if (dead) return;
        ask(queue.slice(queue.indexOf(n)));
        await put1(n);
        if (ready) await new Promise((r) => setTimeout(r, 12));
      }
      const b = SHOTS[i + 1];
      limit = b ? b.at - (TR[b.id]?.[1] || 0) : 1e9;
    }
    turn = async (tall) => {
      for (const n of Object.keys(textures)) if ((tall ? TALL : WIDE).test(n) && !P.tex[n]) await put1(n);
    };
    fit();
    if (dead) return;
    document.documentElement.dataset.all = '1';
    function open() {
      if (dead || document.documentElement.dataset.failed) return;
      ready = true;
      prev = performance.now() / 1000;
      T = Math.min(target(), limit);
      pos = scrollY;
      load.classList.add('done');
      document.documentElement.dataset.ready = '1';
    }
  }
  start().catch((e) => {
    if (dead) return;
    console.error(e);
    giveUp();
  });
  raf = requestAnimationFrame(frame);
  window.__omw = {
    clock: soundClock,
    fix,
    AT,
    LENGTH,
    FREEZE,
    OUT,
    seek(t) {
      seek = t;
      if (t !== null && t < FREEZE) {
        env.honk = 0;
        env.froze = 0;
      }
    },
    honk() {
      const n = performance.now() / 1000 - t0;
      env.by = 'you';
      env.honk = n;
      env.heldAt = 2;
      env.froze ||= n - 2;
    },
    get T() {
      return T;
    },
    get playing() {
      return playing;
    },
    has: (n) => !!P?.tex[n],
    play,
    env,
    get stats() {
      return { ...P?.stats, cpu: env.cpu };
    },
  };
  return () => {
    // leaving the page: stop everything and hand the graphics card back
    dead = true;
    gone.abort();
    cancelAnimationFrame(raf);
    sound?.close();
    delete window.__omw;
    for (const k of ['ready', 'all', 'failed']) delete document.documentElement.dataset[k];
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
    for (const x of [boardsEl, spotsEl, rowsEl]) x.replaceChildren();
    bar?.classList.remove('solid');
    who?.classList.remove('hurt');
  };
}
