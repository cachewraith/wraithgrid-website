import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/landing.css'
import './styles/themes.css'
import './styles/docs.css'
import './styles/pages.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { RELEASE_DATA_ID, readReleaseData } from './lib/release'

const root = document.getElementById('root')
if (!root) throw new Error('#root is missing from index.html')

// The changelog's prerendered release list, so hydration renders exactly what the build did.
const releases = readReleaseData(document.getElementById(RELEASE_DATA_ID)?.textContent)
const app = (
  <StrictMode>
    <App path={location.pathname} releases={releases} />
  </StrictMode>
)
// Builds ship prerendered HTML (scripts/prerender.mjs) to hydrate; the dev server doesn't.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
