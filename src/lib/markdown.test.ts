import { describe, expect, it } from 'vitest'
import {
  inlineText,
  parseInline,
  parseMarkdown,
  safeHref,
  tableCells,
  withoutSections,
  type MdBlock,
  type MdInline,
} from './markdown'

// Sections of the app's docs/WHATS-NEW.md as scripts/release-notes.ts publishes them (verbatim).
const V2_2_0 = [
  '## The 1.26 look is back',
  '',
  'Wraithgrid now draws its window with the same interface as 1.26, on a Rust core: the sidebar, panes, chats, Settings and every screen look and work exactly as they did before 2.0, while terminals, chats, git, usage and updates run in Rust.',
  '',
  '| New | What changed |',
  '|---|---|',
  "| 1.26 interface | The window is 1.26's own interface again: chat cards, tool rows, pickers, theme cards, the Changes panel and the usage page, pixel for pixel |",
  '| Terminals | Terminal panes are xterm again, as in 1.26, on the Rust pty host; Nerd Font icons in prompts show without setting a Nerd Font |',
  '| Preview | The web preview runs inside the app on every desktop, Wayland included |',
  '',
  '| Fix | What changed |',
  '|---|---|',
  '| Keys in order | Typing fast or pasting into a terminal or chat always arrives in order |',
  "| claude found | Chats and terminals find claude and the other CLIs on your login shell's PATH, also when Wraithgrid starts from a launcher |",
  '',
].join('\n')

const V1_18 = [
  '## Switch accounts at the limit, Codex accounts, a tidier sidebar',
  '',
  '| Feature | How to use it |',
  '|---|---|',
  "| Switch account at the limit | When a Claude or Codex chat's account reaches 95% of its 5-hour or weekly limit, the chat carries on as your next account of the same CLI, with the whole conversation. A message the limit refused is sent again there. **Settings → Chat → Switch account at limit** turns it off or sets 80/90/95/100% |",
  "| Codex accounts | A Codex chat's account button now offers **Continue as…** like Claude: pick another Codex account and the conversation carries on there |",
  "| Projects as dropdowns | Each project in the sidebar opens and closes its chats with the arrow beside it (or → ← on the row), and remembers it. The project of the chat you're in opens on its own. Chats are plain one-line rows with their time; hover one for its branch and account |",
  '| Results under their row | When a background agent or command finishes, its result sits under its own row: one plain line, the whole answer formatted when you open it |',
  '',
  "- The sidebar's account box at the bottom is never covered any more: only the list scrolls.",
  "- A long account name in the sidebar's Usage row is cut short instead of wrapping; the % stays.",
  '- 1.18.1: the sidebar is a clean list again: no boxes around chats, one line per project, and',
  "  only the chat you're in is highlighted.",
  '',
].join('\n')

const V1_10 = [
  '## Agents that keep running',
  '',
  'Agents no longer stop when you close Wraithgrid. A new `wraithgrid` command lets scripts, and',
  'agents in other panes, drive your panes, and a workspace can run its panes on another',
  'computer over ssh.',
  '',
  '',
  '## At a glance',
  '',
  '| Feature | How to use it |',
  '|---|---|',
  '| Keep agents running after closing | Close the window, pick **Keep running** (or **Settings → When the window closes**) |',
  '| Stop them later | Tray icon → **Stop all agents and quit**, or open Wraithgrid and quit with **Stop** |',
  '| Drive panes from a terminal | **Settings → Command line**, then `wraithgrid list`, `send`, `wait`, `read`, `new`, `split` |',
  '| Watch one pane in a terminal | `wraithgrid attach <pane>`; Ctrl+] leaves it running |',
  '| Run a workspace on another computer | **Settings → Machines → Add machine**, then right-click an empty workspace → **Run on …** |',
  '',
  '',
  '## 1. Agents keep running',
  '',
  'Panes now run in a small background process instead of the window. Close the window (or quit)',
  'and choose **Keep running**: the agents carry on, a tray icon shows how many, and the next',
  'launch shows every pane exactly as it is, screen and all. A pane that ended meanwhile shows',
  'its exit code. **Stop agents and quit** works as before. A crashed window no longer takes the',
  'agents with it either.',
  '',
  '## 2. The `wraithgrid` command',
  '',
  'Off until you turn on **Settings → Command line**. Then:',
  '',
  '```sh',
  'wraithgrid list',
  'wraithgrid send alpha "run the tests and fix what fails"',
  'wraithgrid wait alpha --until idle',
  'wraithgrid read alpha --lines 40',
  '```',
  '',
  '`wait --until blocked` returns when the agent asks for approval. Inside a pane,',
  '`$WRAITHGRID_PANE` is its own id, so an agent can open a helper pane with `wraithgrid split`',
  'and prompt it.',
  '',
  '## 3. Attach from any terminal',
  '',
  '`wraithgrid attach alpha` shows the pane in your terminal, keys go to it, and **Ctrl+]**',
  'leaves it running. Over ssh, use `ssh -t`.',
  '',
  '## 4. Other machines',
  '',
  'Add a computer under **Settings → Machines** (a host from `~/.ssh/config`), then set an empty',
  "workspace to **Run on** it. Its panes start there, with that computer's CLIs, folders and",
  'logins, and keep running when you disconnect or quit. It needs Wraithgrid installed there',
  'and ssh with a key or agent.',
  '',
].join('\n')

