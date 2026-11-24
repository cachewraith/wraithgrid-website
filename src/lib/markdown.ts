/**
 * A small Markdown parser for release notes (the app's docs/WHATS-NEW.md sections and GitHub
 * release bodies): headings, paragraphs, lists, tables, fenced code, quotes and rules, with
 * `code`, **bold**, *italic* and links inline. It returns a tree that components/Markdown.tsx
 * renders as React elements, so text never becomes HTML: raw HTML stays visible as text, and
 * a link only becomes one when it is http(s). Pure functions, so the parser is unit-tested.
 */

export type MdInline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'b'; c: MdInline[] }
  | { t: 'i'; c: MdInline[] }
  | { t: 'link'; href: string; c: MdInline[] }

export type Align = 'left' | 'center' | 'right' | null

export type MdBlock =
  | { t: 'h'; level: number; c: MdInline[] }
  | { t: 'p'; c: MdInline[] }
  | { t: 'list'; ordered: boolean; start: number; items: MdBlock[][] }
  | { t: 'table'; align: Align[]; head: MdInline[][]; rows: MdInline[][][] }
  | { t: 'code'; lang: string; v: string }
  | { t: 'quote'; c: MdBlock[] }
  | { t: 'hr' }

/** Quotes in lists in quotes…: deeper nesting reads as plain text. */
const MAX_DEPTH = 8

