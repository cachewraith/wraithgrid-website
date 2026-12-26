import { AGENTS, AGENT_NOTES } from '../../content'
import { ProviderMark } from '../ProviderMark'
import { Block } from './Block'

export function Agents() {
  return (
    <Block
      id="agents"
      title="Agents"
      intro="Install the ones you use. Beekumi finds them on your computer, and tells you the command for one that is missing."
    >
      <div className="table agents-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Agent</th>
              <th scope="col">Command</th>
              <th scope="col">Before it runs a tool</th>
              <th scope="col">Sign-in</th>
            </tr>
          </thead>
          <tbody>
            {AGENTS.map((a) => (
              <tr key={a.id}>
                <th scope="row">
                  <span className="agent-name">
                    <ProviderMark id={a.id} size={18} />
                    {a.name}
                  </span>
                </th>
                <td>
                  <code>{a.command}</code>
                </td>
                <td>{a.approvals}</td>
                <td>{a.signIn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol className="notes">
        {AGENT_NOTES.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ol>
    </Block>
  )
}
