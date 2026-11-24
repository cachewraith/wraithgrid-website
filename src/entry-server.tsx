// Server entry for scripts/prerender.mjs: the page as static HTML, plus the SEO/GEO builders.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import type { ReleaseNote } from './lib/release'

export {
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemap,
  docJsonLdScript,
  docUrl,
  jsonLdScript,
  pageJsonLdScript,
  pageUrl,
} from './lib/seo'

export { PAGES } from './content'
export { DOCS } from './docs/pages'
export { docsPath } from './lib/docs'
export { API_URL, parseReleaseNotes, releaseDataScript } from './lib/release'

export function render(path: string, releases: readonly ReleaseNote[] | null = null): string {
  return renderToString(
    <StrictMode>
      <App path={path} releases={releases} />
    </StrictMode>,
  )
}
