import { useEffect, useRef, useState } from 'react'
import { DEMO_PANES } from '../content'
import {
  answerWords,
  codeRuns,
  finalFrame,
  paneFrame,
  type DemoPane,
  type PaneFrame,
} from '../lib/demo'
import { ProviderMark } from './ProviderMark'

/** Panes start a little apart, so they don't all move in step. */
const OFFSETS = [0, 3100, 6900, 9800]
const TICK_MS = 50

const STATE_LABEL = { working: 'Working', done: 'Done', needs: 'Needs you' } as const

function Answer({ text, words }: { text: string; words: number }) {
  const shown = answerWords(text).slice(0, words)
  return (
    <p className="lp-answer">
      {shown.map((w, i) => (
        <span key={i}>
          {i > 0 && ' '}
          {codeRuns(w).map((r, j) => (r.code ? <code key={j}>{r.text}</code> : r.text))}
        </span>
      ))}
    </p>
  )
}

function Pane({ pane, frame }: { pane: DemoPane; frame: PaneFrame }) {
  return (
    <section className="lp">
      <header className="lp-head">
        <ProviderMark id={pane.logo} size={15} />
        <span className="lp-title">{pane.title}</span>
        <span className="lp-meta">
          {pane.account} · {pane.branch}
        </span>
        <span className={`lp-state is-${frame.state}`}>
          <span className="lp-dot" />
          {STATE_LABEL[frame.state]}
        </span>
      </header>
      <div className="lp-body">
        <p className="lp-prompt">{pane.prompt}</p>
        {frame.steps > 0 && (
          <ol className="lp-steps">
            {pane.steps.slice(0, frame.steps).map(([verb, what], i) => (
              <li
                key={i}
                className={frame.working && i === frame.steps - 1 ? 'is-running' : undefined}
              >
                <b>{verb}</b> {what}
              </li>
            ))}
          </ol>
        )}
        {frame.working && (
          <p className="lp-working">
            <ProviderMark id={pane.logo} size={14} />
            <span className="sweep">Working</span>
            {frame.seconds >= 2 && <span className="lp-time">{frame.seconds}s</span>}
          </p>
        )}
        {frame.words > 0 && <Answer text={pane.answer} words={frame.words} />}
      </div>
      <div className="lp-box">Message {pane.account}…</div>
    </section>
  )
}

/**
 * The product, running: four chat panes streaming scripted work, with the app's own Working
 * indicator. Prerendered finished; animates only while on screen, the tab is visible, motion is
 * allowed and the visitor hasn't paused it.
 */
export function LiveGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [motionOk, setMotionOk] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setMotionOk(!mq.matches)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(!!e?.isIntersecting && document.visibilityState === 'visible')
    })
    io.observe(el)
    const onVis = () => {
      setVisible(document.visibilityState === 'visible' && el.getBoundingClientRect().bottom > 0)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const running = motionOk && visible && !paused
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setT((v) => (v ?? 0) + TICK_MS)
    }, TICK_MS)
    return () => {
      window.clearInterval(id)
    }
  }, [running])

  return (
    <div className="live" ref={ref}>
      <div
        className="live-grid"
        role="img"
        aria-label="Demo: four Wraithgrid chat panes working at once. Claude Code on the work account adds rate limiting to a login route; Codex on a personal account fixes a theme flash; Claude Code on a client account plans a Terraform node-pool move and waits for approval; Antigravity fixes a flaky test."
      >
        {DEMO_PANES.map((p, i) => (
          <Pane
            key={p.title}
            pane={p}
            frame={t === null || !motionOk ? finalFrame(p) : paneFrame(p, t, OFFSETS[i] ?? 0)}
          />
        ))}
      </div>
      {motionOk && (
        <button
          type="button"
          className="live-pause"
          aria-pressed={paused}
          onClick={() => {
            setPaused((v) => !v)
          }}
        >
          {paused ? 'Play demo' : 'Pause demo'}
        </button>
      )}
    </div>
  )
}
