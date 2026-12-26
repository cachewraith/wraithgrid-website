import type { ReactNode } from 'react'

interface Props {
  /** The section's id, and the start of its heading's. */
  id: string
  title: string
  intro?: ReactNode
  children: ReactNode
}

/** A section: its title at the left, like in a manual, and what it says at the right. */
export function Block({ id, title, intro, children }: Props) {
  return (
    <section id={id} className="block" aria-labelledby={`${id}-title`}>
      <header className="block-head">
        <h2 id={`${id}-title`}>{title}</h2>
        {intro && <p>{intro}</p>}
      </header>
      <div className="block-body">{children}</div>
    </section>
  )
}
