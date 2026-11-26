import { useEffect, useState } from 'react'
import { pageMeta } from '../content'
import type { ThemeMode } from '../lib/theme'
import { SOURCE_URL, WEB_APP_URL } from '../lib/release'
import { docsPath } from '../lib/docs'
import { pagePath, type PageId } from '../lib/pages'
import { sectionPath } from '../lib/sections'
import { ExternalLink } from './ExternalLink'
import { GitHubIcon, MenuIcon } from './icons'
import { ThemeToggle } from './ThemeToggle'

const BASE = import.meta.env.BASE_URL

type Current = 'docs' | PageId

/** [href, label, the page that marks it current]. */
const LINKS: readonly (readonly [string, string, Current | null])[] = [
  [sectionPath('features', BASE), 'Features', null],
  [docsPath('', BASE), 'Docs', 'docs'],
  [pagePath('changelog', BASE), pageMeta('changelog').nav, 'changelog'],
  [sectionPath('install', BASE), 'Install', null],
  [sectionPath('faq', BASE), 'FAQ', null],
]

interface Props {
  /** The docs and the standalone pages mark their nav link as current. */
  current?: Current
  themeMode: ThemeMode
  onThemeChange: (mode: ThemeMode) => void
}

function Links({ current, onPick }: { current: Current | undefined; onPick?: () => void }) {
  return (
    <ul>
      {LINKS.map(([href, label, page]) => (
        <li key={href}>
          <a
            href={href}
            aria-current={current !== undefined && current === page ? 'page' : undefined}
            onClick={onPick}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Nav({ current, themeMode, onThemeChange }: Props) {
  const [open, setOpen] = useState(false)

  // The phone menu closes on Escape, and when the window grows past the phone layout.
  useEffect(() => {
    if (!open) return
    // Matches the breakpoint in sections.css where the links move into the bar.
    const wide = window.matchMedia('(min-width: 880px)')
    const close = () => {
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', close)
    return () => {
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <header className={open ? 'nav is-open' : 'nav'}>
      <div className="nav-inner">
        <a className="brand" href={BASE}>
          <img src={`${BASE}icon.svg`} alt="" width="28" height="28" />
          <span>Wraithgrid</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <Links current={current} />
        </nav>
        <div className="nav-actions">
          <ExternalLink className="icon-button" href={SOURCE_URL} title="Source code on GitHub">
            <GitHubIcon />
            <span className="visually-hidden">Source code on GitHub</span>
          </ExternalLink>
          <ThemeToggle mode={themeMode} onChange={onThemeChange} />
          {/* The web app (work on your computer's projects from a browser): Log in / Sign up,
              as Claude and ChatGPT put them. */}
          <a className="nav-login" href={`${WEB_APP_URL}/login`}>
            Log in
          </a>
          <a className="btn btn-primary nav-signup" href={`${WEB_APP_URL}/signup`}>
            Sign up
          </a>
          <button
            type="button"
            className="icon-button nav-menu-button"
            aria-expanded={open}
            aria-controls="nav-menu"
            onClick={() => {
              setOpen((o) => !o)
            }}
          >
            <MenuIcon open={open} />
            <span className="visually-hidden">Menu</span>
          </button>
        </div>
      </div>
      <nav id="nav-menu" className="nav-menu" aria-label="Menu" hidden={!open}>
        <Links
          current={current}
          onPick={() => {
            setOpen(false)
          }}
        />
        <div className="nav-menu-auth">
          <a className="btn btn-secondary" href={`${WEB_APP_URL}/login`}>
            Log in
          </a>
          <a className="btn btn-primary" href={`${WEB_APP_URL}/signup`}>
            Sign up
          </a>
        </div>
      </nav>
    </header>
  )
}
