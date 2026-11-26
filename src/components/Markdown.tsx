import { Fragment } from 'react'
import type { Align, MdBlock, MdInline } from '../lib/markdown'
import { ExternalLink } from './ExternalLink'

export function Inlines({ nodes }: { nodes: readonly MdInline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        switch (n.t) {
          case 'code':
            return <code key={i}>{n.v}</code>
          case 'b':
            return (
              <strong key={i}>
                <Inlines nodes={n.c} />
              </strong>
            )
          case 'i':
            return (
              <em key={i}>
                <Inlines nodes={n.c} />
              </em>
            )
          case 'link':
            return (
              <ExternalLink key={i} href={n.href}>
                <Inlines nodes={n.c} />
              </ExternalLink>
            )
          default:
            return <Fragment key={i}>{n.v}</Fragment>
        }
      })}
    </>
  )
}

type HeadingTag = 'h3' | 'h4' | 'h5' | 'h6'

/** A class, not a style attribute: the CSP has no 'unsafe-inline' for styles. */
function alignClass(align: Align | undefined): string | undefined {
  return align ? `md-${align}` : undefined
}

function Block({ b, top }: { b: MdBlock; top: number }) {
  switch (b.t) {
    case 'h': {
      const H = `h${String(Math.min(6, Math.max(3, top + b.level)))}` as HeadingTag
      return (
        <H>
          <Inlines nodes={b.c} />
        </H>
      )
    }
    case 'p':
      return (
        <p>
          <Inlines nodes={b.c} />
        </p>
      )
    case 'list': {
      const items = b.items.map((item, i) => (
        <li key={i}>
          {item.map((child, j) =>
            // A list item's first paragraph sits in the <li> itself, as in a tight list.
            j === 0 && child.t === 'p' ? (
              <Inlines key={j} nodes={child.c} />
            ) : (
              <Block key={j} b={child} top={top} />
            ),
          )}
        </li>
      ))
      return b.ordered ? (
        <ol start={b.start === 1 ? undefined : b.start}>{items}</ol>
      ) : (
        <ul>{items}</ul>
      )
    }
    case 'table':
      return (
        <div className="md-table">
          <table>
            <thead>
              <tr>
                {b.head.map((cell, i) => (
                  <th key={i} scope="col" className={alignClass(b.align[i])}>
                    <Inlines nodes={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i} className={alignClass(b.align[i])}>
                      <Inlines nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'code':
      return (
        <pre className="md-code" tabIndex={0}>
          <code>{b.v}</code>
        </pre>
      )
    case 'quote':
      return (
        <blockquote>
          {b.c.map((child, i) => (
            <Block key={i} b={child} top={top} />
          ))}
        </blockquote>
      )
    default:
      return <hr />
  }
}

function minHeading(blocks: readonly MdBlock[]): number {
  let min = 7
  for (const b of blocks) if (b.t === 'h') min = Math.min(min, b.level)
  return min
}

interface Props {
  blocks: readonly MdBlock[]
  /** The level the notes' biggest heading gets, under the page's own headings. */
  headingLevel?: 3 | 4
}

/** Parsed Markdown (lib/markdown.ts) as React elements: never HTML. */
export function Markdown({ blocks, headingLevel = 3 }: Props) {
  // "## Title" and "# Title" both become headingLevel; smaller ones follow under it.
  const top = headingLevel - minHeading(blocks)
  return (
    <div className="md">
      {blocks.map((b, i) => (
        <Block key={i} b={b} top={top} />
      ))}
    </div>
  )
}
