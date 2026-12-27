# How we work

Parth decides. The AI builds, checks and says honestly what it did not check. This page is what a new session needs to know.

## The site today

- Live at www.parthtiwari.com since 27 December 2026. A push to `main` goes live in about half a minute.
- `main` is the only lasting branch. Make a short one for each piece of work, test it, merge it, delete it.
- Add files by name, never everything at once: this repository is public. Private notes live outside it.
- Next.js 16, React 19, TypeScript. Everything is static. No client-side libraries besides React.
- The first site, Paper and Worlds, was made with Astro. It ends at commit `635f271`.

## With Parth

- **Story before pictures, pictures before code.** Agree on the idea in words, show one still, then build.
- **Show, don't ask.** Decide small things yourself and say what you chose. Ask only when the answer changes the work.
- **Judge your own work first.** Look at every picture and every screen at full size, and redo what is not good enough before Parth sees it.
- **No full revamp.** Keep what Parth likes exactly as it is. Change only what was asked.
- **Plain and short.** Easy words, no jargon. Say what is done, what is not, and what was not checked.
- Parth often dictates by voice. Look for the meaning, not the exact word.
- A rule in a document may have been written by an AI. Do not present it as Parth's decision.
- Few helpers, and visible ones. Two at a time was enough for a review.

## Checking

1. The commands in `CLAUDE.md`, on desktop and phone.
2. **Look at frames.** These faults passed every test and were found by looking: a name cut off on phones, a missing painting, gaps in an underline.
3. **Changing code without changing the look:** compare the old and the new film pixel by pixel at about 25 moments per screen shape, with the clock stopped. The move from one HTML file to Next.js was proven this way: 0.000% different.
4. **A new test must fail on the old code.** Otherwise it proves nothing.
5. After going live, run the page checks against the real address too.
6. At most two browsers at once on a 12 GB computer, and never while measuring speed.

## Lessons

- A phone loads only the paintings whose names end in `Tall`. A check for a wide one is always false there.
- The page needs its full length in the first HTML. Otherwise links to `#work` and going back land in the wrong place, and lazy pictures load at once.
- `cacheComponents` in Next.js made unknown project addresses answer 200. They must answer 404.
- Changing the domain breaks more than the site: the resume, the profile, the search data and everything already sent.
- The resume lives in Google Drive, not here. The site opens the shared file, so "Manage versions" there updates the site and every link already sent. Uploading it as a new file would make a new link and break that.
- A resume and the site must tell the same numbers. Check both when one changes.
