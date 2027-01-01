'use client';

import { useMemo, useState } from 'react';
import { Beat, Honest, Nerds, Pick, Plate } from './parts';

// The seven replayed days, 1 to 7 June 2025: frauds caught, frauds missed, false alarms, payments.
const DAYS = {
  all: [85, 616, 28, 22071],
  d1: [11, 92, 5, 3101],
  d2: [15, 106, 5, 3896],
  d3: [16, 112, 0, 3105],
  d4: [11, 86, 8, 3783],
  d5: [17, 107, 0, 3352],
  d6: [11, 46, 2, 2575],
  d7: [4, 67, 8, 2259],
} as const;
const PICK = [
  ['all', 'All week'],
  ['d1', '1'],
  ['d2', '2'],
  ['d3', '3'],
  ['d4', '4'],
  ['d5', '5'],
  ['d6', '6'],
  ['d7', '7'],
] as const;

function Frauds() {
  const [day, setDay] = useState<keyof typeof DAYS>('all');
  const [caught, missed, wrong, payments] = DAYS[day];
  const { lit, dark, rows } = useMemo(() => {
    const all = caught + missed,
      wide = all > 200 ? 42 : 21,
      gap = 420 / wide;
    const dot = (i: number) => `M${((i % wide) + 0.5) * gap} ${(Math.floor(i / wide) + 0.5) * gap}h0`;
    const order = Array.from({ length: all }, (_, i) => i);
    // Spread the caught ones evenly among the rest.
    const on = new Set(order.filter((i) => Math.floor(((i + 1) * caught) / all) > Math.floor((i * caught) / all)));
    return {
      lit: order
        .filter((i) => on.has(i))
        .map(dot)
        .join(''),
      dark: order
        .filter((i) => !on.has(i))
        .map(dot)
        .join(''),
      rows: Math.ceil(all / wide) * gap,
    };
  }, [caught, missed]);
  return (
    <Plate className="frauds" note="Made-up payments, replayed day by day for a week in June 2025.">
      <Pick label="Day" options={PICK} value={day} onPick={setDay} />
      <svg
        viewBox={`0 0 420 ${rows}`}
        role="img"
        aria-label={`${caught} frauds caught and ${missed} missed`}
        data-big={day !== 'all' || undefined}
      >
        <path d={dark} />
        <path className="lit" d={lit} />
      </svg>
      <p className="says" aria-live="polite">
        {payments.toLocaleString('en-IN')} payments, {caught + wrong} checked. <b>{caught} frauds caught</b>, {missed}{' '}
        missed, {wrong} false alarms.
      </p>
    </Plate>
  );
}

const COLUMN = [
  ['in', 'With that column'],
  ['out', 'Without it'],
] as const;

function Leak() {
  const [has, setHas] = useState<'in' | 'out'>('in');
  return (
    <Plate className="leak">
      <Pick label="The column" options={COLUMN} value={has} onPick={setHas} />
      <p className="big" key={has}>
        {has === 'in' ? '0.911' : '0.895'}
      </p>
      <p className="says">{has === 'in' ? 'Looks better. It is cheating.' : 'Looks worse. It is real.'}</p>
    </Plate>
  );
}

export default function UpiFraud() {
  return (
    <>
      <Beat title="It caught 85 frauds. It missed 616.">
        <p>
          A team can only check so many payments a day. So it may point at 1 in 200, and no more. Each dot is one fraud.
        </p>
        <Frauds />
      </Beat>
      <Beat title="The score was too good, so I went looking.">
        <p>One column knew the answer. It only existed because the payments were made up. I took it out.</p>
        <Leak />
      </Beat>
      <Beat title="Two true numbers can still make a lie.">
        <p>When it raises its hand, how often is it right? It depends on the test. I once showed only the nice one.</p>
        <Plate className="twobars">
          <div>
            <i style={{ width: '92%' }} />
            <p>
              <b>92%</b> in the exam, on 85,429 payments
            </p>
          </div>
          <div>
            <i style={{ width: '75%' }} />
            <p>
              <b>75%</b> in the week that felt real
            </p>
          </div>
        </Plate>
      </Beat>
      <Nerds stack="Python, XGBoost, FastAPI, Streamlit">
        <p>
          482 features, each built only from what was known before the payment. The model and its preprocessing are
          frozen before the replay starts. The threshold comes from a 0.5% alert budget, not from the best-looking
          score.
        </p>
      </Nerds>
      <Honest>
        Catch most fraud. At this budget it finds about 1 in 8. And it has only ever seen made-up payments, never a real
        bank&apos;s.
      </Honest>
    </>
  );
}
