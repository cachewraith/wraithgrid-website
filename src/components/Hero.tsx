import { PROVIDERS, SPECS } from '../content'
import type { OS } from '../lib/os'
import { downloadHref, releaseAnchor, type Release } from '../lib/release'
import { docsPath } from '../lib/docs'
import { pagePath } from '../lib/pages'
import { formatUsers } from '../lib/stats'
import { sectionPath } from '../lib/sections'
import { ExternalLink } from './ExternalLink'
import { ArrowIcon, DownloadIcon } from './icons'
import { ProviderMark } from './ProviderMark'
import { LiveGrid } from './LiveGrid'

interface Props {
  os: OS
  release: Release | null
  /** People with a Wraithgrid account; null while loading or when the server can't be read. */
  users: number | null
}

const BASE = import.meta.env.BASE_URL
const INSTALL = sectionPath('install', BASE)
const CHANGELOG = pagePath('changelog', BASE)

/** Windows has one installer to link straight to; macOS and Linux pick theirs under Install. */
export function PrimaryDownload({ os, release }: Pick<Props, 'os' | 'release'>) {
  if (os === 'windows') {
    return (
      <ExternalLink className="btn btn-primary btn-lg" href={downloadHref(release, 'windows')}>
        <DownloadIcon />
        Download for Windows
      </ExternalLink>
    )
  }
  const label = os === 'mac' ? 'Download for macOS' : os === 'linux' ? 'Download for Linux' : null
  return (
    <a className="btn btn-primary btn-lg" href={INSTALL}>
      <DownloadIcon />
      {label ?? 'Download'}
    </a>
  )
}

export function Hero({ os, release, users }: Props) {
  const whatsNew = release ? `${CHANGELOG}#${releaseAnchor(release.version)}` : CHANGELOG
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-head">
        <div>
          <p className="hero-release">
            <a href={whatsNew}>
              <span className="tag">{release ? `v${release.version}` : 'Latest'}</span>
              <span>What’s new in this release</span>
              <ArrowIcon />
            </a>
          </p>
          <h1 id="hero-title">All your coding agents, side by side.</h1>
          <p className="lede">
            Run many Claude Code, Codex and Antigravity sessions at once. Each pane has its own
            account, its own project folder and its own git branch.
          </p>
        </div>
        <div className="hero-cta">
          <div className="cta">
            <PrimaryDownload os={os} release={release} />
            <a className="btn btn-secondary btn-lg" href={docsPath('', BASE)}>
              Read the docs
            </a>
          </div>
          <p className="hero-foot">
            Free and open source · Windows, macOS and Linux
            {users !== null && users > 0 && <> · {formatUsers(users)}</>}
          </p>
        </div>
      </div>
      <div className="container container-wide">
        <LiveGrid />
      </div>
      <div className="container hero-under">
        <ul className="providers" aria-label="Agent CLIs Wraithgrid runs">
          {PROVIDERS.map((p) => (
            <li key={p.name}>
              <ProviderMark id={p.logo} size={16} />
              {p.name}
            </li>
          ))}
        </ul>
        <ul className="facts">
          {SPECS.map((f) => (
            <li key={f.label}>
              <span className="fact-value">{f.value}</span> {f.note}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
