import type { OS } from '../lib/os'
import { downloadHref, type Release } from '../lib/release'
import { sectionPath } from '../lib/sections'
import { ExternalLink } from './ExternalLink'

const INSTALL = sectionPath('install', import.meta.env.BASE_URL)

/** Windows has one installer to link straight to; macOS and Linux pick theirs under Install. */
export function PrimaryDownload({ os, release }: { os: OS; release: Release | null }) {
  if (os === 'windows')
    return (
      <ExternalLink className="btn btn-primary" href={downloadHref(release, 'windows')}>
        Download for Windows
      </ExternalLink>
    )
  const name = os === 'mac' ? ' for macOS' : os === 'linux' ? ' for Linux' : ''
  return (
    <a className="btn btn-primary" href={INSTALL}>
      Download{name}
    </a>
  )
}
