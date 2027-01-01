# Projects

`src/data/projects.ts` is the one list. The front page, the side panel, the project pages, the sitemap and `llms.txt` are all made from it.

| Project | Why | Page |
| --- | --- | --- |
| BeatMind | For money | `/work/beatmind` |
| Vivid | For money | `/work/vivid` |
| Arrivo | For money | `/work/arrivo` |
| Order Supervisor | For money | `/work/order-supervisor` |
| Tabla Tuner | For fun | `/work/tabla-tuner` |
| Tathya | For fun | `/work/tathya` |
| MedRAG | For fun | `/work/medrag` |
| UPI Fraud Engine | For fun | `/work/upi-fraud-engine` |
| OncoVerse | For fun | `/work/oncoverse` |
| Unfold | Out of laziness | `/work/unfold` |
| QueryPilot | Out of laziness | `/work/querypilot` |
| KajuPilot | Out of laziness | `/work/kajupilot` |
| Traffic predictor | Out of laziness | `/work/traffic-predictor` |

The reason next to each project still has to be confirmed by Parth.

## Where the words are

1. **The window**, in `src/data/projects.ts`: name, first line, when, my part, where it is now, links and the room's colours.
2. **The room**, in `src/components/stories`: the steps of the story and their pictures.
3. **For search engines**, in `content/projects/<slug>.json`: a summary and the tools.

The longest version of ten projects was public on the first site and is still in this repository's history. `git show 635f271:<path>` prints a file; look in `src/content/work`, `claims`, `notes` and `src/data/worlds`. Check a number again before using it.

## Where BeatMind's story comes from

Its repository is private. Read on 1 January 2027.

| Fact | Source |
| --- | --- |
| 24 days, alone | Git history, 25 July to 17 August 2026 |
| 200+ sign-ups | Parth, 27 December 2026 |
| 4.5 out of 5, first 93 ratings | The product's own feedback page, 31 August 2026. People chose to rate it, and nobody has measured who comes back |
| Every song was EDM | Pull request 16, 12 October 2026: the cause, 12 of 12 test requests, old and new compared by ear |
| The site worked, the product didn't | Changelog, 17 August 2026: a 308 from the bare address to `www`, which the GPU's POST did not follow. Uploads had a second fault of the same kind |
| About a minute to 23 seconds | Project memory, 12 August 2026: `onnxruntime-gpu` pinned. One of three steps, songs of different length |
| Crashes and late answers | Architecture document: saved stages, leases, a token per attempt |
| What it can't do | The first site's reviewed case study, 31 August 2026 |
| The song | Made and split by BeatMind, 27 December 2026 |

## Where the other stories come from

Read in January 2027, in each project's own repository or in the first site's checked records (`635f271`).

| Project | Facts and source |
| --- | --- |
| Vivid | 42 pictures, 5,188 s to 880 s, 0.35 against 0.70, the actor names: checked records. The four pictures are one real test run |
| Arrivo | 40 at once and 3 left, three rounds, naive check 40: `docs/ROADMAP.md`. Commits per day: git history, Indian time |
| Order Supervisor | What wakes the AI: `backend/agent/classifier.py`, middle setting. What closes an order: `backend/temporal/workflow.py` |
| Tabla Tuner | README and `docs/DECISIONS.md`. The drum in the room is made in the browser |
| Tathya | Three case files and the count of 13, read from the live site on 4 September 2026 |
| MedRAG | All 20 questions, what was found and why four were refused: `data/evaluation` and `docs/evaluation_results_final.md` |
| UPI Fraud Engine | Seven replayed days, 0.9106 and 0.8953: checked records and `docs/PHASE_5_README.md`. The payments are synthetic |
| OncoVerse | One of five entries: checked records. The screenshot is the committed version |
| Unfold | README |
| QueryPilot | 63, 67 and 70, up to three tries, question `hard_001`: README and its results file |
| KajuPilot | README and `docs/kajupilot_roadmap.md`. The note is the example in that plan |
| Traffic predictor | The notebook. Averages per road worked out from its own table. The speed is both an input and the source of the answer, so its 0.91 means nothing |

## Rules for numbers

- A number names its test, its size and what it does not prove.
- If it cannot be traced to a repository, a test or a live page, it does not go up.
- "Ran" is not "right", "faster" is not "shipped". Say which.

## Add a project

1. Paint its window, 460 by 352, into `src/assets/windows/`, and the same painting without its frame into `src/assets/rooms/`.
2. Add it to `src/data/projects.ts` and write its story in `src/components/stories`.
3. Add `content/projects/<slug>.json` for search engines.
4. Run `npm run check:pages`, and raise the page count in that script.
