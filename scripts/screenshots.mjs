// Pictures of the film at given seconds, to look at with your own eyes.
//   npm run shots -- --url http://localhost:3000 --at 6.6,40.8,79 [--phone] [--out .shots]
import { mkdirSync } from 'node:fs';
import { DESKTOP, PHONE, openBrowser, option } from './browser.mjs';

const phone = process.argv.includes('--phone'),
  out = option('out', '.shots'),
  seconds = option('at', '6.6,15.5,27,41,56,64.5,79,95.6,119').split(',').map(Number);
mkdirSync(out, { recursive: true });
const b = await openBrowser(),
  p = await (await b.newContext(phone ? PHONE : DESKTOP)).newPage();
await p.goto(option('url', 'http://localhost:3000'));
await p.waitForFunction(() => document.documentElement.dataset.all, null, { timeout: 60000 });
for (const t of seconds) {
  await p.evaluate((t) => {
    if (t > __omw.FREEZE) __omw.honk();
    __omw.seek(t);
  }, t);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/${phone ? 'phone' : 'desktop'}-${t}.jpg`, quality: 88, type: 'jpeg' });
}
await b.close();
console.log(`${seconds.length} pictures in ${out}`);
