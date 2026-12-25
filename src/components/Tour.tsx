import { useRef, useState, type KeyboardEvent } from 'react'
import { GALLERY, HERO_ALT, HERO_TABS } from '../content'
import { ArrowIcon } from './icons'
import { Screenshot } from './Screenshot'
import { SectionHead } from './SectionHead'

const BASE = import.meta.env.BASE_URL
const SHOT_SIZES = '(min-width: 1300px) 1240px, 100vw'

/** Tabs over one screenshot at a time: the app's main screens, right under the headline. */
function ProductViewer() {
  const [index, setIndex] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tab = HERO_TABS[index] ?? HERO_TABS[0]
  if (!tab) return null
  const alt =
    tab.shot === 'grid-dark' ? HERO_ALT : (GALLERY.find((g) => g.name === tab.shot)?.alt ?? '')

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const n = HERO_TABS.length
    const next =
      e.key === 'ArrowRight'
        ? (index + 1) % n
        : e.key === 'ArrowLeft'
          ? (index - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : null
    if (next === null) return
    e.preventDefault()
    setIndex(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="viewer">
      <div className="viewer-tabs" role="tablist" aria-label="App screens" onKeyDown={onKeyDown}>
        {HERO_TABS.map((t, i) => (
          <button
            key={t.shot}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`viewer-tab-${t.shot}`}
            aria-selected={i === index}
            aria-controls="viewer-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => {
              setIndex(i)
            }}
          >
            <span className="viewer-num">{String(i + 1).padStart(2, '0')}</span>
            {t.label}
          </button>
        ))}
      </div>
      <figure
        className="viewer-panel"
        role="tabpanel"
        id="viewer-panel"
        aria-labelledby={`viewer-tab-${tab.shot}`}
      >
        <div className="viewer-shot">
          {tab.shot === 'grid-dark' ? (
            <>
              {/* Both themes are in the HTML and CSS shows one; the hidden one is lazy, so it
                  never loads. public/theme-init.js preloads the visible one. */}
              <Screenshot className="only-dark" name="grid-dark" alt={alt} sizes={SHOT_SIZES} />
              <Screenshot className="only-light" name="grid-light" alt={alt} sizes={SHOT_SIZES} />
            </>
          ) : (
            <Screenshot
              key={tab.shot}
              className="fade-in"
              name={tab.shot}
              alt={alt}
              sizes={SHOT_SIZES}
            />
          )}
        </div>
        <figcaption>
          <span key={tab.shot} className="fade-in">
            {tab.caption}
          </span>
          <a href={`${BASE}screenshots/${tab.shot}.png`} target="_blank" rel="noopener noreferrer">
            Full size
            <ArrowIcon />
          </a>
        </figcaption>
      </figure>
    </div>
  )
}

/** A tour of the app's other screens, one screenshot per tab. */
export function Tour() {
  return (
    <section id="tour" className="section" aria-labelledby="tour-title">
      <div className="container">
        <SectionHead id="tour-title" eyebrow="Tour" title="The rest of the app, on a real screen">
          Real screenshots of Wraithgrid 2.15. Pick a screen, or open it full size.
        </SectionHead>
        <ProductViewer />
      </div>
    </section>
  )
}
