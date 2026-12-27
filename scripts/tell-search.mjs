// Tells Bing and the other IndexNow search engines which pages exist. Run it after a release that changes pages.
//   npm run tell
import { readdirSync } from 'node:fs';

const host = 'www.parthtiwari.com';
const key = readdirSync('public')
  .find((f) => /^[0-9a-f]{32}\.txt$/.test(f))
  ?.slice(0, -4);
const map = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
const live = (await (await fetch(`https://${host}/${key}.txt`)).text()).trim() === key;
if (!live || !urlList.length) throw new Error('the key file or the sitemap is not live');
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(r.status, r.status < 300 ? `told them about ${urlList.length} pages` : await r.text());
