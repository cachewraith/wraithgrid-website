/**
 * The standalone pages next to the landing page and the docs: "/git" (ask about a Git repo) and
 * "/changelog" (every release's notes). Each is prerendered to its own HTML file. Pure
 * functions, so routing is unit-tested.
 */

export const PAGE_IDS = ['git', 'changelog'] as const
export type PageId = (typeof PAGE_IDS)[number]

function isPageId(value: string): value is PageId {
  return (PAGE_IDS as readonly string[]).includes(value)
}

/** "/" + "git" → "/git"; base is Vite's BASE_URL, always ending in "/". */
export function pagePath(id: PageId, base: string): string {
  return `${base}${id}`
}

/** The page a URL path shows, or null when it is not one of these pages. */
export function pageFromPath(pathname: string, base: string): PageId | null {
  if (!pathname.startsWith(base)) return null
  const rest = pathname.slice(base.length).replace(/\/+$/, '')
  return isPageId(rest) ? rest : null
}
