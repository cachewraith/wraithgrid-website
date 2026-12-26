import { INTRO, REASONS } from '../../content'
import { Block } from './Block'

export function Intro() {
  return (
    <Block id="about" title="What it is">
      <div className="prose">
        {INTRO.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <dl className="rows">
        {REASONS.map((r) => (
          <div key={r.title}>
            <dt>{r.title}</dt>
            <dd>{r.body}</dd>
          </div>
        ))}
      </dl>
    </Block>
  )
}
