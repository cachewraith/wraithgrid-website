// Runs after `vite build` and `vite build --ssr`: renders the page into dist/index.html, so
// crawlers that don't run JavaScript (most AI crawlers) get the full text, then writes the
// JSON-LD, llms.txt, robots.txt and sitemap.xml from the same copy. The site URL is read back
// from the canonical link Vite already filled in. The GitHub release list gives the latest
// version and the /changelog page's notes; set GITHUB_TOKEN to lift the API's rate limit.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')

const ssr = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)

/** Every published release's notes, newest first, or null: a build never fails because GitHub
 * didn't answer. The browser fetches the same list again, so the page catches up on its own. */
async function releaseNotes() {
  const token = process.env.GITHUB_TOKEN
  try {
    const res = await fetch(ssr.API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) {
      console.warn(`GitHub releases: HTTP ${res.status}; the changelog is filled in the browser`)
      return null
    }
    return ssr.parseReleaseNotes(await res.json())
  } catch (err) {
    console.warn(`GitHub releases: ${err}; the changelog is filled in the browser`)
    return null
  }
}
const indexPath = join(dist, 'index.html')
let html = readFileSync(indexPath, 'utf8')
const site = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1]
if (!site) throw new Error('dist/index.html has no canonical link')

const notes = await releaseNotes()
// A plain x.y.z, as before: pre-releases and suffixed tags don't count as "the" version.
const version =
  notes?.find((n) => !n.prerelease && /^\d+\.\d+\.\d+$/.test(n.version))?.version ?? null
const template = html
const body = ssr.render('/')
const ROOT_TAG = '<div id="root"></div>'
const LD_MARK = '<!--app-jsonld-->'
if (!html.includes(ROOT_TAG) || !html.includes(LD_MARK)) {
  throw new Error('dist/index.html is missing the #root div or the JSON-LD marker')
}
// Replacer functions throughout: a "$`" or "$&" in the text (release notes have them) must
// stay as typed, not become a String.replace pattern.
html = html
  .replace(ROOT_TAG, () => `<div id="root">${body}</div>`)
  .replace(LD_MARK, () => ssr.jsonLdScript(site, version))
writeFileSync(indexPath, html)

/** Text for an HTML attribute or element. */
const esc = (t) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** A meta/link tag's attribute, replaced; throws when the template lost it. */
function setTag(page, re, value) {
  if (!re.test(page)) throw new Error(`dist/index.html has no match for ${re}`)
  return page.replace(re, (_m, before, after) => `${before}${esc(value)}${after}`)
}

/** One more page from the template: its body, JSON-LD, title, description and canonical.
 * `after` goes right after the #root div, outside what React hydrates. */
function writePage({ url, title, description, body, jsonLd, after = '' }) {
  let page = template
    .replace(ROOT_TAG, () => `<div id="root">${body}</div>${after}`)
    .replace(LD_MARK, () => jsonLd)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
  page = setTag(page, /(<meta\s+name="description"\s+content=")[^"]*("\s*\/>)/, description)
  page = setTag(page, /(<link rel="canonical" href=")[^"]*(")/, url)
  page = setTag(page, /(<meta property="og:url" content=")[^"]*(")/, url)
  page = setTag(page, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, title)
  page = setTag(page, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, description)
  const dir = join(dist, ...new URL(url).pathname.split('/').filter(Boolean))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), page)
}

// Each docs page: its own HTML file, title, description, canonical and JSON-LD.
for (const doc of ssr.DOCS) {
  const url = ssr.docUrl(site, doc)
  writePage({
    url,
    title: `${doc.title} · Wraithgrid docs`,
    description: doc.description,
    body: ssr.render(new URL(url).pathname),
    jsonLd: ssr.docJsonLdScript(site, doc),
  })
}

// /git and /changelog. The changelog carries the release list it was rendered from, so the
// browser hydrates the same notes before it fetches fresh ones.
for (const meta of ssr.PAGES) {
  const url = ssr.pageUrl(site, meta)
  const releases = meta.id === 'changelog' ? notes : null
  writePage({
    url,
    title: meta.title,
    description: meta.description,
    body: ssr.render(new URL(url).pathname, releases),
    jsonLd: ssr.pageJsonLdScript(site, meta),
    after: releases ? ssr.releaseDataScript(releases) : '',
  })
}

const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(dist, 'llms.txt'), ssr.buildLlmsTxt(site, version))
writeFileSync(join(dist, 'robots.txt'), ssr.buildRobotsTxt(site))
writeFileSync(join(dist, 'sitemap.xml'), ssr.buildSitemap(site, today))
rmSync(ssrDir, { recursive: true, force: true })

console.log(
  `Prerendered ${site} (${(body.length / 1024).toFixed(1)} kB of HTML), ${ssr.DOCS.length} docs pages and ${ssr.PAGES.length} more, release ${version ?? 'unknown'}, ${notes ? notes.length : 'no'} release notes`,
)
