import { FEATURE_GROUPS } from '../../content'
import { docsPath } from '../../lib/docs'
import { ArrowIcon } from '../icons'
import { CloseupPicture } from '../Picture'

const BASE = import.meta.env.BASE_URL

export function Features() {
  return (
    <section id="features" className="features" aria-labelledby="features-title">
      <h2 id="features-title">Features</h2>
      {FEATURE_GROUPS.map((g) => (
        <article key={g.id} className="block" aria-labelledby={`feature-${g.id}`}>
          <header className="block-head">
            <h3 id={`feature-${g.id}`}>{g.title}</h3>
            <p>{g.body}</p>
            <a className="more" href={docsPath(g.docs.slug, BASE)}>
              {g.docs.label}
              <ArrowIcon />
            </a>
          </header>
          <div className="block-body">
            {g.closeup && (
              <div className={`closeup closeup-${g.closeup.name}`}>
                <CloseupPicture closeup={g.closeup} />
              </div>
            )}
            <dl className="pairs">
              {g.features.map((f) => (
                <div key={f.title}>
                  <dt>{f.title}</dt>
                  <dd>{f.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      ))}
    </section>
  )
}
