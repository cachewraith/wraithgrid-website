import { describe, expect, it } from 'vitest'
import { inlineText, parseMarkdown, type MdBlock } from './markdown'
import { releaseParts } from './release-parts'

const names = (items: { name: Parameters<typeof inlineText>[0] }[]) =>
  items.map((i) => inlineText(i.name))

describe('releaseParts', () => {
  it('reads the app’s WHATS-NEW shape: title, intro, New tables as cards, Fix rows', () => {
    const p = releaseParts(
      parseMarkdown(`## Your projects from a browser

Work on this computer's projects from any browser.

| New | What it does |
|---|---|
| Web access | Pair a browser, then chat from anywhere |
| Projects from Git | New project → **A Git repository** |

| Fix | What changed |
|---|---|
| Asked to sign in again and again | It keeps you signed in now |
`),
    )
    expect(p.title).toBe('Your projects from a browser')
    const intro = p.intro[0] as Extract<MdBlock, { t: 'p' }>
    expect(inlineText(intro.c)).toMatch(/^Work on this computer/)
    expect(names(p.added)).toEqual(['Web access', 'Projects from Git'])
    expect(inlineText(p.added[1]?.text ?? [])).toBe('New project → A Git repository')
    expect(names(p.fixed)).toEqual(['Asked to sign in again and again'])
    expect(p.after).toEqual([])
  })

  it('reads the older hand-written shape the same way, keeping Notes after the cards', () => {
    const p = releaseParts(
      parseMarkdown(`**Wraithgrid 2.4.0: your Wraithgrid account.**

After this update, Wraithgrid asks you to sign in.

New:
- **Sign in.** With your email and password.
- **Create an account.** Your name, email and a password.

Fixed:
- **Window buttons.** Back on Windows.

Notes:
- **Linux** needs WebKitGTK 4.1.
`),
    )
    expect(p.title).toBe('your Wraithgrid account')
    expect(names(p.added)).toEqual(['Sign in', 'Create an account'])
    expect(inlineText(p.added[0]?.text ?? [])).toBe('With your email and password.')
    expect(names(p.fixed)).toEqual(['Window buttons'])
    // "Notes:" is not a change group: it stays, after the cards.
    expect(p.after.map((b) => b.t)).toEqual(['p', 'list'])
  })

  it('leaves notes without any group as plain intro', () => {
    const p = releaseParts(parseMarkdown('Just a fix release.\n\n- one\n- two\n'))
    expect(p.title).toBeNull()
    expect(p.added).toEqual([])
    expect(p.intro.map((b) => b.t)).toEqual(['p', 'list'])
  })
})
