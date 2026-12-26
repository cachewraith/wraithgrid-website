import { useEffect, useState, type ReactNode } from 'react'
import { pagePath } from '../lib/pages'
import { REPO_URL, SOURCE_URL, WEB_APP_URL, releaseAnchor } from '../lib/release'
import { formatUsers } from '../lib/stats'
import type { useTheme } from '../hooks/useTheme'
import { Brand } from './Brand'
import { ExternalLink } from './ExternalLink'
import { MenuIcon } from './icons'
import { Sidebar, type Place } from './Sidebar'
import type { OS } from '../lib/os'
import type { Release } from '../lib/release'

const BASE = import.meta.env.BASE_URL
const CHANGELOG = pagePath('changelog', BASE)

interface Props {
  place: Place
  os: OS
  release: Release | null
  /** People with a Beekumi account; null while loading or when the server can't be read. */
  users: number | null
  theme: ReturnType<typeof useTheme>
  children: ReactNode
}

function Footer() {
  return (
    <footer className="foot">
      <p>
        Beekumi is an independent project, not affiliated with Anthropic, OpenAI, Google or the
        makers of the other tools. This site has no analytics, trackers or cookies.
      </p>
      <ul>
        <li>
          <ExternalLink href={SOURCE_URL}>Source code</ExternalLink>
        </li>
        <li>
          <ExternalLink href={`${REPO_URL}/releases`}>All releases</ExternalLink>
        </li>
        <li>
          <a href={`${WEB_APP_URL}/login`}>Web app</a>
        </li>
        <li>
          <a href={`${BASE}feedback.html`}>Feedback</a>
        </li>
      </ul>
    </footer>
  )
}

/**
 * Every page sits in the same frame, the app's own: the project tree at the left, one sheet
 * with the content, a line of status at the bottom. On a phone the tree opens from a button.
 */
export function Shell({ place, os, release, users, theme, children }: Props) {
  const [open, setOpen] = useState(false)

  // The phone menu closes on Escape, and when the window grows past the phone layout.
  useEffect(() => {
    if (!open) return
    // Matches the breakpoint in shell.css where the tree moves beside the sheet.
    const wide = window.matchMedia('(min-width: 1000px)')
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
    <div className={open ? 'shell is-open' : 'shell'}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <Brand />
        <button
          type="button"
          className="icon-button"
          aria-expanded={open}
          aria-controls="side"
          onClick={() => {
            setOpen((o) => !o)
          }}
        >
          <MenuIcon open={open} />
          <span className="visually-hidden">Menu</span>
        </button>
      </header>
      <Sidebar
        place={place}
        os={os}
        release={release}
        themeMode={theme.mode}
        onThemeChange={theme.setMode}
        onPick={() => {
          setOpen(false)
        }}
      />
      <div className="sheet">
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
      <div className="status">
        <a href={release ? `${CHANGELOG}#${releaseAnchor(release.version)}` : CHANGELOG}>
          {release ? `Version ${release.version}` : 'What’s new'}
        </a>
        <span>Windows, macOS, Linux</span>
        <span>MIT license</span>
        {users !== null && users > 0 && <span className="status-end">{formatUsers(users)}</span>}
      </div>
    </div>
  )
}
