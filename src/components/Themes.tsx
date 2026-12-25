import { docsPath } from '../lib/docs'
import { ArrowIcon } from './icons'
import { SectionHead } from './SectionHead'
import { ThemeCards } from './ThemeCards'

/** Landing section: the eleven built-in themes, and a pointer to making your own. */
export function Themes() {
  return (
    <section id="themes" className="section" aria-labelledby="themes-title">
      <div className="container">
        <SectionHead id="themes-title" eyebrow="Themes" title="Eleven themes, or make your own">
          Graphite, Iris and Sand come in dark and light, next to the classic five. Pick one in
          Settings → Appearance, follow your OS between a dark and a light one, edit any of them
          live with Customize…, or install a theme someone shared from Browse community….
        </SectionHead>

        <ThemeCards
          extra={
            <a className="theme-make" href={docsPath('themes', import.meta.env.BASE_URL)}>
              <span className="theme-make-title">Make your own</span>
              <span className="theme-make-body">
                A JSON file with a name and a few colors. Customize… edits any theme live.
              </span>
              <ArrowIcon />
            </a>
          }
        />
      </div>
    </section>
  )
}