/** A GitHub release body as the app's workflow writes it: notes, the marker, the PR list. */
const GITHUB_BODY = [
  '**Wraithgrid 2.2.1: Windows fixes.** A small fix release on top of 2.2.',
  '',
  'Fixed:',
  '- **Remove worktree works on Windows again.** Git couldn’t use the folder path.',
  '- **Deleting an account’s folder on Windows** drops its shared links first.',
  '',
  'Notes:',
  '- **Linux** needs WebKitGTK 4.1 (`libwebkit2gtk-4.1`, `webkit2gtk-4.1`).',
  '',
  '<!-- wraithgrid:footer -->',
  '',
  '<details><summary>Pull requests and full changelog</summary>',
  '',
  "## What's Changed",
  '* Fix worktree removal by @someone in https://github.com/cachewraith/wraithgrid-app/pull/12',
  '',
  '**Full Changelog**: https://github.com/cachewraith/wraithgrid-app/compare/v2.2.0...v2.2.1',
  '',
  '</details>',
].join('\n')

const text = (v: string): MdInline => ({ t: 'text', v })
const ofType = <T extends MdBlock['t']>(blocks: MdBlock[], t: T) =>
  blocks.filter((b): b is Extract<MdBlock, { t: T }> => b.t === t)

describe('parseMarkdown on WHATS-NEW sections', () => {
  it('reads the heading, the intro and both New and Fix tables', () => {
    const blocks = parseMarkdown(V2_2_0)
    expect(blocks.map((b) => b.t)).toEqual(['h', 'p', 'table', 'table'])
    expect(blocks[0]).toEqual({ t: 'h', level: 2, c: [text('The 1.26 look is back')] })

    const [added, fixed] = ofType(blocks, 'table')
    expect(added?.head.map(inlineText)).toEqual(['New', 'What changed'])
    expect(added?.rows.map((r) => inlineText(r[0] ?? []))).toEqual([
      '1.26 interface',
      'Terminals',
      'Preview',
    ])
    expect(fixed?.head.map(inlineText)).toEqual(['Fix', 'What changed'])
    expect(fixed?.rows).toHaveLength(2)
    expect(inlineText(fixed?.rows[1]?.[1] ?? [])).toContain("login shell's PATH")
    expect(added?.align).toEqual([null, null])
  })

  it('reads bold inside table cells and a list whose item wraps onto the next line', () => {
    const blocks = parseMarkdown(V1_18)
    expect(blocks.map((b) => b.t)).toEqual(['h', 'table', 'list'])
    const cell = ofType(blocks, 'table')[0]?.rows[0]?.[1] ?? []
    expect(cell).toContainEqual({
      t: 'b',
      c: [text('Settings → Chat → Switch account at limit')],
    })

    const list = ofType(blocks, 'list')[0]
    expect(list?.ordered).toBe(false)
    expect(list?.items).toHaveLength(3)
    expect(list?.items[2]).toEqual([
      {
        t: 'p',
        c: [
          text(
            "1.18.1: the sidebar is a clean list again: no boxes around chats, one line per project, and only the chat you're in is highlighted.",
          ),
        ],
      },
    ])
  })

  it('reads wrapped paragraphs, inline code in headings and a fenced code block', () => {
    const blocks = parseMarkdown(V1_10)
    const first = blocks[1]
    expect(first?.t).toBe('p')
    expect(first?.t === 'p' && first.c).toEqual([
      text('Agents no longer stop when you close Wraithgrid. A new '),
      { t: 'code', v: 'wraithgrid' },
      text(
        ' command lets scripts, and agents in other panes, drive your panes, and a workspace can run its panes on another computer over ssh.',
      ),
    ])

    const headings = ofType(blocks, 'h').map((h) => inlineText(h.c))
    expect(headings).toEqual([
      'Agents that keep running',
      'At a glance',
      '1. Agents keep running',
      '2. The wraithgrid command',
      '3. Attach from any terminal',
      '4. Other machines',
    ])
    expect(ofType(blocks, 'h')[3]?.c).toContainEqual({ t: 'code', v: 'wraithgrid' })

    const code = ofType(blocks, 'code')[0]
    expect(code?.lang).toBe('sh')
    expect(code?.v.split('\n')).toEqual([
      'wraithgrid list',
      'wraithgrid send alpha "run the tests and fix what fails"',
      'wraithgrid wait alpha --until idle',
      'wraithgrid read alpha --lines 40',
    ])
    // "## 1. Agents…" is a heading, not an ordered list.
    expect(ofType(blocks, 'list')).toHaveLength(0)
  })
})

