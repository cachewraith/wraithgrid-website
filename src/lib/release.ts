/**
 * Release lookup for the download buttons and the changelog page.
 *
 * One request to the release list gives the latest release, the installer download total and
 * every version's notes, so a visitor costs one call against GitHub's unauthenticated rate
 * limit, not three. The build makes the same call (scripts/prerender.mjs) for the static HTML.
 *
 * Every failure path (network error, timeout, 403/404/429, malformed JSON, no matching asset)
 * resolves to `null`, and callers fall back to RELEASES_URL. The page
 * therefore never renders a download button without a working link.
 */

/** The releases repo: installers, release notes and the update feed. Every download and
 * version link goes here, so visitors only ever see published, current releases. */
export const REPO_URL = 'https://github.com/cachewraith/wraithgrid'
/** The app's source code (MIT). Linked as "Source code" only; never for downloads, because its
 * tags include old development versions. */
export const SOURCE_URL = 'https://github.com/cachewraith/beekumi-desktop'
/** The web app: sign in, then chat with the projects on your own computer (wraithgrid-web). */
export const WEB_APP_URL: string =
  (import.meta.env.VITE_WEB_APP_URL as string | undefined) ??
  'https://app.wraithgrid.cachewraith.com'
export const RELEASES_URL = `${REPO_URL}/releases/latest`
/** Newest first. Releases past the 100 most recent are not counted. */
export const API_URL = 'https://api.github.com/repos/cachewraith/wraithgrid/releases?per_page=100'
export const DOWNLOAD_PREFIX = `${REPO_URL}/releases/download/`
export const CACHE_KEY = 'beekumi:release:v3'
export const TIMEOUT_MS = 5000
/** The PR list the app's release workflow appends after this marker; the notes end there. */
export const NOTES_FOOTER_MARKER = '<!-- wraithgrid:footer -->'
/** Longer notes are cut, so one huge body can't bloat the page or the session cache. */
export const MAX_NOTES_LENGTH = 20_000

export type Platform = 'windows' | 'macArm' | 'macIntel' | 'deb' | 'rpm' | 'pacman' | 'appimage'

export const PLATFORMS: readonly Platform[] = [
  'windows',
  'macArm',
  'macIntel',
  'deb',
  'rpm',
  'pacman',
  'appimage',
]

/** macOS also ships .zip builds; the .dmg is the one people install, so only it is linked. */
const ASSET_PATTERNS: Record<Platform, RegExp> = {
  windows: /-Setup-.*\.exe$/,
  macArm: /-mac-arm64\.dmg$/,
  macIntel: /-mac-x64\.dmg$/,
  deb: /amd64\.deb$/,
  rpm: /x86_64\.rpm$/,
  pacman: /\.pacman$/,
  appimage: /\.AppImage$/,
}
/** The app's name before Beekumi. */
const OLD_NAME = /^wraithgrid/i
const CHECKSUMS_PATTERN = /^SHA256SUMS\.txt$/
const VERSION_PATTERN = /^v?(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)$/

export interface Asset {
  name: string
  url: string
}

export interface Release {
  /** Version without the leading "v", e.g. "1.1.0". */
  version: string
  tag: string
  publishedAt: string | null
  assets: Partial<Record<Platform, Asset>>
  checksums: Asset | null
}

/** One published version for the changelog: drafts never are. */
export interface ReleaseNote {
  /** Version without the leading "v", e.g. "2.4.0". */
  version: string
  tag: string
  publishedAt: string | null
  prerelease: boolean
  /** Markdown, without the generated footer; rendered as React elements, never HTML. */
  body: string
}

export interface ReleaseInfo {
  /** The newest non-prerelease, or null when it has no installer the page can link to. */
  latest: Release | null
  /** Installer downloads summed over every listed release, pre-releases included. */
  totalDownloads: number
  /** Every listed release, newest first. */
  notes: ReleaseNote[]
}

/** Only files attached to this repo's releases are ever linked. */
export function isAllowedDownloadUrl(url: string): boolean {
  if (!url.startsWith(DOWNLOAD_PREFIX)) return false
  try {
    // Re-check after normalisation so "../" or "%2e%2e" segments can't escape the prefix.
    return new URL(url).href.startsWith(DOWNLOAD_PREFIX)
  } catch {
    return false
  }
}

