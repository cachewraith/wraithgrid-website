import { useEffect, useId, useState } from 'react'
import { DOCS, DOC_GROUPS } from '../../docs/pages'
import {
  docsPath,
  filterDocs,
  groupOf,
  groupPages,
  readingMinutes,
  type Block,
  type DocPage,
} from '../../lib/docs'
import { CodeBlock } from '../CodeBlock'
import { ChevronIcon } from '../icons'
import { ThemeCards } from '../ThemeCards'
import { Inline } from './Inline'

const BASE = import.meta.env.BASE_URL
const GROUPS = groupPages(DOC_GROUPS, DOCS)

function BlockView({ b }: { b: Block }) {
  if ('p' in b)
    return (
      <p>
        <Inline text={b.p} />
      </p>
    )
  if ('list' in b)
    return (
      <ul>
        {b.list.map((t) => (
          <li key={t}>
            <Inline text={t} />
          </li>
        ))}
      </ul>
    )
  if ('steps' in b)
    return (
      <ol className="docs-steps">
        {b.steps.map((t, i) => (
          <li key={t}>
            <span className="docs-step-num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="docs-step-text">
              <Inline text={t} />
            </span>
          </li>
        ))}
      </ol>
    )
  if ('code' in b) {
    const prompt = b.prompt ?? !b.code.includes('\n')
    return (
      <CodeBlock
        code={b.code}
        label={b.label ?? 'Example'}
        prompt={prompt}
        title={b.label ?? (prompt ? 'Terminal' : 'Example')}
      />
    )
  }
  if ('note' in b)
    return (
      <aside className="docs-note">
        <span className="docs-note-label">Note</span>
        <p>
          <Inline text={b.note} />
        </p>
      </aside>
    )
  if ('table' in b)
    return (
      <div className="docs-table">
        <table>
          <thead>
            <tr>
              {b.table.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.table.rows.map((r) => (
              <tr key={r.join('|')}>
                {r.map((c, i) => (
                  <td key={i}>
                    <Inline text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  return <ThemeCards />
}

/** The page list: a filter box, then the pages by group (or what matches the filter). */
function Sidebar({ page }: { page: DocPage }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const listId = useId()
  const matches = filterDocs(DOCS, query)
  const filtering = query.trim() !== ''

  return (
    <nav className={open ? 'docs-nav is-open' : 'docs-nav'} aria-label="Docs">
      {/* Phones: the list folds under one button that names the page you are on. */}
      <button
        type="button"
        className="docs-nav-toggle"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpen((o) => !o)
        }}
      >
        <span>
          <span className="docs-nav-toggle-label">Docs</span> {page.nav}
        </span>
        <ChevronIcon dir="right" />
      </button>
      <div className="docs-nav-panel" id={listId}>
        <label className="docs-filter">
          <span className="visually-hidden">Filter the docs</span>
          <input
            type="search"
            placeholder="Filter docs…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
            }}
          />
        </label>
        {filtering ? (
          matches.length > 0 ? (
            <ul className="docs-nav-list">
              {matches.map((m) => (
                <li key={m.page.slug}>
                  <a href={docsPath(m.page.slug, BASE)}>{m.page.nav}</a>
                  {m.sections.length > 0 && (
                    <ul className="docs-nav-sub">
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
          ) : (
            <p className="docs-nav-empty" role="status">
              Nothing matches “{query.trim()}”.
            </p>
          )
        ) : (
          GROUPS.map((g) => (
            <div key={g.title} className="docs-nav-group">
              <p className="docs-nav-h">{g.title}</p>
              <ul className="docs-nav-list">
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
        )}
      </div>
    </nav>
  )
}

/** The section heading nearest the top of the screen, for "On this page". */
function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  useEffect(() => {
    const els = ids.flatMap((id) => {
      const el = document.getElementById(id)
      return el ? [el] : []
    })
    if (els.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting)
        const top = seen.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id)
      },
      { rootMargin: '-72px 0px -70% 0px' },
    )
    for (const el of els) io.observe(el)
    return () => {
      io.disconnect()
    }
  }, [ids])
  return active
}

/** One docs page: the page list, the article, and "On this page". */
export function DocsPage({ page }: { page: DocPage }) {
  const i = DOCS.indexOf(page)
  const prev = i > 0 ? DOCS[i - 1] : null
  const next = DOCS[i + 1] ?? null
  const group = groupOf(DOC_GROUPS, page.slug)
  const [ids] = useState(() => page.sections.map((s) => s.id))
  const active = useActiveSection(ids)

  return (
    <div className="container container-wide docs">
      <Sidebar key={page.slug} page={page} />
      <article className="docs-body">
        <header className="docs-head">
          <p className="docs-crumbs">
            <a href={docsPath('', BASE)}>Docs</a>
            {group && (
              <>
                <span aria-hidden="true">/</span>
                <span>{group}</span>
              </>
            )}
          </p>
          <h1>{page.title}</h1>
          <p className="docs-lede">{page.description}</p>
          <p className="docs-meta">
            {readingMinutes(page)} min read · {page.sections.length} sections
          </p>
        </header>
        {page.sections.map((s) => (
          <section key={s.id} aria-labelledby={s.id}>
            <h2 id={s.id}>
              <a className="docs-anchor" href={`#${s.id}`}>
                {s.title}
              </a>
            </h2>
            {s.blocks.map((b, j) => (
              <BlockView key={j} b={b} />
            ))}
          </section>
        ))}
        <nav className="docs-pager" aria-label="Previous and next page">
          {prev ? (
            <a href={docsPath(prev.slug, BASE)} rel="prev">
              <span>Previous</span>
              {prev.nav}
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a href={docsPath(next.slug, BASE)} rel="next">
              <span>Next</span>
              {next.nav}
            </a>
          ) : null}
        </nav>
      </article>
      <aside className="docs-toc" aria-label="On this page">
        <p className="docs-nav-h">On this page</p>
        <ul>
          {page.sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={s.id === active ? 'is-active' : undefined}
                aria-current={s.id === active ? 'location' : undefined}
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="docs-toc-more">
          <a href={`${BASE}feedback.html`}>Something missing? Send feedback</a>
        </p>
      </aside>
    </div>
  )
}
