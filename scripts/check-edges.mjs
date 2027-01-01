// The awkward moments: turning the phone while loading, a painting that fails, no film code, no graphics card,
// a link straight to the work, sound below the film, and less motion.
//   npm run check:edges -- --url http://localhost:3000
import { DESKTOP, PHONE, openBrowser, option } from './browser.mjs';

const url = option('url', 'http://localhost:3000').replace(/\/$/, '');
const b = await openBrowser();
const kill = setTimeout(() => {
  console.log('over time');
  process.exit(1);
}, 85000);
let bad = 0;
const ok = (name, good, more = '') => {
  if (!good) bad++;
  console.log(good ? 'ok  ' : 'FAIL', name, more);
};
const wait = (p, what, ms = 30000) =>
  p.waitForFunction(what, null, { timeout: ms }).then(
    () => true,
    () => false,
  );
const visit = async (name, size, work) => {
  const c = await b.newContext(size),
    p = await c.newPage(),
    errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  try {
    await work(p, c);
    ok(`${name}: no crash`, !errors.length, errors.join(' | ').slice(0, 200));
  } catch (e) {
    ok(name, false, e.message.slice(0, 200));
  }
  await c.close();
};
const loaded = () => document.documentElement.dataset.all;
const ready = () => document.documentElement.dataset.ready;

await Promise.all([
  visit('turned while loading', PHONE, async (p) => {
    await p.goto(url);
    await wait(p, ready);
    await p.setViewportSize({ width: 844, height: 390 });
    ok(
      'turned while loading: the wide paintings arrive',
      await wait(
        p,
        () => window.__omw?.has('roofWide') && window.__omw.has('laneFront') && !window.__omw.env.tall,
        45000,
      ),
    );
    await p.evaluate(() => __omw.seek(12));
    await p.waitForTimeout(500);
  }),
  visit('straight to the work', DESKTOP, async (p) => {
    await p.goto(`${url}/#work`);
    await wait(p, ready);
    await p.waitForTimeout(500);
    const at = await p.evaluate(() => Math.round(document.querySelector('#work').getBoundingClientRect().top));
    ok('straight to the work: lands on it', Math.abs(at) < 40, at);
    ok('straight to the work: no loading screen', await p.locator('.load.done').count());
  }),
]);
await Promise.all([
  visit('a painting fails', PHONE, async (p) => {
    await p.route(/glassCarTall|petals/, (r) => r.abort());
    await p.goto(url);
    ok('a painting fails: the film still loads', await wait(p, loaded));
    await p.evaluate(() => __omw.seek(95.6));
    await p.waitForTimeout(600);
  }),
  visit('no film code', DESKTOP, async (p) => {
    await p.route(/_next\/static.*\.js/, async (r) => {
      const a = await r.fetch(),
        t = await a.text();
      return t.includes('webglcontextlost') ? r.abort() : r.fulfill({ response: a, body: t });
    });
    await p.goto(url);
    ok(
      'no film code: the page opens anyway',
      await wait(p, () => getComputedStyle(document.querySelector('.load')).display === 'none', 15000),
    );
  }),
]);
await Promise.all([
  visit('no graphics card', PHONE, async (p) => {
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (k, ...a) {
        return k === 'webgl2' ? null : get.call(this, k, ...a);
      };
    });
    await p.goto(url);
    ok(
      'no graphics card: opening painting and name',
      await wait(
        p,
        () =>
          document.documentElement.dataset.failed && /openTall/.test(document.querySelector('.stage').style.background),
      ),
    );
    ok(
      'no graphics card: the work is right below',
      await p.evaluate(() => document.querySelector('#work').offsetTop <= innerHeight + 2),
    );
  }),
  visit('sound below the film', DESKTOP, async (p) => {
    await p.addInitScript(() => {
      const Real = window.AudioContext;
      window.AudioContext = class extends Real {
        constructor() {
          super();
          window.__audio ||= this;
        }
      };
    });
    await p.goto(url);
    await wait(p, loaded);
    await p.locator('.snd').click();
    ok('sound: it plays', await wait(p, () => window.__audio?.state === 'running', 8000));
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    ok('sound: silent below the film', await wait(p, () => window.__audio.state === 'suspended', 8000));
    await p.evaluate(() => scrollTo(0, 500));
    ok('sound: back with the film', await wait(p, () => window.__audio.state === 'running', 8000));
    await p.evaluate(() => dispatchEvent(new CustomEvent('open-project', { detail: 'beatmind' })));
    await p.locator('.song-play').click();
    ok(
      "sound: the film is silent while a project's song plays",
      await wait(p, () => window.__audio.state === 'suspended', 8000),
    );
    await p.locator('dialog .x').click();
    ok('sound: closing the panel gives it back', await wait(p, () => window.__audio.state === 'running', 8000));
  }),
]);
await visit('less motion', { ...DESKTOP, reducedMotion: 'reduce' }, async (p) => {
  await p.goto(url);
  await wait(p, loaded);
  await p.evaluate(() => scrollTo(0, document.querySelector('#film').offsetTop + (__omw.FREEZE + 0.05) * 92));
  ok(
    'less motion: the city still stops and asks',
    await wait(p, () => /Yes, ship it/.test(document.querySelector('.phone').innerText), 6000),
  );
  ok(
    'less motion: nothing plays by itself',
    await p.evaluate(() => !__omw.playing && document.querySelector('.play').hidden),
  );
});
clearTimeout(kill);
await b.close();
process.exit(bad ? 1 : 0);
