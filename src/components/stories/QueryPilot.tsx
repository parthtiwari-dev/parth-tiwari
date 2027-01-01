'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

const SQL = `WITH customer_order_counts AS (
  SELECT customer_id, COUNT(order_id) AS order_count
  FROM orders
  GROUP BY customer_id
)
SELECT c.customer_id, c.name, c.email
FROM customers c
JOIN customer_order_counts coc
  ON c.customer_id = coc.customer_id
JOIN (SELECT AVG(order_count) AS avg_count
      FROM customer_order_counts) aoc
  ON coc.order_count > aoc.avg_count
LIMIT 1000;`;

function ThreeTries() {
  const [n, setN] = useState(0);
  return (
    <Plate
      className="tries"
      note="A real test question, number hard_001. The SQL is shortened a little. The first two tries were not kept."
    >
      <p className="ask">Find customers who have placed more orders than the average customer</p>
      <ol aria-live="polite">
        {[1, 2, 3].slice(0, n).map((t) => (
          <li key={t} data-ok={t === 3 || undefined}>
            <b>Try {t}</b>
            <span>{t === 3 ? 'It runs' : 'Didn’t work. Back to the AI'}</span>
          </li>
        ))}
      </ol>
      {n === 3 && <pre>{SQL}</pre>}
      <button type="button" className="do" onClick={() => setN(n === 3 ? 0 : n + 1)}>
        {n === 0 ? 'Ask it' : n === 3 ? 'Start again' : 'Try again'}
      </button>
    </Plate>
  );
}

const WHEN = [
  ['first', 'First try'],
  ['second', 'After fixing itself'],
] as const;
// Which 7 failed first is not important here, only how many.
const FAILED = [4, 13, 22, 37, 48, 55, 66];

function Seventy() {
  const [when, setWhen] = useState<'first' | 'second'>('second');
  return (
    <Plate className="seventy" note="70 questions about one test shop. It counts queries that ran.">
      <Pick label="When" options={WHEN} value={when} onPick={setWhen} />
      <div role="img" aria-label={when === 'first' ? '63 of 70 ran' : '67 of 70 ran'}>
        {Array.from({ length: 70 }, (_, i) => {
          const f = FAILED.indexOf(i);
          return (
            <i
              key={i}
              data-no={(when === 'first' ? f >= 0 : f >= 4) || undefined}
              data-back={(when === 'second' && f >= 0 && f < 4) || undefined}
            />
          );
        })}
      </div>
      <p className="big">
        {when === 'first' ? 63 : 67} <small>of 70 ran</small>
      </p>
    </Plate>
  );
}

export default function QueryPilot() {
  return (
    <>
      <Beat title="The SQL looked fine. The database disagreed.">
        <p>So the error goes back to the AI with the reason, and it gets up to three tries.</p>
        <ThreeTries />
      </Beat>
      <Beat title="Seven failed. Four of them fixed themselves.">
        <p>The other three never worked. Then it stops and tells you, and doesn&apos;t try forever.</p>
        <Seventy />
      </Beat>
      <Beat title="“It ran” doesn’t mean “it’s right”.">
        <p>
          A query can run perfectly and answer a different question. So you always see the SQL, not only the answer.
        </p>
        <Plate className="ways">
          <div>
            <b>Did it run?</b>
            <span>67 of 70</span>
          </div>
          <div className="wait">
            <b>Was it what you meant?</b>
            <span>Not measured</span>
          </div>
        </Plate>
      </Beat>
      <Nerds stack="Python, FastAPI, LangGraph, PostgreSQL, ChromaDB, Docker">
        <p>
          It first finds the few tables that matter, so the model never sees the whole database. A critic reads the SQL
          before it runs, and only reading is allowed. The safety check runs again after every fix, because a fixed
          query is a new query.
        </p>
      </Nerds>
      <Honest>
        Promise the answer is right. And 12 trick questions are counted on their own, not hidden in the 70.
      </Honest>
    </>
  );
}
