/**
 * The "Ask about a Git repo" page: validates a Git URL, branch and question, and builds the
 * `wraithgrid://clone` link the desktop app (v2.5.0 and later) opens. The app shows its New
 * project dialog prefilled in Git mode and asks before cloning; a question is only put in the
 * first chat's message box, never sent. Pure functions, so every rule is unit-tested.
 */
import { pagePath } from './pages'

export const CLONE_LINK = 'wraithgrid://clone'
/** The first app version that registers the link. */
export const MIN_APP_VERSION = '2.5.0'
export const MAX_REPO = 2000
export const MAX_BRANCH = 100
export const MAX_PROMPT = 4000

export interface CloneForm {
  repo: string
  branch: string
  prompt: string
}

export type CloneErrors = Partial<Record<keyof CloneForm, string>>

export type CloneResult =
  | {
      ok: true
      /** The repository as the app will get it; a GitHub shorthand is expanded. */
      repo: string
      branch: string
      prompt: string
      link: string
    }
  | { ok: false; errors: CloneErrors }

const BAD_CHARS = /[\s\p{Cc}\p{Cf}\\]/u
const DOT_SEGMENT = /\/(?:\.|%2e){1,2}(?:[/?#]|$)/i
const HOST = /^(?:[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?|\[[0-9A-Fa-f:.]+\])$/
const SCP = /^([A-Za-z0-9._-]+)@([A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?):([A-Za-z0-9._~/-]+)$/
/** GitHub's own limits: an owner is up to 39 letters, digits and inner hyphens. */
const SHORTHAND = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)\/([A-Za-z0-9._-]{1,100})$/
/**
 * The app's own patterns (wraithgrid src/shared/git-url.ts = app-rs clone.rs): a URL must also
 * pass these, or the app ignores the link. No query, fragment, IPv6 host or `@()!` in the path.
 */
const APP_URL = [
  /^https:\/\/(?:[^@/\s]+@)?[A-Za-z0-9][A-Za-z0-9.-]*(?::[0-9]{1,5})?\/[A-Za-z0-9._~%/+-]+$/,
  /^ssh:\/\/(?:[A-Za-z0-9._-]+@)?[A-Za-z0-9][A-Za-z0-9.-]*(?::[0-9]{1,5})?\/[A-Za-z0-9._~%/+-]+$/,
  /^[A-Za-z0-9._-]+@[A-Za-z0-9][A-Za-z0-9.-]*:[A-Za-z0-9._~/+][A-Za-z0-9._~%/+-]*$/,
]
const appTakes = (url: string): boolean => !url.includes('::') && APP_URL.some((r) => r.test(url))
const APP_HINT =
  'Wraithgrid can’t clone that URL: use the plain repository address (letters, digits and . _ ~ % + - / in the path; no ? or #).'
const REPO_HINT = 'Use an https:// or ssh:// URL, git@host:owner/repo, or owner/repo for GitHub.'

/** A path a clone can use: something after the host, with no `..` segment. */
function goodPath(path: string): boolean {
  const parts = path.split('/').filter(Boolean)
  return parts.length > 0 && !parts.some((p) => p === '.' || p === '..')
}

function checkUrl(text: string, protocol: 'https:' | 'ssh:'): string | null {
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return 'That URL is not valid.'
  }
  // ssh:// hosts are opaque to the URL parser, so they are checked here; none may look like an
  // ssh option ("-oProxyCommand=…").
  if (url.protocol !== protocol || !HOST.test(url.hostname) || url.username.startsWith('-')) {
    return 'That URL is not valid.'
  }
  if (url.password || (protocol === 'https:' && url.username)) {
    return 'Remove the user name or token from the URL: anyone with the link would see it.'
  }
  // The parser resolves "/a/../b" (and "%2e%2e") away, so the text as typed is checked too.
  if (DOT_SEGMENT.test(text.slice(protocol.length + 2))) return 'That URL is not valid.'
  if (!goodPath(url.pathname)) return 'Add the repository path after the host.'
  return null
}

/**
 * The repository as the app should get it, or an error to show. Accepts https:// and ssh://
 * URLs, scp-style `user@host:path`, and `owner/repo` (→ https://github.com/owner/repo.git).
 * Anything else (file://, ext::, a leading `-` that git would read as an option) is refused.
 */
export function normalizeRepo(
  input: string,
): { ok: true; repo: string } | { ok: false; error: string } {
  const text = input.trim()
  if (!text) return { ok: false, error: 'Enter a Git repository URL.' }
  if (text.length > MAX_REPO) {
    return { ok: false, error: `The URL is too long (over ${MAX_REPO} characters).` }
  }
  if (text.startsWith('-')) return { ok: false, error: REPO_HINT }
  if (BAD_CHARS.test(text)) {
    return {
      ok: false,
      error: 'The URL can’t contain spaces, backslashes or invisible characters.',
    }
  }

  const lower = text.toLowerCase()
  if (lower.startsWith('https://') || lower.startsWith('ssh://')) {
    const error = checkUrl(text, lower.startsWith('https://') ? 'https:' : 'ssh:')
    if (error) return { ok: false, error }
    // The app takes the scheme in lower case only.
    const repo = lower.startsWith('https://')
      ? `https://${text.slice(8)}`
      : `ssh://${text.slice(6)}`
    return appTakes(repo) ? { ok: true, repo } : { ok: false, error: APP_HINT }
  }
  if (lower.startsWith('http://')) {
    return { ok: false, error: 'Use https:// instead of http://.' }
  }

  const scp = SCP.exec(text)
  if (scp?.[3] !== undefined && goodPath(scp[3]) && !scp[3].startsWith('-')) {
    return appTakes(text) ? { ok: true, repo: text } : { ok: false, error: APP_HINT }
  }

  const short = SHORTHAND.exec(text)
  const name = short?.[2]?.replace(/\.git$/, '')
  if (short && name && name !== '.' && name !== '..') {
    return { ok: true, repo: `https://github.com/${short[1] ?? ''}/${name}.git` }
  }
  return { ok: false, error: REPO_HINT }
}

/**
 * null when the branch is fine (empty means the repository's default branch). Follows git's
 * ref rules (git check-ref-format) on a conservative character set.
 */
export function branchError(input: string): string | null {
  const b = input.trim()
  if (!b) return null
  if (b.length > MAX_BRANCH) return `The branch name is too long (over ${MAX_BRANCH} characters).`
  if (
    // The app's set (no `+`): a name it refuses would be dropped from the link.
    !/^[A-Za-z0-9._/-]+$/.test(b) ||
    b.startsWith('-') ||
    b.startsWith('/') ||
    b.endsWith('/') ||
    b.endsWith('.') ||
    b.endsWith('.lock') ||
    b.includes('..') ||
    b.includes('//') ||
    b.split('/').some((part) => part.startsWith('.'))
  ) {
    return 'Use a branch name like main or feature/login: letters, digits, and . _ - /.'
  }
  return null
}

export function promptError(input: string): string | null {
  return input.trim().length > MAX_PROMPT
    ? `The question is too long (over ${MAX_PROMPT} characters).`
    : null
}

/** `wraithgrid://clone?repo=…&branch=…&prompt=…`; empty branch and prompt are left out. */
export function buildCloneLink(repo: string, branch = '', prompt = ''): string {
  const params: [string, string][] = [['repo', repo]]
  if (branch) params.push(['branch', branch])
  if (prompt) params.push(['prompt', prompt])
  // encodeURIComponent (%20, not "+") so the value reads back the same with any decoder.
  return `${CLONE_LINK}?${params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`
}

/** Checks the whole form; the link only exists when every field is valid. */
export function validateCloneForm(form: CloneForm): CloneResult {
  const errors: CloneErrors = {}
  const repo = normalizeRepo(form.repo)
  if (!repo.ok) errors.repo = repo.error
  const branch = branchError(form.branch)
  if (branch) errors.branch = branch
  const prompt = promptError(form.prompt)
  if (prompt) errors.prompt = prompt
  if (!repo.ok || branch || prompt) return { ok: false, errors }

  const b = form.branch.trim()
  const p = form.prompt.replace(/\r\n?/g, '\n').trim()
  return { ok: true, repo: repo.repo, branch: b, prompt: p, link: buildCloneLink(repo.repo, b, p) }
}

/**
 * `?repo=…&branch=…&prompt=…` on the page itself prefills the form, so a README can link to it.
 * Values are capped one past the limit, so a huge query still shows the "too long" error.
 */
export function formFromQuery(search: string): CloneForm {
  const q = new URLSearchParams(search)
  const get = (key: string, max: number) => (q.get(key) ?? '').slice(0, max + 1)
  return {
    repo: get('repo', MAX_REPO),
    branch: get('branch', MAX_BRANCH),
    prompt: get('prompt', MAX_PROMPT),
  }
}

/** A link to this page prefilled with the repository (and question), for a README. */
export function gitPageUrl(site: string, repo: string, prompt = ''): string {
  const q = new URLSearchParams({ repo })
  if (prompt) q.set('prompt', prompt)
  return `${pagePath('git', site.replace(/\/?$/, '/'))}?${q.toString()}`
}

/** The README snippet: a badge (served by this site) that opens the prefilled page. */
export function badgeMarkdown(site: string, repo: string, prompt = ''): string {
  const root = site.replace(/\/?$/, '/')
  return `[![Ask about this repo in Wraithgrid](${root}badge.svg)](${gitPageUrl(root, repo, prompt)})`
}