export function matchPlatform(name: string): Platform | null {
  return PLATFORMS.find((p) => ASSET_PATTERNS[p].test(name)) ?? null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toAsset(value: unknown): Asset | null {
  if (!isRecord(value)) return null
  const { name, browser_download_url: url } = value
  if (typeof name !== 'string' || typeof url !== 'string') return null
  if (!isAllowedDownloadUrl(url)) return null
  return { name, url }
}

/**
 * Validates a GitHub "latest release" payload. Returns null unless it has a well-formed tag and
 * at least one installer asset with an allowed URL. Unknown or disallowed assets are dropped.
 */
export function parseRelease(data: unknown): Release | null {
  if (!isRecord(data)) return null
  const { tag_name: tag, published_at: publishedAt, assets } = data
  if (typeof tag !== 'string' || !Array.isArray(assets)) return null
  const version = VERSION_PATTERN.exec(tag)?.[1]
  if (version === undefined) return null

  const release: Release = {
    version,
    tag,
    publishedAt: typeof publishedAt === 'string' ? publishedAt : null,
    assets: {},
    checksums: null,
  }
  for (const raw of assets) {
    const asset = toAsset(raw)
    if (!asset) continue
    if (CHECKSUMS_PATTERN.test(asset.name)) {
      release.checksums ??= asset
      continue
    }
    const platform = matchPlatform(asset.name)
    if (!platform) continue
    // Releases carry each file twice: under its own name, and under the old one that installed
    // Wraithgrid 2.x versions look for. People get the first.
    const taken = release.assets[platform]
    if (!taken || OLD_NAME.test(taken.name)) release.assets[platform] = asset
  }
  return Object.keys(release.assets).length > 0 ? release : null
}

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/

/** A release body without the generated footer, size-capped. */
export function cleanNotesBody(body: string): string {
  const text = body.replace(/\r\n?/g, '\n')
  const cut = text.indexOf(NOTES_FOOTER_MARKER)
  return (cut >= 0 ? text.slice(0, cut) : text).trim().slice(0, MAX_NOTES_LENGTH)
}

/** Validates one release-list entry for the changelog. Drafts and odd tags give null. */
export function parseReleaseNote(data: unknown): ReleaseNote | null {
  if (!isRecord(data) || data.draft === true) return null
  const { tag_name: tag, published_at: publishedAt, body } = data
  if (typeof tag !== 'string') return null
  const version = VERSION_PATTERN.exec(tag)?.[1]
  if (version === undefined) return null
  return {
    version,
    tag,
    publishedAt: typeof publishedAt === 'string' && ISO_TIME.test(publishedAt) ? publishedAt : null,
    prerelease: data.prerelease === true,
    body: typeof body === 'string' ? cleanNotesBody(body) : '',
  }
}

/** Every valid entry of a release list, newest first as GitHub sends them; null if not a list. */
export function parseReleaseNotes(data: unknown): ReleaseNote[] | null {
  if (!Array.isArray(data)) return null
  return data.map(parseReleaseNote).filter((n): n is ReleaseNote => n !== null)
}

/** Back into the API's shape, for the session cache and the data the build embeds in the page. */
export function notesApiShape(notes: readonly ReleaseNote[]): unknown[] {
  return notes.map((n) => ({
    tag_name: n.tag,
    published_at: n.publishedAt,
    prerelease: n.prerelease,
    body: n.body,
  }))
}

/** The element the build puts the changelog's release list in, for hydration. */
export const RELEASE_DATA_ID = 'release-data'

/**
 * The build's release list as an inert JSON <script> (not run, so the CSP allows it), with `<`
 * escaped so a note can't close the tag.
 */
export function releaseDataScript(notes: readonly ReleaseNote[]): string {
  const json = JSON.stringify(notesApiShape(notes)).replace(/</g, '\\u003c')
  return `<script type="application/json" id="${RELEASE_DATA_ID}">${json}</script>`
}

/** Reads that script back, validated like a fresh response; null when absent or broken. */
export function readReleaseData(text: string | null | undefined): ReleaseNote[] | null {
  if (!text) return null
  try {
    return parseReleaseNotes(JSON.parse(text))
  } catch {
    return null
  }
}

/** "2.4.0" → "v2-4-0": the version's anchor on the changelog page. */
export function releaseAnchor(version: string): string {
  return `v${version.toLowerCase().replace(/[^0-9a-z]+/g, '-')}`
}

/** A version's GitHub page. Built from the validated tag, never taken from a response. */
export function releaseTagUrl(tag: string): string {
  return `${REPO_URL}/releases/tag/${encodeURIComponent(tag)}`
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

/** "2026-11-21T03:13:22Z" → "November 21, 2026", the same at build time and in any browser. */
export function formatReleaseDate(iso: string): string {
  return DATE_FORMAT.format(new Date(iso))
}

function isCount(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0
}

/**
 * Downloads of one release's installers. Checksums, blockmaps and the latest*.yml files the
 * in-app updater polls are not installs, so they are left out.
 */
function installerDownloads(assets: unknown[]): number {
  let total = 0
  for (const raw of assets) {
    if (!isRecord(raw) || !isCount(raw.download_count)) continue
    const asset = toAsset(raw)
    if (asset && matchPlatform(asset.name)) total += raw.download_count
  }
  return total
}

/**
 * Validates a GitHub release list. Drafts are skipped. Returns null unless at least one entry is
 * a well-formed release, so a malformed payload hides the counter instead of showing zero.
 */
export function parseReleaseList(data: unknown): ReleaseInfo | null {
  if (!Array.isArray(data)) return null
  // undefined until the newest non-prerelease is reached; GitHub's "latest" is that release.
  let latest: Release | null | undefined
  let totalDownloads = 0
  const notes: ReleaseNote[] = []
  for (const raw of data) {
    if (!isRecord(raw) || !Array.isArray(raw.assets)) continue
    const note = parseReleaseNote(raw)
    if (!note) continue
    notes.push(note)
    if (latest === undefined && !note.prerelease) latest = parseRelease(raw)
    totalDownloads += installerDownloads(raw.assets)
  }
  if (notes.length === 0 || !isCount(totalDownloads)) return null
  return { latest: latest ?? null, totalDownloads, notes }
}

/** Serialises a Release back into the API shape, so cached data goes through parseRelease again. */
function toApiShape(release: Release): unknown {
  const assets = [...Object.values(release.assets), release.checksums]
    .filter((a): a is Asset => a !== null)
    .map((a) => ({ name: a.name, browser_download_url: a.url }))
  return { tag_name: release.tag, published_at: release.publishedAt, assets }
}

type CacheEntry = { ok: true; data: unknown } | { ok: false }

/** Cached entries are user-editable, so every field is validated like a fresh response. */
function parseCached(data: unknown): ReleaseInfo | null {
  if (!isRecord(data) || !isCount(data.totalDownloads)) return null
  const notes = parseReleaseNotes(data.notes)
  if (!notes) return null
  const info = { totalDownloads: data.totalDownloads, notes }
  if (data.latest === null) return { latest: null, ...info }
  const latest = parseRelease(data.latest)
  return latest ? { latest, ...info } : null
}

/** undefined = nothing cached; null = a failure was cached; ReleaseInfo = a hit. */
function readCache(storage: Storage | undefined): ReleaseInfo | null | undefined {
  try {
    const raw = storage?.getItem(CACHE_KEY)
    if (raw == null) return undefined
    const entry = JSON.parse(raw) as unknown
    if (!isRecord(entry)) return undefined
    if (entry.ok === false) return null
    return entry.ok === true ? (parseCached(entry.data) ?? undefined) : undefined
  } catch {
    return undefined
  }
}

function writeCache(storage: Storage | undefined, info: ReleaseInfo | null): void {
  const entry: CacheEntry = info
    ? {
        ok: true,
        data: {
          latest: info.latest && toApiShape(info.latest),
          totalDownloads: info.totalDownloads,
          notes: notesApiShape(info.notes),
        },
      }
    : { ok: false }
  try {
    storage?.setItem(CACHE_KEY, JSON.stringify(entry))
  } catch {
    // Storage full or blocked: the next page load simply fetches again.
  }
}

function defaultStorage(): Storage | undefined {
  try {
    return globalThis.sessionStorage
  } catch {
    return undefined
  }
}

export interface FetchOptions {
  fetchImpl?: typeof fetch
  storage?: Storage | undefined
  timeoutMs?: number
}

/**
 * Fetches the release list once per browser session. Failures are cached too, so a
 * rate-limited visitor is not sent back to the API on every navigation.
 */
export async function fetchReleaseInfo(options: FetchOptions = {}): Promise<ReleaseInfo | null> {
  const storage = 'storage' in options ? options.storage : defaultStorage()
  const cached = readCache(storage)
  if (cached !== undefined) return cached

  const fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis)
  const controller = new AbortController()
  const timer = setTimeout(() => {
    controller.abort()
  }, options.timeoutMs ?? TIMEOUT_MS)

  let info: ReleaseInfo | null = null
  try {
    const res = await fetchImpl(API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (res.ok) info = parseReleaseList(await res.json())
  } catch {
    info = null
  } finally {
    clearTimeout(timer)
  }
  writeCache(storage, info)
  return info
}

/** The link for a platform's download button: the exact file, or the releases page. */
export function downloadHref(release: Release | null, platform: Platform): string {
  return release?.assets[platform]?.url ?? RELEASES_URL
}
