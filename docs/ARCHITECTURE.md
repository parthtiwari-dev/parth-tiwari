# Architecture

Next.js App Router, React and TypeScript, hosted on Vercel. Every page is built ahead of time. There is no database and no server code that runs per visit.

## Two worlds, one page

**React** owns the words, links, project pages and the side panel. All of it is in the HTML before any script runs, so the site reads well without the film.

**The film** is plain JavaScript in `src/film`, drawing on one WebGL2 canvas. React only starts and stops it:

```
components/film/FilmStage.tsx   the HTML the film writes into (server)
components/film/Film.tsx        starts and stops the film (client)
film/mount.js                   mountFilm(): loading, scrolling, words, buttons
film/scenes/shots.js            the timetable: lengths and handovers
film/scenes/film.js             every shot, as a function of its own seconds
film/scenes/...                 the machine, the song stop, the billboards
film/engine/painter.js          draws textured pictures, roads and handovers
film/engine/sound.js            mixes the sound, loaded only when asked for
film/script.js                  every word inside the film
```

The film and React talk in one direction each: the film sends an `open-project` event, and asks `panelOpen()` whether to wait.

## Project stories

`src/components/stories` holds one component per project, and `index.tsx` lists them by id. Each is loaded only when its window is opened. `Room.tsx` puts the painting, the three facts, the story and the next window together. `parts.tsx` has the shared pieces: `Beat`, `Plate`, `Struck`, `Pick`, `Nerds`, `Honest`.

**The side panel is the only place a visitor reads about a project.** `/work/slug` shows the same room for search engines and for sent links, but nothing on the site offers it. That is Parth's decision.

`SongPlayer.tsx` plays the four parts of the film's song with their real levels. While it plays it sets `data-listening` on the page, and the film rests its own sound.

## How the film works

- One second of film is 92 pixels of page. Scrolling is time.
- A shot is a pure function of its seconds, so any moment can be drawn again exactly. That is what makes checks and pictures repeatable.
- `SHOTS` in `scenes/shots.js` lists the shots and their lengths. `TR` lists how one becomes the next.
- Two moments wait for the visitor: deleting the wrong line, and saying yes at the red light. After a while Parth does it instead.
- If the graphics card or the film's own code fails, the page falls back to the opening and the work. `npm run check:edges` tests these moments.

## Loading

- A phone loads only phone paintings, a computer only wide ones. Turning the screen fetches the other set.
- The film starts when the opening painting is here. The rest arrives in story order, four files at a time, and the film never runs ahead of it. A failed file is asked for once more.
- Sound is about 2.6 MB and loads only when it is switched on. It rests while the visitor is below the film.
- Slower devices get fewer pixels automatically.

**When you check whether a painting is loaded, remember that the wide one does not exist on a phone.** Their names end in `Tall`.

## Add or change a painting

Put the `.webp` in `src/assets/paintings`, keep its size in `src/film/data/manifest.json`, run `npm run media`. The tools that cut them are in Parth's private notes.

## Settings

| Variable | Where | What for |
| --- | --- | --- |
| `CONTACT_EMAIL` | Vercel | Shows an Email link in the footer. Without it the link is hidden |

The site's own address is in `src/config/site.ts`, only there.
