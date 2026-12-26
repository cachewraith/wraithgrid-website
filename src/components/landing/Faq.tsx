import { FAQS } from '../../content'
import { Block } from './Block'

export function Faq() {
  return (
    <Block id="faq" title="Questions">
      <div className="faq">
        {FAQS.map((f) => (
          <details key={f.q}>
            <summary>
              <span>{f.q}</span>
              <span className="faq-icon" aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </Block>
  )
}
