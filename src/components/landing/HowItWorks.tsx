import { CodeBlock } from '../CodeBlock'
import { ProviderMark, type ProviderId } from '../ProviderMark'
import { Block } from './Block'

/** What the picture shows running: made up, in the app's own words for each state. */
const RUNNING: readonly { id: ProviderId; account: string; state: string; kind: string }[] = [
  { id: 'claude', account: 'work', state: 'Working', kind: 'is-working' },
  { id: 'claude', account: 'client-acme', state: 'Needs you', kind: 'is-waiting' },
  { id: 'codex', account: 'codex-work', state: 'Working', kind: 'is-working' },
  { id: 'gemini', account: 'gemini', state: 'Done', kind: '' },
]

export function HowItWorks() {
  return (
    <Block id="how" title="How it works">
      <div className="prose">
        <p>
          The agents do not run in the window. They run in a small background process next to it, so
          closing the window does not stop them.
        </p>
      </div>
      <div className="wire">
        <div className="wire-node">
          <h3>The window</h3>
          <p>Chats, terminals, changes and settings. Open and close it as you like.</p>
        </div>
        <p className="wire-link">
          <span>local socket</span>
        </p>
        <div className="wire-node">
          <h3>beekumi-host</h3>
          <p>Starts the agents, keeps their screens and hands them back to the window.</p>
        </div>
        <ul className="wire-tree" aria-label="Agents it runs">
          {RUNNING.map((r) => (
            <li key={r.account}>
              <ProviderMark id={r.id} size={16} />
              <span>{r.account}</span>
              <span className={`state ${r.kind}`.trim()}>{r.state}</span>
            </li>
          ))}
        </ul>
      </div>
      <ol className="steps">
        <li>
          <h3>You pick an account and a folder</h3>
          <p>
            An account is one sign-in of one tool, with a folder of its own on your computer. A
            project is a folder with your code.
          </p>
        </li>
        <li>
          <h3>Beekumi starts the tool there</h3>
          <p>
            It points the tool at that account’s folder, with the setting the tool has for it, and
            runs the command you installed. For Claude Code that comes down to this:
          </p>
          <CodeBlock
            code="cd ~/code/api-server && CLAUDE_CONFIG_DIR=~/.beekumi/accounts/work claude"
            label="How an account is started"
          />
        </li>
        <li>
          <h3>The tool does the rest</h3>
          <p>
            It signs in, reads the project and talks to its own servers, as in any terminal. Beekumi
            shows what it says and passes on what you answer.
          </p>
        </li>
      </ol>
    </Block>
  )
}
