import Image from 'next/image';
import Link from 'next/link';
import { LINKS } from '@/config/site';
import { PROJECTS, REASONS } from '@/data/projects';
import { Footer } from '@/components/layout/Footer';

/** Under the film: a note from Parth, then every project as a lit window. */
export function WorkSection() {
  return (
    <section id="work">
      <div className="wrap">
        <div className="note">
          <time>12:04 AM</time>
          <p>
            Hi, I&apos;m Parth. I joined Stick and Dot as an intern in March. By July I was leading its AI music
            product. I use AI all day and I don&apos;t trust it blindly, so I build the checks too.
          </p>
          <p>
            My friends say I&apos;m very straightforward. So: I&apos;m on a contract now, and I want a full-time job
            with one team, building something big.
          </p>
          <p>If that&apos;s you, say hi.</p>
          <p className="go">
            <a className="call" href={LINKS.call}>
              Book a call
            </a>
            <a href={LINKS.whatsapp}>WhatsApp</a>
          </p>
        </div>
        <h2>Everything I build</h2>
        <div className="cols">
          {REASONS.map((why) => (
            <div key={why}>
              <h3>{why}</h3>
              <ul>
                {PROJECTS.filter((p) => p.why === why).map((p) => (
                  <li key={p.id}>
                    <Link href={`/work/${p.slug}`} data-project={p.id} prefetch={false}>
                      <Image src={p.window} alt="" sizes="(max-aspect-ratio: 4/5) 46vw, 230px" draggable={false} />
                      <b>{p.name}</b>
                      <span>{p.short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </section>
  );
}
