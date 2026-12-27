import openTall from '@/assets/paintings/openTall.webp';
import openWide from '@/assets/paintings/openWide.webp';
import petals from '@/assets/paintings/petals.webp';
import { CHAT } from '@/film/script.js';
import { SITE } from '@/config/site';
import { LENGTH, PPS } from '@/film/scenes/shots.js';
import { Film } from './Film';

// Known before any script runs, so the page has its real length at once and links to #work land in the right place.
const height = `calc(${Math.round(LENGTH * PPS)}px + 100vh)`;

/** Everything the film writes into, as plain HTML. src/film/mount.js brings it to life. */
export function FilmStage() {
  return (
    <Film>
      <link rel="preload" as="image" href={openWide.src} media="(min-aspect-ratio: 4/5)" fetchPriority="high" />
      <link rel="preload" as="image" href={openTall.src} media="(max-aspect-ratio: 4/5)" fetchPriority="high" />
      <link rel="preload" as="image" href={petals.src} />
      <div className="load" role="status" aria-label="Loading">
        <i />
        <b aria-hidden="true">0</b>
        <span>Loading the day</span>
      </div>
      <section id="film" style={{ height }} aria-label="On my way, a short film you scroll">
        <div className="stage">
          <div className="intro">
            <h1>{SITE.name}</h1>
            <p>
              <b>
                {SITE.role} in {SITE.city}.
              </b>{' '}
              {SITE.line}
            </p>
          </div>
          <div className="chat" aria-label="Messages">
            {CHAT.map((m) => (
              <div key={m.text} className={m.who === 'me' ? 'msg me' : 'msg'}>
                <small>{m.who === 'me' ? 'Parth' : 'You'}</small>
                {m.text}
              </div>
            ))}
          </div>
          <div className="stack" aria-hidden="true">
            <time />
            <div />
          </div>
          <div className="title" aria-hidden="true">
            <span lang="kn">ಬರ್ತಾ ಇದ್ದೀನಿ</span>
            <b>On my way</b>
          </div>
          <p className="five" aria-hidden="true">
            6:00 <small>PM</small>
          </p>
          <div className="boards" />
          <div className="spots" />
          <div className="phone" role="status" hidden />
          <div className="rows" />
          <div className="stop">
            <p className="big" />
            <p className="tell" />
            <p className="small" />
            <p className="go" />
          </div>
          <button className="goon" type="button" hidden>
            Keep going
          </button>
          <p className="digits" aria-hidden="true" />
          <p className="say" aria-live="polite" />
          <div className="foot">
            <div className="clock">
              <button className="play" type="button">
                <i aria-hidden="true" />
                <b>Pause</b>
              </button>
              <time>7:00 AM</time>
            </div>
            <p className="hint">Scroll at your own pace</p>
            <button className="snd" type="button" aria-pressed="false">
              Sound on
            </button>
          </div>
        </div>
      </section>
    </Film>
  );
}
