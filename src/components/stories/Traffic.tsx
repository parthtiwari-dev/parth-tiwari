'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Beat, Honest, Nerds, Plate } from './parts';

// Average minutes wasted per kilometre on each road, worked out from the project's own table of 8,936 rows.
const ROADS: [string, number][] = [
  ['Sony World Junction', 0.76],
  ['Sarjapur Road', 0.76],
  ['Anil Kumble Circle', 0.69],
  ['Trinity Circle', 0.67],
  ['100 Feet Road', 0.67],
  ['CMH Road', 0.64],
  ['South End Circle', 0.61],
  ['Ballari Road', 0.59],
  ['Jayanagar 4th Block', 0.58],
  ['Hebbal Flyover', 0.57],
  ['ITPL Main Road', 0.51],
  ['Marathahalli Bridge', 0.48],
  ['Yeshwanthpur Circle', 0.48],
  ['Silk Board Junction', 0.45],
  ['Tumkur Road', 0.43],
  ['Hosur Road', 0.42],
];

export default function Traffic() {
  return (
    <>
      <Beat title="My data says Silk Board is fine.">
        <p>Number 14 of 16. Ask anybody in Bangalore. I should have asked the data harder questions.</p>
        <Plate className="roads" note="Minutes wasted per kilometre, 2022 to 2024, in the table I downloaded.">
          <ol>
            {ROADS.map(([name, m], i) => (
              <li
                key={name}
                className={name.startsWith('Silk') ? 'silk' : ''}
                style={{ '--w': m / 0.76, '--n': i } as CSSProperties}
              >
                <span>{name}</span>
                <b>{m.toFixed(2)}</b>
              </li>
            ))}
          </ol>
        </Plate>
      </Beat>
      <Beat title="It scored 0.91. It had seen the answer.">
        <p>
          I worked out the wasted minutes from the speed. Then I gave the model the speed. That&apos;s an open-book
          exam.
        </p>
        <Plate className="loop">
          <div>
            <b>Average speed</b>
            <span>makes the answer</span>
            <span>and is given to the model</span>
            <b>Minutes wasted</b>
            <b>The model</b>
          </div>
        </Plate>
      </Beat>
      <Beat title="Two months later I caught the same trick.">
        <p>My fraud model also scored too well, because one column knew the answer. That time I went looking.</p>
        <p>
          <Link className="do" href="/work/upi-fraud-engine" data-project="upi">
            See that one
          </Link>
        </p>
      </Beat>
      <Nerds stack="Python, NumPy, pandas, scikit-learn">
        <p>
          I wrote the linear regression and its gradient descent by hand in NumPy first, then compared it with
          scikit-learn, Ridge and Lasso. 8,936 rows, 20% kept aside for the test. R² 0.91, for the reason above.
        </p>
      </Nerds>
      <Honest>Tell you when to leave home. No live traffic, and a table that likes Silk Board.</Honest>
    </>
  );
}
