import { useEffect, useRef, useState } from 'react'
import { CheckIcon, CopyIcon } from './icons'

interface Props {
  code: string
  label: string
  /** A `$` before a one-line shell command; off for files and multi-line examples. */
  prompt?: boolean
  /** Shown in a header bar over the code, with the copy button in it (the docs). */
  title?: string
}

/** A shell command that scrolls inside itself, with a copy button that announces success. */
export function CodeBlock({ code, label, prompt = true, title }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      // Clipboard denied (insecure context or permissions): the text is still selectable.
    }
  }

  const button = (
    <button type="button" className="code-copy" onClick={() => void copy()}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span className="visually-hidden">{copied ? 'Copied' : `Copy: ${label}`}</span>
    </button>
  )
  return (
    <div className={title ? 'code has-title' : 'code'}>
      {title && (
        <div className="code-head">
          <span className="code-title">{title}</span>
          {button}
        </div>
      )}
      <pre tabIndex={0} aria-label={label}>
        <code>
          {prompt ? (
            <span className="code-prompt" aria-hidden="true">
              ${' '}
            </span>
          ) : null}
          {code}
        </code>
      </pre>
      {!title && button}
      <span className="visually-hidden" role="status">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  )
}
