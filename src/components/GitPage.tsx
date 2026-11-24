import { useRef, useState, useSyncExternalStore, type SubmitEvent } from 'react'
import {
  MAX_PROMPT,
  MIN_APP_VERSION,
  badgeMarkdown,
  formFromQuery,
  validateCloneForm,
  type CloneForm,
} from '../lib/git-link'
import { docsPath } from '../lib/docs'
import { sectionPath } from '../lib/sections'
import { CodeBlock } from './CodeBlock'
import { ArrowIcon } from './icons'

const BASE = import.meta.env.BASE_URL
const FIELDS = ['repo', 'branch', 'prompt'] as const
type Field = (typeof FIELDS)[number]
type Touched = Partial<Record<Field, boolean>>

const noSubscribe = () => () => undefined
// '' while prerendering and hydrating, so the HTML matches; the real values follow at once.
const readSearch = () => location.search
const readSite = () => new URL(BASE, location.origin).href
const serverEmpty = () => ''

function Form({ initial, site }: { initial: CloneForm; site: string }) {
  const [form, setForm] = useState(initial)
  // A field's error shows once it was left, or prefilled from the URL, or on submit.
  const [touched, setTouched] = useState<Touched>(() => ({
    repo: initial.repo !== '',
    branch: initial.branch !== '',
    prompt: initial.prompt !== '',
  }))
  const openRef = useRef<HTMLAnchorElement>(null)
  const result = validateCloneForm(form)
  const errors = result.ok ? {} : result.errors
  const shown = (f: Field) => (touched[f] ? errors[f] : undefined)

  const field = (f: Field) => ({
    id: `git-${f}`,
    name: f,
    value: form[f],
    'aria-invalid': shown(f) ? true : undefined,
    onChange: (e: { currentTarget: { value: string } }) => {
      const value = e.currentTarget.value
      setForm((old) => ({ ...old, [f]: value }))
    },
    onBlur: () => {
      if (form[f] !== '') setTouched((old) => ({ ...old, [f]: true }))
    },
  })

  function submit(e: SubmitEvent<HTMLFormElement>) {
    // Never a real submission: the CSP allows no form action, and the link is built here.
    e.preventDefault()
    setTouched({ repo: true, branch: true, prompt: true })
    if (result.ok) {
      openRef.current?.focus()
      return
    }
    const first = FIELDS.find((f) => errors[f])
    if (first) document.getElementById(`git-${first}`)?.focus()
  }

  return (
    <div className="git-layout">
      <form className="git-form card" noValidate onSubmit={submit} aria-label="Repository">
        <div className="field">
          <label htmlFor="git-repo">
            Git repository URL <span className="field-req">required</span>
          </label>
          <input
            {...field('repo')}
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            required
            placeholder="https://github.com/owner/repo.git"
            aria-describedby="git-repo-hint git-repo-error"
          />
          <p id="git-repo-hint" className="field-hint">
            <code>https://</code>, <code>ssh://</code> or <code>git@host:owner/repo.git</code>.{' '}
            <code>owner/repo</code> means GitHub.
          </p>
          <p id="git-repo-error" className="field-error" aria-live="polite">
            {shown('repo')}
          </p>
        </div>

        <div className="field">
          <label htmlFor="git-branch">
            Branch <span className="field-opt">optional</span>
          </label>
          <input
            {...field('branch')}
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="main"
            aria-describedby="git-branch-hint git-branch-error"
          />
          <p id="git-branch-hint" className="field-hint">
            Leave it empty for the repository’s default branch.
          </p>
          <p id="git-branch-error" className="field-error" aria-live="polite">
            {shown('branch')}
          </p>
        </div>

        <div className="field">
          <label htmlFor="git-prompt">
            Question <span className="field-opt">optional</span>
          </label>
          <textarea
            {...field('prompt')}
            rows={4}
            placeholder="Explain how authentication works in this repo"
            aria-describedby="git-prompt-hint git-prompt-error"
          />
          <p id="git-prompt-hint" className="field-hint">
            Waits in the first chat’s message box.{' '}
            {form.prompt.trim().length.toLocaleString('en-US')} /{' '}
            {MAX_PROMPT.toLocaleString('en-US')} characters.
          </p>
          <p id="git-prompt-error" className="field-error" aria-live="polite">
            {shown('prompt')}
          </p>
        </div>

        <button type="submit" className="btn btn-secondary">
          Get the link
        </button>
      </form>

      <section className="git-result card" aria-labelledby="git-result-title">
        <h2 id="git-result-title">Your link</h2>
        {result.ok ? (
          <>
            <a ref={openRef} className="btn btn-primary btn-lg git-open" href={result.link}>
              Open in Wraithgrid
              <ArrowIcon />
            </a>
            <CodeBlock code={result.link} label="Wraithgrid link" prompt={false} />
            {result.repo !== form.repo.trim() && (
              <p className="field-hint">
                Clones <code>{result.repo}</code>
              </p>
            )}
          </>
        ) : (
          <p className="git-empty">Enter a repository URL to get a link that opens it.</p>
        )}
        <ul className="git-notes">
          <li>
            Needs Wraithgrid <strong>v{MIN_APP_VERSION}</strong> or later.
          </li>
          <li>The app asks before it clones anything.</li>
          <li>
            Your question is only put in the message box: nothing is sent until you press Enter.
          </li>
        </ul>
        <p className="git-download">
          Don’t have Wraithgrid? <a href={sectionPath('install', BASE)}>Download it</a>, free for
          Windows, macOS and Linux.
        </p>

        <h3>For your README</h3>
        <p className="field-hint">
          A badge that opens this page with your repository filled in. More in the{' '}
          <a href={`${docsPath('git', BASE)}#badge`}>docs</a>.
        </p>
        {result.ok && site ? (
          <CodeBlock
            code={badgeMarkdown(site, result.repo, result.prompt)}
            label="README badge, as Markdown"
            prompt={false}
          />
        ) : (
          <p className="git-empty">Enter a repository URL to get the Markdown.</p>
        )}
      </section>
    </div>
  )
}

/** "/git": a Git URL, branch and question in; a wraithgrid://clone link out. */
export function GitPage({ title, description }: { title: string; description: string }) {
  const search = useSyncExternalStore(noSubscribe, readSearch, serverEmpty)
  const site = useSyncExternalStore(noSubscribe, readSite, serverEmpty)
  return (
    <div className="container page">
      <header className="page-head">
        <p className="eyebrow">Git repositories</p>
        <h1>{title}</h1>
        <p className="page-lede">{description}</p>
      </header>
      {/* Keyed so ?repo=…&branch=…&prompt=… fills the form once the URL is known. */}
      <Form key={search} initial={formFromQuery(search)} site={site} />
    </div>
  )
}
