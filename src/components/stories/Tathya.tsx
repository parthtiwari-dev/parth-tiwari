'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate, Struck } from './parts';

// Three real case files as they stood on 4 September 2026. The subjects are left out on purpose.
const FILES = {
  a: { claims: 7, from: ['News', 'News'], said: 'No official statement yet. Only news reports.' },
  b: { claims: 3, from: ['News', 'News'], said: 'No official statement yet. Only news reports.' },
  c: {
    claims: 8,
    from: ['Government', 'News', 'News'],
    said: 'The government and the news both said something. Here is each.',
  },
};
const TABS = [
  ['a', 'File A'],
  ['b', 'File B'],
  ['c', 'File C'],
] as const;

function CaseFile() {
  const [id, setId] = useState<keyof typeof FILES>('c');
  const f = FILES[id];
  return (
    <Plate
      className="casefile"
      note="Three real files from 4 September 2026. I left out the subjects so you look at the shape."
    >
      <Pick label="Case file" options={TABS} value={id} onPick={setId} />
      <div className="paper" key={id}>
        <ul>
          {f.from.map((s, i) => (
            <li key={i} className={s === 'News' ? '' : 'gov'}>
              {s}
            </li>
          ))}
        </ul>
        <p>{f.said}</p>
        <small>{f.claims} things said, each with its link</small>
        <strong>You decide</strong>
      </div>
    </Plate>
  );
}

export default function Tathya() {
  return (
    <>
      <Beat title="Open a file. Look for the verdict.">
        <p>There isn&apos;t one. You see who spoke, what they said, and who stayed quiet.</p>
        <CaseFile />
      </Beat>
      <Beat title="My first idea was a truth score.">
        <p>
          An AI will happily give you one, even when nobody has any proof. So I took the judge out and kept the record.
        </p>
        <Plate className="bare">
          <Struck why="Now it says: this is what they said, and this is where.">The AI says: TRUE</Struck>
        </Plate>
      </Beat>
      <Beat title="One source looks like one source.">
        <p>A loud story can come from a single place. So every file shows how many sources stand behind it.</p>
        <Plate className="sources" note="All 13 files on that day. Nobody picked the topics by hand.">
          {[
            [4, 1],
            [7, 2],
            [2, 3],
          ].map(([files, each]) => (
            <div key={each}>
              <span aria-hidden="true">
                {Array.from({ length: files }, (_, i) => (
                  <i key={i}>
                    {Array.from({ length: each }, (_, j) => (
                      <b key={j} />
                    ))}
                  </i>
                ))}
              </span>
              <p>
                <strong>{files} files</strong> {each === 1 ? 'one source' : `${each === 2 ? 'two' : 'three'} sources`}
              </p>
            </div>
          ))}
        </Plate>
      </Beat>
      <Nerds stack="Python, FastAPI, PostgreSQL, Next.js">
        <p>
          Every source keeps its own record through each step, so grouping never loses who said what. A source that
          fails shows up as failed. It used to disappear quietly.
        </p>
      </Nerds>
      <Honest>
        Cover everything, or prove it&apos;s neutral. I haven&apos;t measured either. In the files I read that day, the
        independent news all came from one publisher, and you should know that.
      </Honest>
    </>
  );
}
