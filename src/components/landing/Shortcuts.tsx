import { SHORTCUTS } from '../../content'
import { Block } from './Block'

export function Shortcuts() {
  return (
    <Block
      id="shortcuts"
      title="Shortcuts"
      intro="On a Mac, press ⌘ where these say Ctrl. You can change them in Settings → Keyboard."
    >
      <dl className="keys">
        {SHORTCUTS.map((s) => (
          <div key={s.action}>
            <dt>{s.action}</dt>
            <dd>
              {s.keys.map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  )
}
