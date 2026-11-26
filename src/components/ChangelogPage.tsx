import { parseMarkdown, withoutSections } from '../lib/markdown'
import { releaseParts, type ChangeItem } from '../lib/release-parts'
import { pagePath } from '../lib/pages'
import {
  REPO_URL,
  formatReleaseDate,
  releaseAnchor,
  releaseTagUrl,
  type ReleaseInfo,
  type ReleaseNote,
} from '../lib/release'
import { ExternalLink } from './ExternalLink'
import { ArrowIcon } from './icons'
import { Inlines, Markdown } from './Markdown'

const BASE = import.meta.env.BASE_URL
const PATH = pagePath('changelog', BASE)
const ALL_RELEASES = `${REPO_URL}/releases`
/** The downloads list belongs on GitHub's release page, which each version links to. */
const DOWNLOADS = /^(?:downloads?|assets|installers?|checksums?)\b/i

/** "New" as a grid of cards and "Fixed" as rows, like the app's About. */
function Changes({ added, fixed }: { added: ChangeItem[]; fixed: ChangeItem[] }) {
  return (
    <>
      {added.length > 0 && (
        <section className="release-group" aria-label="New">
          <p className="release-label is-new">New</p>
          <ul className="release-cards">
            {added.map((it, i) => (
              <li key={i} className="release-card">
                {it.name.length > 0 && (
                  <h4>
                    <Inlines nodes={it.name} />
                  </h4>
                )}
                <p>
                  <Inlines nodes={it.text} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {fixed.length > 0 && (
        <section className="release-group" aria-label="Fixed">
          <p className="release-label is-fixed">Fixed</p>
          <dl className="release-fixes">
            {fixed.map((it, i) => (
              <div key={i}>
                <dt>
                  <Inlines nodes={it.name} />
                </dt>
                <dd>
                  <Inlines nodes={it.text} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  )
}

function Entry({ note, latest }: { note: ReleaseNote; latest: boolean }) {
  const id = releaseAnchor(note.version)
  const blocks = withoutSections(parseMarkdown(note.body), DOWNLOADS)
  const parts = releaseParts(blocks)
  const title = parts.title ? parts.title.charAt(0).toUpperCase() + parts.title.slice(1) : null
  return (
    <li>
      <article id={id} className="release" aria-labelledby={`${id}-title`}>
        <header className="release-head">
          <h2 id={`${id}-title`}>
            <a className="docs-anchor" href={`${PATH}#${id}`}>
              v{note.version}
            </a>
          </h2>
          {latest && <span className="release-tag">Latest</span>}
          {note.prerelease && <span className="release-tag is-pre">Pre-release</span>}
          {note.publishedAt && (
            <time className="release-date" dateTime={note.publishedAt}>
              {formatReleaseDate(note.publishedAt)}
            </time>
          )}
        </header>
        {title && <h3 className="release-title">{title}</h3>}
        {blocks.length > 0 ? (
          <>
            {parts.intro.length > 0 && <Markdown blocks={parts.intro} />}
            <Changes added={parts.added} fixed={parts.fixed} />
            {parts.after.length > 0 && <Markdown blocks={parts.after} />}
          </>
        ) : (
          <p className="release-empty">No notes for this version.</p>
        )}
        <p className="release-link">
          <ExternalLink href={releaseTagUrl(note.tag)}>
            Downloads for v{note.version} on GitHub
          </ExternalLink>
        </p>
      </article>
    </li>
  )
}

interface Props {
  title: string
  description: string
  /** The list fetched at build time and embedded in the page; null when GitHub didn't answer. */
  initial: readonly ReleaseNote[] | null
  /** The browser's own fetch: undefined while loading, null when it failed. */
  info: ReleaseInfo | null | undefined
}

/** "/changelog": every published version's notes, newest first, each with its own anchor. */
export function ChangelogPage({ title, description, initial, info }: Props) {
  const fresh = info?.notes
  const notes = fresh && fresh.length > 0 ? fresh : (initial ?? [])
  const latest = notes.find((n) => !n.prerelease)?.version

  let status: string | null = null
  if (notes.length === 0) {
    status =
      info === null
        ? 'GitHub didn’t answer, so the release notes can’t be shown here right now.'
        : 'Loading the release notes from GitHub…'
  } else if (info === null) {
    status = 'GitHub didn’t answer just now, so this is the list from the last site update.'
  }

  return (
    <div className="container page changelog">
      <header className="page-head">
        <p className="eyebrow">Changelog</p>
        <h1>{title}</h1>
        <p className="page-lede">{description}</p>
        <p className="more-link">
          <ExternalLink href={ALL_RELEASES}>
            All releases and downloads on GitHub
            <ArrowIcon />
          </ExternalLink>
        </p>
      </header>

      <p className="changelog-status" role="status">
        {status}
        {status && (
          <>
            {' '}
            <ExternalLink href={ALL_RELEASES}>See them on GitHub</ExternalLink>.
          </>
        )}
      </p>

      {notes.length > 0 && (
        <div className="changelog-layout">
          <nav className="changelog-toc" aria-label="Versions">
            <p className="docs-nav-h">Versions</p>
            <ul>
              {notes.map((n) => (
                <li key={n.tag}>
                  <a href={`${PATH}#${releaseAnchor(n.version)}`}>v{n.version}</a>
                </li>
              ))}
            </ul>
          </nav>
          <ol className="releases">
            {notes.map((n) => (
              <Entry key={n.tag} note={n} latest={n.version === latest} />
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