describe('parseMarkdown on a GitHub release body', () => {
  it('reads bold intros, "Fixed:" paragraphs and lists, and drops HTML comments', () => {
    const blocks = parseMarkdown(GITHUB_BODY.slice(0, GITHUB_BODY.indexOf('<details>')))
    expect(blocks.map((b) => b.t)).toEqual(['p', 'p', 'list', 'p', 'list'])
    expect(blocks[0]?.t === 'p' && blocks[0].c[0]).toEqual({
      t: 'b',
      c: [text('Wraithgrid 2.2.1: Windows fixes.')],
    })
    const notes = ofType(blocks, 'list')[1]
    expect(notes?.items[0]?.[0]).toEqual({
      t: 'p',
      c: [
        { t: 'b', c: [text('Linux')] },
        text(' needs WebKitGTK 4.1 ('),
        { t: 'code', v: 'libwebkit2gtk-4.1' },
        text(', '),
        { t: 'code', v: 'webkit2gtk-4.1' },
        text(').'),
      ],
    })
  })

  it('shows raw HTML as text and links bare URLs', () => {
    const blocks = parseMarkdown(GITHUB_BODY)
    const all = JSON.stringify(blocks)
    expect(all).toContain('<details><summary>Pull requests and full changelog</summary>')
    expect(all).not.toContain('wraithgrid:footer')
    const last = blocks.at(-2)
    expect(last?.t === 'p' && last.c).toEqual([
      { t: 'b', c: [text('Full Changelog')] },
      text(': '),
      {
        t: 'link',
        href: 'https://github.com/cachewraith/wraithgrid-app/compare/v2.2.0...v2.2.1',
        c: [text('https://github.com/cachewraith/wraithgrid-app/compare/v2.2.0...v2.2.1')],
      },
    ])
  })
})

describe('parseMarkdown blocks', () => {
  it('reads ordered lists with their start, nested lists and quotes', () => {
    expect(parseMarkdown('3. three\n4. four')).toEqual([
      {
        t: 'list',
        ordered: true,
        start: 3,
        items: [[{ t: 'p', c: [text('three')] }], [{ t: 'p', c: [text('four')] }]],
      },
    ])
    const nested = parseMarkdown('- a\n  - b\n- c')
    expect(nested[0]?.t === 'list' && nested[0].items[0]?.[1]?.t).toBe('list')
    expect(parseMarkdown('> quoted\n> more')).toEqual([
      { t: 'quote', c: [{ t: 'p', c: [text('quoted more')] }] },
    ])
  })

  it('reads table alignment and keeps | inside code in one cell', () => {
    const [table] = parseMarkdown('| a | b | c |\n|:--|:-:|--:|\n| `x | y` | 2 | 3 |')
    expect(table?.t === 'table' && table.align).toEqual(['left', 'center', 'right'])
    expect(table?.t === 'table' && table.rows[0]?.[0]).toEqual([{ t: 'code', v: 'x | y' }])
    expect(tableCells('| a \\| b | c |')).toEqual(['a \\| b', 'c'])
  })

  it('reads rules, keeps an unclosed fence to the end, and ignores "#tag"', () => {
    expect(parseMarkdown('a\n\n---\n\nb').map((b) => b.t)).toEqual(['p', 'hr', 'p'])
    expect(parseMarkdown('```\nopen')).toEqual([{ t: 'code', lang: '', v: 'open' }])
    expect(parseMarkdown('#tag')).toEqual([{ t: 'p', c: [text('#tag')] }])
  })

  it('stops nesting quotes past a limit instead of recursing forever', () => {
    expect(() => parseMarkdown('>'.repeat(5000) + ' deep')).not.toThrow()
  })
})

