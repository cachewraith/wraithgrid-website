import { RELEASES_URL, SOURCE_URL, WEB_APP_URL } from '../lib/release'
import { docsPath } from '../lib/docs'
import { pagePath } from '../lib/pages'
import { sectionPath } from '../lib/sections'
import { ExternalLink } from './ExternalLink'

const BASE = import.meta.env.BASE_URL

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <a className="brand" href={BASE}>
            <img src={`${BASE}icon.svg`} alt="" width="24" height="24" />
            <span>Wraithgrid</span>
          </a>
          <p>
            All your coding agents, side by side. Free and open source, for Windows, macOS and
            Linux.
          </p>
        </div>
        <nav className="footer-cols" aria-label="Footer">
          <div>
            <h2>Product</h2>
            <ul>
              <li>
                <a href={sectionPath('features', BASE)}>Features</a>
              </li>
              <li>
                <a href={sectionPath('install', BASE)}>Install</a>
              </li>
              <li>
                <a href={pagePath('changelog', BASE)}>Changelog</a>
              </li>
              <li>
                <a href={`${WEB_APP_URL}/login`}>Web app</a>
              </li>
              <li>
                <a href={sectionPath('shortcuts', BASE)}>Shortcuts</a>
              </li>
              <li>
                <a href={sectionPath('faq', BASE)}>FAQ</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>Docs</h2>
            <ul>
              <li>
                <a href={docsPath('', BASE)}>Getting started</a>
              </li>
              <li>
                <a href={docsPath('chat', BASE)}>Chat</a>
              </li>
              <li>
                <a href={docsPath('git', BASE)}>Git repositories</a>
              </li>
              <li>
                <a href={docsPath('accounts', BASE)}>Accounts</a>
              </li>
              <li>
                <a href={docsPath('themes', BASE)}>Themes</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>Project</h2>
            <ul>
              <li>
                <ExternalLink href={SOURCE_URL}>Source code</ExternalLink>
              </li>
              <li>
                <ExternalLink href={RELEASES_URL}>Releases</ExternalLink>
              </li>
              <li>
                <a href={`${BASE}feedback.html`}>Feedback</a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="container footer-notes">
        <p>
          This site has no analytics, trackers or cookies. The app’s usage statistics are counts
          only, and Settings → Data and storage turns them off.
        </p>
        <p>
          Wraithgrid is an independent project, not affiliated with Anthropic, OpenAI or Google.
        </p>
      </div>
    </footer>
  )
}
