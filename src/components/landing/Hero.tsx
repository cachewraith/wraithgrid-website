import { useRef, useState, type KeyboardEvent } from 'react'
import { SCREENS } from '../../content'
import { docsPath } from '../../lib/docs'
import type { OS } from '../../lib/os'
import type { Release } from '../../lib/release'
import { nextTab } from '../../lib/tabs'
import { ScreenIcon } from '../icons'
import { ScreenPicture } from '../Picture'
import { PrimaryDownload } from '../PrimaryDownload'
import { TOP_ID } from '../Sidebar'

/** public/theme-init.js preloads the first picture with the same sizes: keep them equal. */
const SIZES = '(min-width: 1440px) 1100px, (min-width: 1000px) calc(100vw - 340px), 100vw'

/** The app's screens, one at a time, under tabs like the app's own. */
function Viewer() {
  const [index, setIndex] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const screen = SCREENS[index]
  if (!screen) return null

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next = nextTab(e.key, index, SCREENS.length)
    if (next === null) return
    e.preventDefault()
    setIndex(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="viewer">
      <div className="tabs" role="tablist" aria-label="Screens of the app" onKeyDown={onKeyDown}>
        {SCREENS.map((s, i) => (
          <button
            key={s.name}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`screen-tab-${s.name}`}
            aria-selected={i === index}
            aria-controls="screen-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => {
              setIndex(i)
            }}
          >
            <ScreenIcon name={s.name} />
            {s.tab}
          </button>
        ))}
      </div>
      <figure role="tabpanel" id="screen-panel" aria-labelledby={`screen-tab-${screen.name}`}>
        <div key={screen.name} className="viewer-shot fade-in">
          <ScreenPicture screen={screen} sizes={SIZES} />
        </div>
        <figcaption>{screen.caption}</figcaption>
      </figure>
    </div>
  )
}

export function Hero({ os, release }: { os: OS; release: Release | null }) {
  return (
    <section id={TOP_ID} className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">All your coding agents, side by side.</h1>
      <p className="hero-lede">
        Beekumi is a desktop app for running several coding agents at once. Every chat and terminal
        has its own account and its own project folder, and they all work at the same time.
      </p>
      <div className="hero-actions">
        <PrimaryDownload os={os} release={release} />
        <a className="btn btn-secondary" href={docsPath('', import.meta.env.BASE_URL)}>
          Read the docs
        </a>
      </div>
      <p className="hero-note">Free and open source, for Windows, macOS and Linux.</p>
      <Viewer />
    </section>
  )
}