describe('parseInline', () => {
  it('reads code, bold, italic, links and escapes', () => {
    expect(parseInline('`a` **b** *c* _d_ [e](https://example.com/x) \\*f\\*')).toEqual([
      { t: 'code', v: 'a' },
      text(' '),
      { t: 'b', c: [text('b')] },
      text(' '),
      { t: 'i', c: [text('c')] },
      text(' '),
      { t: 'i', c: [text('d')] },
      text(' '),
      { t: 'link', href: 'https://example.com/x', c: [text('e')] },
      text(' *f*'),
    ])
  })

  it('leaves snake_case, lone stars and unclosed markers as typed', () => {
    expect(parseInline('snake_case_name 2 * 3 **open `tick')).toEqual([
      text('snake_case_name 2 * 3 **open `tick'),
    ])
  })

  it('keeps the WHATS-NEW version stamp as italic', () => {
    expect(parseInline('*v2.4.0 · 2026-11-21*')).toEqual([
      { t: 'i', c: [text('v2.4.0 · 2026-11-21')] },
    ])
  })

  it('links only http(s), and shows any other link as its label', () => {
    expect(parseInline('[x](javascript:alert(1))')).toEqual([text('x')])
    expect(parseInline('[x](data:text/html,hi)')).toEqual([text('x')])
    expect(parseInline('[format](THEMES.md)')).toEqual([text('format')])
    expect(parseInline('[x](//evil.example)')).toEqual([text('x')])
    expect(parseInline('<javascript:alert(1)>')).toEqual([text('<javascript:alert(1)>')])
  })

  it('never nests a link in a link, and trims sentence punctuation off bare URLs', () => {
    expect(parseInline('[see https://a.example](https://b.example)')).toEqual([
      { t: 'link', href: 'https://b.example/', c: [text('see https://a.example')] },
    ])
    expect(parseInline('(at https://a.example/x).')).toEqual([
      text('(at '),
      { t: 'link', href: 'https://a.example/x', c: [text('https://a.example/x')] },
      text(').'),
    ])
  })

  it('shows an image as a link to it, never as an image', () => {
    expect(parseInline('![shot](https://example.com/a.png)')).toEqual([
      { t: 'link', href: 'https://example.com/a.png', c: [text('shot')] },
    ])
  })

  it('keeps HTML as text', () => {
    expect(parseInline('<img src=x onerror=alert(1)><script>x</script>')).toEqual([
      text('<img src=x onerror=alert(1)><script>x</script>'),
    ])
  })
})

describe('safeHref', () => {
  it.each([
    ['https://example.com', 'https://example.com/'],
    ['HTTP://example.com/a b', 'http://example.com/a%20b'],
    ['javascript:alert(1)', null],
    ['  javascript:alert(1)', null],
    ['mailto:a@b.c', null],
    ['/docs', null],
    ['https://', null],
  ])('%s → %s', (raw, href) => {
    expect(safeHref(raw)).toBe(href)
  })
})

describe('withoutSections', () => {
  it('drops a matching section up to the next heading of its level', () => {
    const blocks = parseMarkdown(
      '## New\n\nkeep\n\n## Downloads\n\n- a.deb\n\n### Linux\n\nx\n\n## Fixed\n\nkeep too',
    )
    const out = withoutSections(blocks, /^downloads\b/i)
    expect(out.map((b) => (b.t === 'h' || b.t === 'p' ? inlineText(b.c) : b.t))).toEqual([
      'New',
      'keep',
      'Fixed',
      'keep too',
    ])
  })
})
