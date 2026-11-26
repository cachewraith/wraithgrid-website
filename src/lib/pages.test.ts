import { describe, expect, it } from 'vitest'
import { PAGES, pageMeta } from '../content'
import { DOCS } from '../docs/pages'
import { docFromPath } from './docs'
import { PAGE_IDS, pageFromPath, pagePath } from './pages'
import { sectionFromUrl } from './sections'

describe('pagePath', () => {
  it('joins the base and the id', () => {
    expect(pagePath('changelog', '/')).toBe('/changelog')
    expect(pagePath('changelog', '/site/')).toBe('/site/changelog')
  })
})

describe('pageFromPath', () => {
  it.each([
    ['/changelog/', '/', 'changelog'],
    ['/changelog', '/', 'changelog'],
    ['/site/changelog', '/site/', 'changelog'],
  ] as const)('%s (base %s) → %s', (path, base, id) => {
    expect(pageFromPath(path, base)).toBe(id)
  })

  it.each([
    ['/', '/'],
    ['/install', '/'],
    ['/docs/git', '/'],
    ['/git', '/'],
    ['/changelog/extra', '/'],
    ['/changelog', '/site/'],
  ])('%s (base %s) → null', (path, base) => {
    expect(pageFromPath(path, base)).toBeNull()
  })

  it('never claims a docs or section URL', () => {
    for (const id of PAGE_IDS) {
      expect(docFromPath(pagePath(id, '/'), '/', DOCS)).toBeNull()
      expect(sectionFromUrl(pagePath(id, '/'), '', '/')).toBeNull()
    }
  })
})

describe('PAGES', () => {
  it('has a nav label, title and description for every page', () => {
    expect(PAGES.map((p) => p.id)).toEqual([...PAGE_IDS])
    for (const id of PAGE_IDS) {
      const p = pageMeta(id)
      expect(p.nav, id).toBeTruthy()
      expect(p.title, id).toBeTruthy()
      expect(p.description.length, id).toBeGreaterThan(60)
      expect(p.description.length, id).toBeLessThan(220)
    }
  })
})
