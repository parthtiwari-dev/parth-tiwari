// Checks every address: pages, old links, search files, structured data, right click and the side panel.
//   npm run check:pages -- --url http://localhost:3000
import { DESKTOP, PHONE, openBrowser, option } from './browser.mjs';

const url = option('url', 'http://localhost:3000').replace(/\/$/, '');
const HOME = 'https://www.parthtiwari.com';
let bad = 0;
const ok = (name, good, more = '') => {
  if (!good) bad++;
  console.log(good ? 'ok  ' : 'FAIL', name, more);
};
const get = (path) => fetch(url + path, { redirect: 'manual' });

const map = await (await get('/sitemap.xml')).text();
const pages = [...map.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
ok('the sitemap lists every page', pages.length === 14, pages.length);
const titles = new Set();
for (const path of pages) {
  const r = await get(path),
    html = await r.text();
  const title = html.match(/<title>([^<]*)/)?.[1],
    canonical = html.match(/rel="canonical" href="([^"]*)/)?.[1];
  titles.add(title);
  let data = true;
  try {
    for (const m of html.matchAll(/<script type="application\/ld\+json">([^<]*)/g)) JSON.parse(m[1]);
  } catch {
    data = false;
  }
  const good =
    r.status === 200 &&
    (html.match(/<h1/g) || []).length === 1 &&
    /name="description" content="[^"]{20,}/.test(html) &&
    canonical?.endsWith(path === '/' ? HOME : path) &&
    /property="og:image"/.test(html) &&
    data &&
    !html.includes('—');
  ok(path, good, good ? '' : `${r.status} ${title} ${canonical}`);
}
ok('every title is different', titles.size === pages.length);
for (const [from, to] of [
  ['/work', '/#work'],
  ['/work/medrag/world', '/work/medrag'],
  ['/about', '/#work'],
]) {
  const r = await get(from);
  ok(`old link ${from}`, r.status === 308 && r.headers.get('location')?.endsWith(to), r.headers.get('location'));
}
for (const f of ['/robots.txt', '/llms.txt', '/manifest.webmanifest', '/icon.png'])
  ok(f, (await get(f)).status === 200);
const resume = /href="(https:\/\/drive\.google\.com\/file\/d\/[^"]+)"/.exec(await (await get('/')).text())?.[1];
for (const from of ['/resume', '/resume/Parth_Tiwari_Resume_B.pdf']) {
  const r = await get(from);
  ok(
    `${from} opens the shared resume`,
    !!resume && r.status === 307 && r.headers.get('location') === resume,
    r.headers.get('location'),
  );
}
const drive = await fetch(`https://drive.google.com/uc?export=download&id=${resume?.split('/')[5]}`);
ok(
  'anyone can open the resume',
  drive.ok && /pdf|octet/.test(drive.headers.get('content-type')),
  drive.headers.get('content-type'),
);
ok('a wrong address says 404', (await get('/nothing-here')).status === 404);
ok('an unknown project says 404', (await get('/work/nothing-here')).status === 404);

const b = await openBrowser();
try {
  for (const [name, size] of [
    ['desktop', DESKTOP],
    ['phone', PHONE],
  ]) {
    const p = await (await b.newContext(size)).newPage(),
      err = [];
    p.on('pageerror', (e) => err.push(e.message));
    p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
    await p.goto(url);
    await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 40000 });
    const menu = (sel) =>
      p.evaluate((sel) => {
        const el = document.querySelector(sel),
          r = el.getBoundingClientRect(),
          hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return {
          tag: hit?.tagName,
          shown: hit?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })),
        };
      }, sel);
    ok(`${name}: no menu on the film`, (await menu('.stage')).shown === false);
    await p.evaluate(() => __omw.play(false)); // hold the film still, or the page keeps moving under the test
    const card = p.locator('[data-project=medrag]');
    await card.scrollIntoViewIfNeeded();
    await p.waitForTimeout(400);
    ok(`${name}: a right click never lands on a picture`, (await menu('[data-project=medrag] img')).tag !== 'IMG');
    await card.click();
    ok(
      `${name}: the side panel opens`,
      await p
        .locator('dialog[open] h2')
        .textContent()
        .then((t) => t === 'MedRAG'),
    );
    await p.locator('dialog .go a', { hasText: 'Read more' }).click();
    await p.waitForURL('**/work/medrag');
    ok(`${name}: it leads to the project page`, (await p.locator('h1:visible').textContent()) === 'MedRAG');
    ok(
      `${name}: nothing sticks out sideways`,
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    );
    await p.goBack();
    await p.waitForFunction(
      () => document.documentElement.dataset.ready && document.querySelectorAll('canvas').length === 1,
      null,
      { timeout: 40000 },
    );
    ok(`${name}: going back starts the film again`, true);
    ok(`${name}: no errors`, !err.length, err.join(' | ').slice(0, 300));
    await p.close();
  }
} catch (e) {
  bad++;
  console.log('FAILED', e.message.slice(0, 300));
} finally {
  await b.close();
}
process.exit(bad ? 1 : 0);
