import { GALLERY, SPOTLIGHTS } from '../content'
import { Screenshot } from './Screenshot'

/** The app's main screens, one per row: what it does beside the screen itself. */
export function Spotlights() {
  return (
    <section id="features" className="section spotlights" aria-label="Main screens">
      <div className="container">
        {SPOTLIGHTS.map((s) => (
          <article key={s.shot} className="spot" aria-labelledby={`spot-${s.shot}`}>
            <div className="spot-copy">
              <p className="eyebrow">{s.eyebrow}</p>
              <h2 id={`spot-${s.shot}`}>{s.title}</h2>
              <p className="spot-body">{s.body}</p>
              <ul className="spot-points">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="spot-media">
              <Screenshot
                className="shot"
                name={s.shot}
                alt={GALLERY.find((g) => g.name === s.shot)?.alt ?? ''}
                sizes="(min-width: 1100px) 800px, calc(100vw - 40px)"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
