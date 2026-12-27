# Working on this repository

Parth Tiwari's portfolio: a painted WebGL film in a Next.js site. Read `docs/README.md` and `docs/WORKING.md` first, then the document for the part you touch.

@AGENTS.md

## Rules

- **This repository is public.** Read "What never goes in this repository" in `docs/ABOUT.md` before adding any file or text.
- Never invent a fact, number, client or link. `docs/PROJECTS.md` has the rules for numbers.
- Words on the site: plain, first person, short. No em dashes.
- Ask before merging to `main`: it goes live at once.
- `src/data/projects.ts` is the only list of projects, `src/config/site.ts` the only place for the address and links.
- The film is plain JavaScript on purpose. Keep every shot a pure function of its seconds.
- Before adding a dependency, say why. Today there are three: next, react, react-dom.
- Reduced motion, keyboard and phone must keep working.

## Before you say it works

1. `npm run build`, then `npm start`.
2. `npm run check:pages`, `npm run check:edges`, and `npm run check` for both parts, on desktop and with `--phone`.
3. If the film changed, take pictures with `npm run shots` and look at them. Passing checks have missed a missing painting before.

If a change makes a document wrong, fix the document in the same commit.
