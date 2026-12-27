// Lives the day like a visitor, on a running site.
//   npm run check -- --url http://localhost:3000 [--phone] [--part morning|evening]
// morning: the song and the dosa counter. evening: the red light, the flyover and midnight. About a minute each.
import { DESKTOP, PHONE, openBrowser, option } from './browser.mjs';

const phone = process.argv.includes('--phone'),
  part = option('part', 'morning') === 'evening' ? 'b' : 'a',
  url = option('url', 'http://localhost:3000');
const b = await openBrowser(),
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
const kill = setTimeout(async () => {
  console.log('over time');
  await b.close();
  process.exit(1);
}, 75000);
let bad = 0;
const ok = (n, v, x = '') => {
  if (!v) bad++;
  console.log(v ? 'ok  ' : 'FAIL', n, x);
};
try {
  const p = await (await b.newContext(phone ? PHONE : DESKTOP)).newPage(),
    err = [];
  p.on('pageerror', (e) => err.push(e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && err.push(m.text()));
  const c0 = Date.now();
  await p.goto(url);
  await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 40000 });
  const c1 = Date.now();
  await p.waitForFunction(() => document.documentElement.dataset.all, null, { timeout: 40000 });
  console.log('     opening after', c1 - c0, 'ms, everything after', Date.now() - c0, 'ms');
  const T = () => p.evaluate(() => __omw.T),
    AT = await p.evaluate(() => __omw.AT),
    F = await p.evaluate(() => __omw.FREEZE);
  const to = (t) => p.evaluate((t) => scrollTo(0, document.querySelector('#film').offsetTop + t * 92), t);
  const until = (t, ms = 9000) =>
    p
      .waitForFunction((t) => __omw.T >= t, t, { timeout: ms })
      .then(
        () => 1,
        () => 0,
      );
  const txt = () =>
    p.evaluate(() =>
      document.querySelector('.phone').hidden ? '' : document.querySelector('.phone').innerText.replace(/\s+/g, ' '),
    );
  if (part === 'a') {
    await to(AT.mg + 3.4);
    await until(AT.mg + 3.2);
    await p.locator('.goon').click();
    await wait(2600);
    const a = await T();
    await wait(600);
    ok('opening the song stops the street', Math.abs((await T()) - a) < 0.02);
    const row = p.locator('.rows button').nth(1);
    await row.click();
    ok('a part switches off', (await row.getAttribute('aria-pressed')) === 'false');
    await p.locator('[data-hear]').click();
    ok(
      'the picture follows the real song',
      await p
        .waitForFunction(() => __omw.clock.song > 0.2, null, { timeout: 6000 })
        .then(
          () => 1,
          () => 0,
        ),
    );
    for (const h of ['The log lied.', '24 days.']) {
      await p.locator('.goon').click();
      await wait(3400);
      ok('step: ' + h, (await p.evaluate(() => document.querySelector('.stop .big').textContent)) === h);
    }
    await p.locator('.goon').click();
    await p.evaluate(() => __omw.play(true));
    ok('and he runs on', await until(a + 0.8));
    const s0 = await T();
    await p.evaluate(() => scrollBy(0, 60));
    await wait(900);
    const s1 = await T();
    await wait(900);
    ok(
      'after you scroll, you lead',
      Math.abs((await T()) - s1) < 0.03 && s1 > s0 && (await p.locator('.play b').textContent()) === 'Play',
    );
    await p.locator('.play').click();
    await wait(1300);
    ok('Play lets it run again', (await T()) > s1 + 0.5);
    await p.evaluate(() => __omw.play(true));
    await to(AT.dosa + 4.8);
    await until(AT.dosa + 4.7);
    await p.evaluate(() => __omw.play(true));
    await wait(2600);
    const d = await T();
    ok(
      'the dosa counter waits for you',
      d < AT.dosa + 6.4 && d > AT.dosa + 5.6 && /Delete/.test(await txt()),
      (d - AT.dosa).toFixed(2),
    );
    await p.locator('[data-fix]').click();
    await wait(300);
    ok('you deleted the line', /You deleted it/.test(await txt()));
    ok('and the day goes on', await until(AT.dosa + 6.9));
    await to(AT.dosa + 1);
    await wait(1200);
    await to(AT.dosa + 5.2);
    await wait(400);
    await p.evaluate(() => __omw.play(true));
    ok(
      'if you do nothing, he does it',
      await p
        .waitForFunction(() => /Parth deleted it/.test(document.querySelector('.phone').innerText), null, {
          timeout: 13000,
        })
        .then(
          () => 1,
          () => 0,
        ),
    );
  } else {
    await to(F - 1);
    await wait(300);
    await p.evaluate(() => __omw.play(true));
    await until(F, 12000);
    await wait(700);
    ok('the city freezes and asks', /Yes, ship it/.test(await txt()));
    await p.locator('[data-ship]').click();
    await wait(1200);
    ok('you said yes', /You said yes/.test(await txt()));
    ok('the flyover comes', await until(AT.fly + 1, 12000));
    await wait(200);
    const spot = p.locator('.spots button').first();
    await p.evaluate(() => __omw.play(false));
    await spot.dispatchEvent('click');
    ok(
      'you can look at the uncle',
      await p.evaluate(
        () => document.querySelector('.card').open && /MedRAG/.test(document.querySelector('.card').innerText),
      ),
    );
    await p.locator('.x').click();
    await to(AT.roof + 6);
    await wait(400);
    await p.evaluate(() => __omw.play(true));
    ok('midnight', await until(AT.roof + 6.5));
    await to(F - 1);
    await wait(1200);
    await p.evaluate(() => __omw.play(true));
    await until(F, 12000);
    ok(
      'if you do nothing, he says yes',
      await p
        .waitForFunction(() => /Parth said yes/.test(document.querySelector('.phone').innerText), null, {
          timeout: 14000,
        })
        .then(
          () => 1,
          () => 0,
        ),
    );
  }
  ok(
    'every painting this screen needs is loaded',
    await p
      .evaluate(
        (phone) =>
          (phone
            ? [
                'openTall',
                'mgTall',
                'runTall',
                'dosaTall',
                'churchTall',
                'biscuitTall',
                'laneTall',
                'laneTallFront',
                'deskTall',
                'roadTall',
                'skyTall',
                'heartTall',
                'visorTall',
                'glassCarTall',
                'lightTall',
                'flyTall',
                'roofTall',
              ]
            : [
                'openWide',
                'mgWide',
                'run',
                'dosa',
                'church',
                'biscuit',
                'lane',
                'laneFront',
                'desk',
                'chaseEve',
                'skyEve',
                'heart',
                'visor',
                'glassCar',
                'lightWide',
                'flyWide',
                'roofWide',
              ]
          )
            .concat('rideBody', 'rideHead0', 'rideHead1', 'rideHead2', 'songs', 'holeRim')
            .filter((n) => !__omw.has(n))
            .join(' '),
        phone,
      )
      .then((m) => !m || (console.log('missing', m), false)),
  );
  ok('no errors', !err.length, err.join(' | ').slice(0, 400));
} catch (e) {
  bad++;
  console.log('FAILED', e.message.slice(0, 400));
} finally {
  clearTimeout(kill);
  await b.close();
}
process.exit(bad ? 1 : 0);
