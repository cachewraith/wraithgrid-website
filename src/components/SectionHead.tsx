import type { ReactNode } from 'react'

interface Props {
  id: string
  eyebrow: string
  title: ReactNode
  children?: ReactNode
}

/** Every landing section opens the same way: a small label, the heading, one paragraph. */
export function SectionHead({ id, eyebrow, title, children }: Props) {
  return (
    <header className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {children ? <p className="section-lede">{children}</p> : null}
    </header>
  )
}
