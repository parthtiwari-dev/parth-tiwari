'use client';

import { useState } from 'react';
import { Beat, Honest, Nerds, Plate } from './parts';

// The 20 test questions with what was found and used, from ragas_results.json, 3 February 2026.
const Q: [string, number, number][] = [
  ['What are the common side effects of warfarin?', 8, 3],
  ['Which side effects of warfarin need a doctor at once?', 8, 6],
  ['What does atorvastatin do to muscles?', 8, 3],
  ['What side effects should I watch for with metformin?', 8, 4],
  ['What does ibuprofen do to the stomach?', 8, 2],
  ['Which drugs raise the bleeding risk with warfarin?', 8, 3],
  ['Can I take ibuprofen with lisinopril?', 8, 0],
  ['What happens if I take ciprofloxacin with antacids?', 8, 1],
  ['Does atorvastatin interact with grapefruit juice?', 8, 3],
  ['Which medicines should I avoid while taking metformin?', 8, 2],
  ['Who should not take warfarin?', 8, 0],
  ['Is amoxicillin safe during pregnancy?', 8, 1],
  ['Can I take ibuprofen if I have kidney disease?', 5, 0],
  ['Who should not take lisinopril?', 8, 2],
  ['What is the usual dose of metformin for type 2 diabetes?', 8, 1],
  ['How does the warfarin dose change for older people?', 8, 4],
  ['What is the most paracetamol an adult can take in a day?', 8, 1],
  ['How does warfarin stop blood clots?', 8, 2],
  ['How does atorvastatin work?', 8, 0],
  ['How does lisinopril lower blood pressure?', 8, 2],
];

// Why it refused, from the same report.
const WHY: Record<number, string> = {
  6: 'nothing about the two together',
  10: 'it read like a request for advice',
  12: 'that is a question for a doctor',
  18: 'none of them explained it',
};

function Shelf() {
  const [at, setAt] = useState(12);
  const [q, found, used] = Q[at];
  return (
    <Plate
      className="shelf"
      note="The real test from 3 February 2026, questions shortened a little. Not medical advice."
    >
      <div className="bottles" role="group" aria-label="20 test questions">
        {Q.map(([text, , u], i) => (
          <button
            key={text}
            type="button"
            aria-label={text}
            aria-pressed={i === at}
            data-no={!u || undefined}
            onClick={() => setAt(i)}
          />
        ))}
      </div>
      <div className="paper" aria-live="polite">
        <p>{q}</p>
        <div className="pages" aria-hidden="true">
          {Array.from({ length: found }, (_, i) => (
            <i key={`${at}-${i}`} className={i < used ? 'used' : ''} />
          ))}
        </div>
        <small>
          Found {found} passages, {used ? `used ${used}` : `but ${WHY[at]}`}
        </small>
        <strong className={used ? '' : 'no'}>{used ? 'Answered, with its sources' : '“I can’t answer that.”'}</strong>
      </div>
    </Plate>
  );
}

export default function MedRag() {
  return (
    <>
      <Beat title="20 questions. Four times it said no.">
        <p>
          Each bottle is one question. The dark ones are where it had no proof, or where only a doctor should answer.
        </p>
        <Shelf />
      </Beat>
      <Beat title="It read more and understood less.">
        <p>I gave it a second way to search. It brought back pages that looked right and weren&apos;t.</p>
        <Plate className="ways">
          <div>
            <b>Search by meaning</b>
            <span>Kept</span>
          </div>
          <div className="out">
            <b>Search by meaning and by words</b>
            <span>Taken out</span>
          </div>
        </Plate>
      </Beat>
      <Beat title="A smooth sentence is not proof.">
        <p>
          At first I judged answers by how well they read. Bad idea with medicine. Now each of these gets its own test.
        </p>
        <Plate className="ways">
          {['Did it find the right page?', 'Did it stay with that page?', 'Did it know when to stop?'].map((q) => (
            <div key={q}>
              <b>{q}</b>
              <span>Own score</span>
            </div>
          ))}
        </Plate>
      </Beat>
      <Nerds stack="Python, FastAPI, ChromaDB, BM25, RAGAS, Streamlit">
        <p>
          FDA and NICE documents, cut into passages that remember where they came from. Writing starts only after the
          evidence check passes. I compared vector, BM25 and hybrid search, and plain vector won, on a test of only five
          questions.
        </p>
      </Nerds>
      <Honest>
        Replace a doctor, or even a bigger library. “How does atorvastatin work?” has an answer. My documents just
        didn&apos;t. And 20 questions is a small test.
      </Honest>
    </>
  );
}
