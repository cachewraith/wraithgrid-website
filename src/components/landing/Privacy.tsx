import { LIMITS, PRIVACY } from '../../content'
import { Block } from './Block'

/** What leaves the computer, and what the app can't do: said before the download, not after. */
export function Privacy() {
  return (
    <>
      <Block id="privacy" title="Privacy">
        <dl className="rows">
          {PRIVACY.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.body}</dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block id="limits" title="Good to know">
        <ul className="plain">
          {LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </Block>
    </>
  )
}
