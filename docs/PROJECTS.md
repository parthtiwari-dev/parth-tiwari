# Projects

`src/data/projects.ts` is the one list. The front page, the side panel, the project pages, the sitemap and `llms.txt` are all made from it.

| Project | Why | Page | Longer facts |
| --- | --- | --- | --- |
| BeatMind | For money | `/work/beatmind` | yes |
| Vivid | For money | `/work/vivid` | yes |
| Arrivo | For money | `/work/arrivo` | not yet |
| Order Supervisor | For money | `/work/order-supervisor` | yes |
| Tabla Tuner | For fun | `/work/tabla-tuner` | not yet |
| Tathya | For fun | `/work/tathya` | yes |
| MedRAG | For fun | `/work/medrag` | yes |
| UPI Fraud Engine | For fun | `/work/upi-fraud-engine` | yes |
| OncoVerse | For fun | `/work/oncoverse` | yes |
| Unfold | Out of laziness | `/work/unfold` | not yet |
| QueryPilot | Out of laziness | `/work/querypilot` | yes |
| KajuPilot | Out of laziness | `/work/kajupilot` | not yet |
| Traffic predictor | Out of laziness | `/work/traffic-predictor` | not yet |

The reason next to each project still has to be confirmed by Parth.

## Two layers of facts

1. **The card**, in `src/data/projects.ts`: one line, what broke, what was done, one number.
2. **The longer facts**, in `content/projects/<slug>.json`: what it is, the problem, how it works and what it is built with. They were checked against the projects' own repositories in August and September 2026.

The longest version of ten projects, with decisions, failures and measurements, was public on the first site and is still in this repository's history. `git show 635f271:<path>` prints a file; look in `src/content/work`, `claims` and `notes`. Check a number again before using it.

## Rules for numbers

- A number names its test, its size and what it does not prove.
- If it cannot be traced to a repository, a test or a live page, it does not go up.
- "Ran" is not "right", "faster" is not "shipped". Say which.

## Add a project

1. Paint its window, 460 by 352, into `src/assets/windows/`.
2. Add it to `src/data/projects.ts`.
3. Add `content/projects/<slug>.json` if there is more to say.
4. Run `npm run check:pages`, and raise the page count in that script.
