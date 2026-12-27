# On my way

The website of [Parth Tiwari](https://www.parthtiwari.com), AI engineer in Bengaluru.

It is a short painted film you scroll: one day in Bangalore, one bug, one launch at midnight. Under the film is everything Parth builds. The day is made up. The bugs, the fixes and the numbers are real.

## Run it

You need Node 22.12 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site the way Vercel does |
| `npm run check -- --part morning` | Lives the first half of the day like a visitor. Also `--part evening` and `--phone` |
| `npm run check:pages` | Checks every page, old link, search file, right click and the side panel |
| `npm run check:edges` | The awkward moments: a turned phone, a failed file, no graphics card, less motion |
| `npm run shots -- --at 6.6,41,119` | Takes pictures of the film at those seconds |
| `npm run media` | Run after adding or removing a painting or a sound |

The checks run against a site that is already running: `npm run build && npm start`.

## Where things are

```
content/        checked facts about the projects
docs/           how the site is designed, built and planned
public/         fonts and the resume, served as they are
scripts/        checks and small tools
src/
  app/          addresses: the front page, /work/..., sitemap, robots, llms.txt
  assets/       paintings, sounds, lit windows, real screenshots
  components/   React, by area: film, projects, layout, seo
  config/       the site's address, name and links, in one place
  data/         the 13 projects
  film/         the film: engine, scenes, script
  lib/          facts and structured data for search
  styles/       one file per part of the page
```

Start with [docs/README.md](docs/README.md).

## Built with

Next.js, React and TypeScript. The film is drawn by a small WebGL2 painter written for it, with no 3D or animation library.

## Using this

You are welcome to read the code and learn from it. The paintings, words, photos and the resume are Parth's: please don't reuse them.
