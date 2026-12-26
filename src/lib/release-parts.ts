/**
 * A release's notes split the way the app's About shows them: a title, the intro, the "New"
 * changes as cards and the "Fixed" ones as rows, then anything else. Two shapes exist on
 * GitHub: the app's WHATS-NEW sections (`## Title`, then `| New | … |` / `| Fix | … |` tables)
 * and older hand-written bodies (`**Wraithgrid 2.4.0: title.**`, then `New:` / `Fixed:` lists
 * whose items start with a bold name). Both come out the same.
 */
import { inlineText, type MdBlock, type MdInline } from './markdown'

export interface ChangeItem {
  name: MdInline[]
  text: MdInline[]
}

export interface ReleaseParts {
  title: string | null
  /** Blocks before the first New/Fixed group (the intro). */
  intro: MdBlock[]
  added: ChangeItem[]
  fixed: ChangeItem[]
  /** Blocks after it (notes, links). */
  after: MdBlock[]
}

type Kind = 'added' | 'fixed'

function kindOf(label: string): Kind | null {
  const k = label.trim().replace(/[:.]$/, '').toLowerCase()
  if (k === 'new' || k === 'feature' || k === 'features' || k === 'added') return 'added'
  if (k === 'fix' || k === 'fixed' || k === 'fixes') return 'fixed'
  return null
}

/** Trailing "." and spaces off a bold name; leading ones off the sentence after it. */
function trimEnd(nodes: MdInline[]): MdInline[] {
  const out = [...nodes]
  const last = out[out.length - 1]
  if (last?.t === 'text') out[out.length - 1] = { t: 'text', v: last.v.replace(/[\s.:]+$/, '') }
  return out
}

function trimStart(nodes: MdInline[]): MdInline[] {
  const out = [...nodes]
  const first = out[0]
  if (first?.t === 'text') {
    const v = first.v.replace(/^[\s:—–-]+/, '')
    if (v) out[0] = { t: 'text', v }
    else out.shift()
  }
  return out
}

/** One list item: a bold lead is the name, the rest the sentence. */
function itemFromList(blocks: MdBlock[]): ChangeItem | null {
  const p = blocks[0]
  if (p?.t !== 'p' || p.c.length === 0) return null
  const [lead, ...rest] = p.c
  if (lead?.t === 'b') return { name: trimEnd(lead.c), text: trimStart(rest) }
  return { name: [], text: p.c }
}

/** "Wraithgrid 2.4.0: your account." → "your account" (an old body's bold first line). */
function oldTitle(p: MdBlock): string | null {
  if (p.t !== 'p' || p.c.length !== 1 || p.c[0]?.t !== 'b') return null
  const text = inlineText(p.c[0].c).trim()
  const m = /^(?:Beekumi|Wraithgrid)\s+\d+\.\d+\.\d+[^:]*:\s*(.+?)\.?$/.exec(text)
  return m?.[1] ?? null
}

export function releaseParts(blocks: readonly MdBlock[]): ReleaseParts {
  const out: ReleaseParts = { title: null, intro: [], added: [], fixed: [], after: [] }
  let seen = false
  let i = 0
  const first = blocks[0]
  if (first?.t === 'h' && first.level <= 2) {
    out.title = inlineText(first.c).replace(/^What['’]s new in [^:]+:\s*/i, '')
    i = 1
  } else if (first && oldTitle(first)) {
    out.title = oldTitle(first)
    i = 1
  }
  for (; i < blocks.length; i++) {
    const b = blocks[i]
    if (!b) continue
    // `| New | What it does |` tables.
    if (b.t === 'table') {
      const kind = kindOf(inlineText(b.head[0] ?? []))
      if (kind) {
        for (const row of b.rows)
          out[kind].push({
            name: row[0] ?? [],
            text: row.slice(1).flatMap((c, j) => (j ? [{ t: 'text', v: ' ' }, ...c] : c)),
          })
        seen = true
        continue
      }
    }
    // `New:` followed by a list.
    const next = blocks[i + 1]
    if (b.t === 'p' && next?.t === 'list') {
      const kind = kindOf(inlineText(b.c))
      if (kind && inlineText(b.c).trim().endsWith(':')) {
        for (const item of next.items) {
          const it = itemFromList(item)
          if (it) out[kind].push(it)
        }
        seen = true
        i++
        continue
      }
    }
    ;(seen ? out.after : out.intro).push(b)
  }
  return out
}
