import { useState } from 'react'
import { DOCS } from '../../docs/pages'
import { docsPath, type Block, type DocPage } from '../../lib/docs'
import { useActiveSection } from '../../hooks/useActiveSection'
import { CodeBlock } from '../CodeBlock'
import { ThemeCards } from '../ThemeCards'
import { Inline } from './Inline'

const BASE = import.meta.env.BASE_URL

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
        <p>
          <Inline text={b.note} />
        </p>
      </aside>
    )
  if ('table' in b)
    return (
      <div className="table">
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

/** One docs page: the article and "On this page". The page list is in the site's sidebar. */
export function DocsPage({ page }: { page: DocPage }) {
  const i = DOCS.indexOf(page)
  const prev = i > 0 ? DOCS[i - 1] : null
  const next = DOCS[i + 1] ?? null
  const [ids] = useState(() => page.sections.map((s) => s.id))
  const active = useActiveSection(ids)

  return (
    <div className="docs">
      <article className="docs-body">
        <header className="docs-head">
          <h1>{page.title}</h1>
          <p className="docs-lede">{page.description}</p>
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
        <p className="docs-toc-h">On this page</p>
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
