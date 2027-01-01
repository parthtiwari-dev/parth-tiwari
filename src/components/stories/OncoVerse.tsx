'use client';

import Image from 'next/image';
import screen from '@/assets/screenshots/oncoverse.webp';
import { Beat, Honest, Nerds, Plate } from './parts';

export default function OncoVerse() {
  return (
    <>
      <Beat title="Touch the body, and it explains itself.">
        <p>A report says a word you have never heard. Here you can turn it around and look at it.</p>
        <Plate className="photo" note="The real thing: a small tumour inside the thyroid, step 3 of 6.">
          <Image
            src={screen}
            alt="OncoVerse showing a simple 3D thyroid with a small tumour inside, and six steps below it"
            sizes="(max-width: 720px) 92vw, 620px"
            draggable={false}
          />
        </Plate>
      </Beat>
      <Beat title="Five shelves. One is full.">
        <p>I could fill the other four with pretty 3D by tonight. But this is cancer. No sources, no page.</p>
        <Plate className="jars">
          <div role="img" aria-label="Five jars. One is full and four are empty">
            {[1, 0, 0, 0, 0].map((full, i) => (
              <i key={i} data-full={full || undefined} />
            ))}
          </div>
        </Plate>
      </Beat>
      <Beat title="Written is not the same as checked.">
        <p>The one finished page still waits for a doctor, and it says so on the page.</p>
        <Plate className="ways">
          <div>
            <b>Written, with sources</b>
            <span>Yes</span>
          </div>
          <div className="wait">
            <b>Checked by a doctor</b>
            <span>Not yet</span>
          </div>
        </Plate>
      </Beat>
      <Nerds stack="TypeScript, React, Three.js, Vite">
        <p>
          “Complete” and “medically reviewed” are two different fields. What the atlas shows follows those fields, not
          the 3D models, so an empty page can never look finished.
        </p>
      </Nerds>
      <Honest>Tell you what you have, or what to do about it. It explains. It doesn&apos;t diagnose.</Honest>
    </>
  );
}