const FENCE = /^( {0,3})(`{3,}|~{3,})\s*([\w+#.-]*)/
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])(?:([ \t]+)(.*))?$/
const QUOTE = /^ {0,3}> ?(.*)$/

/** Only absolute http(s) links are kept, normalised; anything else is shown as text. */
export function safeHref(raw: string): string | null {
  const text = raw.trim()
  if (!/^https?:\/\//i.test(text)) return null
  try {
    const url = new URL(text)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

// ---------- Inline ----------

const ESCAPABLE = /[!-/:-@[-`{-~]/
const WORD = /[\p{L}\p{N}]/u
const AUTOLINK = /<(https?:\/\/[^\s<>]+)>/iy
const BARE_URL = /https?:\/\/[^\s<]+/iy

interface InlineOptions {
  depth: number
  /** Off inside a link's label, so links never nest. */
  links: boolean
}

/** Where the emphasis opened at `from` closes, or -1. Closers follow a non-space. */
function findCloser(s: string, from: number, d: string): number {
  const ch = d.charAt(0)
  for (let j = s.indexOf(d, from); j !== -1; j = s.indexOf(d, j + 1)) {
    if (j === from || /\s/.test(s.charAt(j - 1))) continue
    if (d.length === 1 && (s.charAt(j + 1) === ch || s.charAt(j - 1) === ch)) {
      // Part of a ** pair: step over the pair.
      j++
      continue
    }
    if (ch === '_' && WORD.test(s.charAt(j + d.length))) continue
    return j
  }
  return -1
}

/** Trailing punctuation after a bare URL belongs to the sentence, as does an unmatched ")". */
function trimUrl(url: string): string {
  let out = url.replace(/[.,:;!?'"*_]+$/, '')
  while (out.endsWith(')') && out.split('(').length < out.split(')').length) {
    out = out.slice(0, -1).replace(/[.,:;!?'"*_]+$/, '')
  }
  return out
}

interface LinkMatch {
  label: string
  href: string | null
  end: number
}

/** `[label](href "title")` starting at the `[`; null when it isn't one. */
function matchLink(s: string, at: number): LinkMatch | null {
  let depth = 0
  let close = -1
  for (let k = at; k < s.length; k++) {
    const c = s.charAt(k)
    if (c === '\\') k++
    else if (c === '[') depth++
    else if (c === ']' && --depth === 0) {
      close = k
      break
    }
  }
  if (close === -1 || s.charAt(close + 1) !== '(') return null

  let k = close + 2
  while (s.charAt(k) === ' ') k++
  let dest: string
  if (s.charAt(k) === '<') {
    const end = s.indexOf('>', k)
    if (end === -1) return null
    dest = s.slice(k + 1, end)
    k = end + 1
  } else {
    let parens = 0
    const start = k
    for (; k < s.length; k++) {
      const c = s.charAt(k)
      if (/\s/.test(c)) break
      if (c === '(') parens++
      else if (c === ')' && parens-- === 0) break
    }
    dest = s.slice(start, k)
  }
  while (s.charAt(k) === ' ') k++
  const quote = s.charAt(k)
  if (quote === '"' || quote === "'") {
    const end = s.indexOf(quote, k + 1)
    if (end === -1) return null
    k = end + 1
    while (s.charAt(k) === ' ') k++
  }
  if (s.charAt(k) !== ')') return null
  return { label: s.slice(at + 1, close), href: safeHref(dest), end: k + 1 }
}

function inline(s: string, opts: InlineOptions): MdInline[] {
  const out: MdInline[] = []
  let text = ''
  const push = (node: MdInline) => {
    if (text) out.push({ t: 'text', v: text })
    text = ''
    out.push(node)
  }
  const deeper: InlineOptions = { ...opts, depth: opts.depth + 1 }

  let i = 0
  while (i < s.length) {
    const c = s.charAt(i)

    if (c === '\\' && ESCAPABLE.test(s.charAt(i + 1))) {
      text += s.charAt(i + 1)
      i += 2
      continue
    }

    if (c === '`') {
      let n = 1
      while (s.charAt(i + n) === '`') n++
      const fence = '`'.repeat(n)
      let j = s.indexOf(fence, i + n)
      // A longer run of backticks doesn't close this one.
      while (j !== -1 && s.charAt(j + n) === '`') {
        let k = j
        while (s.charAt(k) === '`') k++
        j = s.indexOf(fence, k)
      }
      if (j === -1) {
        text += fence
        i += n
        continue
      }
      let code = s.slice(i + n, j)
      if (code.length > 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) {
        code = code.slice(1, -1)
      }
      push({ t: 'code', v: code })
      i = j + n
      continue
    }

    if ((c === '*' || c === '_') && opts.depth < MAX_DEPTH) {
      const d = s.charAt(i + 1) === c ? c + c : c
      const start = i + d.length
      const intraword = c === '_' && WORD.test(s.charAt(i - 1))
      const end =
        !intraword && start < s.length && !/\s/.test(s.charAt(start)) ? findCloser(s, start, d) : -1
      if (end === -1) {
        text += d
        i = start
        continue
      }
      push({ t: d.length === 2 ? 'b' : 'i', c: inline(s.slice(start, end), deeper) })
      i = end + d.length
      continue
    }

    const image = c === '!' && s.charAt(i + 1) === '['
    if ((c === '[' || image) && opts.depth < MAX_DEPTH) {
      const m = matchLink(s, image ? i + 1 : i)
      if (m) {
        // Images aren't shown (the site loads none from elsewhere): their alt text links to them.
        const label = inline(m.label, { depth: opts.depth + 1, links: false })
        if (m.href && opts.links) push({ t: 'link', href: m.href, c: label })
        else for (const node of label) push(node)
        i = m.end
        continue
      }
    }

    if (opts.links && c === '<') {
      AUTOLINK.lastIndex = i
      const m = AUTOLINK.exec(s)
      const href = m?.[1] ? safeHref(m[1]) : null
      if (m?.[1] && href) {
        push({ t: 'link', href, c: [{ t: 'text', v: m[1] }] })
        i += m[0].length
        continue
      }
    }

    if (opts.links && (c === 'h' || c === 'H') && !WORD.test(s.charAt(i - 1))) {
      BARE_URL.lastIndex = i
      const m = BARE_URL.exec(s)
      const url = m ? trimUrl(m[0]) : ''
      const href = url ? safeHref(url) : null
      if (href) {
        push({ t: 'link', href, c: [{ t: 'text', v: url }] })
        i += url.length
        continue
      }
    }

    text += c
    i++
  }
  if (text) out.push({ t: 'text', v: text })
  return out
}

/** Inline Markdown as a tree. Exported for tests and table cells. */
export function parseInline(text: string): MdInline[] {
  return inline(text, { depth: 0, links: true })
}

// ---------- Blocks ----------

const blank = (line: string) => line.trim() === ''
const indentOf = (line: string) => line.length - line.trimStart().length

/** Table cells, split on `|` that is neither escaped nor inside backticks. */
export function tableCells(row: string): string[] {
  const out: string[] = []
  let cur = ''
  let code = false
  const s = row
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i)
    if (c === '`') code = !code
    if (c === '|' && !code && s.charAt(i - 1) !== '\\') {
      out.push(cur.trim())
      cur = ''
    } else cur += c
  }
  out.push(cur.trim())
  return out
}

function tableAlign(line: string): Align[] | null {
  if (!line.includes('|') && !line.includes('-')) return null
  const cells = tableCells(line)
  if (!cells.every((c) => /^:?-+:?$/.test(c))) return null
  return cells.map((c) =>
    c.startsWith(':') && c.endsWith(':')
      ? 'center'
      : c.endsWith(':')
        ? 'right'
        : c.startsWith(':')
          ? 'left'
          : null,
  )
}

/** A table starts at a row with `|` followed by a `|---|` rule with as many cells. */
function tableStart(lines: readonly string[], i: number): Align[] | null {
  const head = lines[i] ?? ''
  const rule = lines[i + 1]
  if (!head.includes('|') || rule === undefined || !rule.includes('|')) return null
  const align = tableAlign(rule)
  return align && align.length === tableCells(head).length ? align : null
}

function startsBlock(lines: readonly string[], i: number): boolean {
  const line = lines[i] ?? ''
  return (
    HEADING.test(line) ||
    FENCE.test(line) ||
    RULE.test(line) ||
    QUOTE.test(line) ||
    ITEM.test(line) ||
    tableStart(lines, i) !== null
  )
}

function parseList(lines: readonly string[], i: number, depth: number): [MdBlock, number] {
  const first = ITEM.exec(lines[i] ?? '')
  const ordered = /\d/.test(first?.[2] ?? '')
  const start = ordered ? Number.parseInt(first?.[2] ?? '1', 10) : 1
  const items: MdBlock[][] = []

  while (i < lines.length) {
    const m = ITEM.exec(lines[i] ?? '')
    if (!m || /\d/.test(m[2] ?? '') !== ordered) break
    // Continuation lines are indented to the item's text (marker + space), at most 4 deep.
    const width = Math.min((m[1] ?? '').length + (m[2] ?? '').length + (m[3] ?? ' ').length, 6)
    const body = [m[4] ?? '']
    i++
    while (i < lines.length) {
      const line = lines[i] ?? ''
      if (blank(line)) {
        let j = i
        while (j < lines.length && blank(lines[j] ?? '')) j++
        if (j < lines.length && indentOf(lines[j] ?? '') >= width) {
          for (; i < j; i++) body.push('')
          continue
        }
        break
      }
      if (indentOf(line) >= width) body.push(line.slice(width))
      else if (startsBlock(lines, i)) break
      else body.push(line.trimStart()) // a lazy continuation of the item's paragraph
      i++
    }
    items.push(blocks(body, depth + 1))

    // A blank line between two items keeps the list going.
    let j = i
    while (j < lines.length && blank(lines[j] ?? '')) j++
    const next = ITEM.exec(lines[j] ?? '')
    if (j > i && next && /\d/.test(next[2] ?? '') === ordered) i = j
  }
  return [{ t: 'list', ordered, start, items }, i]
}

function blocks(lines: readonly string[], depth: number): MdBlock[] {
  const out: MdBlock[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i] ?? ''
    if (blank(line)) {
      i++
      continue
    }

    const fence = FENCE.exec(line)
    if (fence) {
      const indent = (fence[1] ?? '').length
      const mark = fence[2] ?? '```'
      const body: string[] = []
      i++
      while (i < lines.length) {
        const l = lines[i] ?? ''
        const t = l.trim()
        if (t.startsWith(mark) && t.replaceAll(mark.charAt(0), '') === '') break
        body.push(l.slice(Math.min(indent, indentOf(l))))
        i++
      }
      i++ // the closing fence, if any
      out.push({ t: 'code', lang: fence[3] ?? '', v: body.join('\n') })
      continue
    }

    const heading = HEADING.exec(line)
    if (heading) {
      out.push({
        t: 'h',
        level: (heading[1] ?? '#').length,
        c: parseInline(heading[2] ?? ''),
      })
      i++
      continue
    }

    if (RULE.test(line)) {
      out.push({ t: 'hr' })
      i++
      continue
    }

    if (depth < MAX_DEPTH && QUOTE.test(line)) {
      const body: string[] = []
      while (i < lines.length) {
        const l = lines[i] ?? ''
        const q = QUOTE.exec(l)
        if (q) body.push(q[1] ?? '')
        else if (!blank(l) && !startsBlock(lines, i)) body.push(l)
        else break
        i++
      }
      out.push({ t: 'quote', c: blocks(body, depth + 1) })
      continue
    }

    if (depth < MAX_DEPTH && ITEM.test(line)) {
      const [list, next] = parseList(lines, i, depth)
      out.push(list)
      i = next
      continue
    }

    const align = tableStart(lines, i)
    if (align) {
      const width = align.length
      const fit = (cells: string[]) =>
        Array.from({ length: width }, (_, k) => parseInline(cells[k] ?? ''))
      const head = fit(tableCells(line))
      const rows: MdInline[][][] = []
      i += 2
      while (i < lines.length && (lines[i] ?? '').includes('|') && !blank(lines[i] ?? '')) {
        rows.push(fit(tableCells(lines[i] ?? '')))
        i++
      }
      out.push({ t: 'table', align, head, rows })
      continue
    }

    const para: string[] = [line.trim()]
    i++
    while (i < lines.length && !blank(lines[i] ?? '') && !startsBlock(lines, i)) {
      para.push((lines[i] ?? '').trim())
      i++
    }
    out.push({ t: 'p', c: parseInline(para.join(' ')) })
  }
  return out
}

/** Markdown as a block tree. HTML comments are dropped; any other HTML stays as text. */
export function parseMarkdown(md: string): MdBlock[] {
  const lines = md
    .replace(/\r\n?/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .map((l) => l.replace(/^\t+/, (tabs) => '    '.repeat(tabs.length)))
  return blocks(lines, 0)
}

/** The plain text of inline nodes, e.g. to compare a heading. */
export function inlineText(nodes: readonly MdInline[]): string {
  return nodes.map((n) => (n.t === 'text' || n.t === 'code' ? n.v : inlineText(n.c))).join('')
}

/**
 * Drops each section whose heading matches, up to the next heading of the same or a higher
 * level. Used to leave a downloads list out of release notes.
 */
export function withoutSections(list: readonly MdBlock[], test: RegExp): MdBlock[] {
  const out: MdBlock[] = []
  let skipping = 0
  for (const b of list) {
    if (b.t === 'h') {
      if (skipping && b.level > skipping) continue
      skipping = test.test(inlineText(b.c).trim()) ? b.level : 0
      if (skipping) continue
    } else if (skipping) continue
    out.push(b)
  }
  return out
}
