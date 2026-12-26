import { useState, type ReactNode } from 'react'
import { SECTIONS } from '../content'
import { DOCS, DOC_GROUPS } from '../docs/pages'
import { useActiveSection } from '../hooks/useActiveSection'
import { docsPath, filterDocs, groupPages, type DocPage } from '../lib/docs'
import { pagePath } from '../lib/pages'
import {
  SOURCE_URL,
  WEB_APP_URL,
  releaseAnchor,
  type Release,
  type ReleaseNote,
} from '../lib/release'
import { sectionPath } from '../lib/sections'
import type { OS } from '../lib/os'
import type { ThemeMode } from '../lib/theme'
import { Brand } from './Brand'
import { ExternalLink } from './ExternalLink'
import { FolderIcon, SearchIcon } from './icons'
import { PrimaryDownload } from './PrimaryDownload'
import { ThemeToggle } from './ThemeToggle'

const BASE = import.meta.env.BASE_URL
const CHANGELOG = pagePath('changelog', BASE)
const GROUPS = groupPages(DOC_GROUPS, DOCS)
/** Older versions are on the page itself. */
const VERSIONS_SHOWN = 14
/** The id of the top of the page, for the section `null`. */
export const TOP_ID = 'overview'
const SECTION_IDS = SECTIONS.map((s) => s.id ?? TOP_ID)

/** Which page the sidebar is beside. */
export type Place =
  | { at: 'home' }
  | { at: 'docs'; page: DocPage }
  | { at: 'changelog'; notes: readonly ReleaseNote[] }

interface Props {
  place: Place
  os: OS
  release: Release | null
  themeMode: ThemeMode
  onThemeChange: (mode: ThemeMode) => void
  /** A link was followed: the phone menu closes. */
  onPick: () => void
}

/** A project in the app's sidebar: a folder with its rows joined to it by a thin line. */
function Branch({
  label,
  href,
  here,
  children,
}: {
  label: string
  href: string
  here: boolean
  children?: ReactNode
}) {
  return (
    <li className="tree-branch">
      <a className="tree-folder" href={href}>
        <FolderIcon open={here} />
        {label}
      </a>
      {here && children}
    </li>
  )
}

function SectionRows() {
  const active = useActiveSection(SECTION_IDS)
  return (
    <ul className="tree-rows">
      {SECTIONS.map((s) => (
        <li key={s.label}>
          <a
            href={s.id ? sectionPath(s.id, BASE) : BASE}
            aria-current={active === (s.id ?? TOP_ID) ? 'location' : undefined}
          >
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

function DocRows({ page }: { page: DocPage }) {
  return GROUPS.map((g) => (
    <div key={g.title} className="tree-group">
      <p>{g.title}</p>
      <ul className="tree-rows">
        {g.pages.map((p) => (
          <li key={p.slug}>
            <a href={docsPath(p.slug, BASE)} aria-current={p === page ? 'page' : undefined}>
              {p.nav}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ))
}

function VersionRows({ notes }: { notes: readonly ReleaseNote[] }) {
  return (
    <ul className="tree-rows">
      {notes.slice(0, VERSIONS_SHOWN).map((n) => (
        <li key={n.tag}>
          <a href={`${CHANGELOG}#${releaseAnchor(n.version)}`}>{n.version}</a>
        </li>
      ))}
    </ul>
  )
}

function Matches({ query }: { query: string }) {
  const matches = filterDocs(DOCS, query)
  if (matches.length === 0)
    return (
      <p className="side-empty" role="status">
        Nothing in the docs matches “{query.trim()}”.
      </p>
    )
  return (
    <ul className="side-matches">
      {matches.map((m) => (
        <li key={m.page.slug}>
          <a className="tree-folder" href={docsPath(m.page.slug, BASE)}>
            {m.page.nav}
          </a>
          {m.sections.length > 0 && (
            <ul className="tree-rows">
              {m.sections.map((s) => (
                <li key={s.id}>
                  <a href={`${docsPath(m.page.slug, BASE)}#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

/** The site's only navigation, laid out like the app's own sidebar. */
export function Sidebar({ place, os, release, themeMode, onThemeChange, onPick }: Props) {
  const [query, setQuery] = useState('')
  return (
    <div
      className="side"
      id="side"
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest('a')) onPick()
      }}
    >
      <div className="side-head">
        <Brand />
        <ThemeToggle mode={themeMode} onChange={onThemeChange} />
      </div>
      <label className="side-search">
        <SearchIcon />
        <span className="visually-hidden">Search the docs</span>
        <input
          type="search"
          placeholder="Search the docs"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
          }}
        />
      </label>
      <nav className="side-nav" aria-label="Site">
        {query.trim() ? (
          <Matches query={query} />
        ) : (
          <ul>
            <Branch label="Beekumi" href={BASE} here={place.at === 'home'}>
              <SectionRows />
            </Branch>
            <Branch label="Docs" href={docsPath('', BASE)} here={place.at === 'docs'}>
              {place.at === 'docs' && <DocRows page={place.page} />}
            </Branch>
            <Branch label="Changelog" href={CHANGELOG} here={place.at === 'changelog'}>
              {place.at === 'changelog' && <VersionRows notes={place.notes} />}
            </Branch>
          </ul>
        )}
      </nav>
      <div className="side-foot">
        <ul>
          <li>
            <a href={`${WEB_APP_URL}/login`}>Web app</a>
          </li>
          <li>
            <ExternalLink href={SOURCE_URL}>Source code</ExternalLink>
          </li>
          <li>
            <a href={`${BASE}feedback.html`}>Feedback</a>
          </li>
        </ul>
        <PrimaryDownload os={os} release={release} />
      </div>
    </div>
  )
}
