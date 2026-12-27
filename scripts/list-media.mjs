// Writes the two lists the film loads from: src/film/media/paintings.js and sounds.js.
// Run it after adding, removing or renaming a file in src/assets/paintings or src/assets/sound.
import { readdirSync, writeFileSync } from 'node:fs';

const list = (folder, ext) =>
  readdirSync(`src/assets/${folder}`)
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => `  ${f.slice(0, -ext.length)}: new URL('../../assets/${folder}/${f}', import.meta.url).href,`)
    .join('\n');

const note = '// Written by scripts/list-media.mjs. Do not edit by hand.\n';
writeFileSync(
  'src/film/media/paintings.js',
  `${note}const paintings = {\n${list('paintings', '.webp')}\n};\nexport default paintings;\n`,
);
writeFileSync(
  'src/film/media/sounds.js',
  `${note}const sounds = {\n${list('sound', '.mp3')}\n};\nexport default sounds;\n`,
);
