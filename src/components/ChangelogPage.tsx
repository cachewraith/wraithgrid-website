import { parseMarkdown, withoutSections } from '../lib/markdown'
import { releaseParts, type ChangeItem } from '../lib/release-parts'
import { pagePath } from '../lib/pages'
import {
  REPO_URL,
  formatReleaseDate,
  releaseAnchor,
  releaseTagUrl,
  type ReleaseNote,
} from '../lib/release'
import { ExternalLink } from './ExternalLink'
import { Inlines, Markdown } from './Markdown'

const BASE = import.meta.env.BASE_URL
const PATH = pagePath('changelog', BASE)
const ALL_RELEASES = `${REPO_URL}/releases`
/** The downloads list belongs on GitHub's release page, which each version links to. */
const DOWNLOADS = /^(?:downloads?|assets|installers?|checksums?)\b/i

function Rows({ items }: { items: ChangeItem[] }) {
  return (
    <dl className="rows">
      {items.map((it, i) => (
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
  )
}

/** "New" and "Fixed" as rows: the name at the left, what it does at the right. */
function Changes({ added, fixed }: { added: ChangeItem[]; fixed: ChangeItem[] }) {
  return (
    <>
      {added.length > 0 && (
        <section className="release-group" aria-label="New">
          <p className="release-label">New</p>
          <Rows items={added} />
        </section>
      )}
      {fixed.length > 0 && (
        <section className="release-group" aria-label="Fixed">
          <p className="release-label">Fixed</p>
          <Rows items={fixed} />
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
  /** The browser's own list, else the one fetched at build time; empty while neither is there. */
  notes: readonly ReleaseNote[]
  /** GitHub didn't answer the browser. */
  failed: boolean
}

/** "/changelog": every published version's notes, newest first, each with its own anchor. The
 * list of versions is in the site's sidebar. */
export function ChangelogPage({ title, description, notes, failed }: Props) {
  const latest = notes.find((n) => !n.prerelease)?.version

  let status: string | null = null
  if (notes.length === 0) {
    status = failed
      ? 'GitHub didn’t answer, so the release notes can’t be shown here right now.'
      : 'Loading the release notes from GitHub…'
  } else if (failed) {
    status = 'GitHub didn’t answer just now, so this is the list from the last site update.'
  }

  return (
    <div className="changelog">
      <header className="docs-head">
        <h1>{title}</h1>
        <p className="docs-lede">{description}</p>
        <p className="changelog-status" role="status">
          {status}
          {status && (
            <>
              {' '}
              <ExternalLink href={ALL_RELEASES}>See them on GitHub</ExternalLink>.
            </>
          )}
        </p>
      </header>
      {notes.length > 0 && (
        <ol className="releases">
          {notes.map((n) => (
            <Entry key={n.tag} note={n} latest={n.version === latest} />
          ))}
        </ol>
      )}
    </div>
  )
}
