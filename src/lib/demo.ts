/**
 * The hero's live grid: four scripted agent panes. Each pane's look at any moment is a pure
 * function of the time into its loop, so the prerendered HTML, the animation and the tests all
 * agree, and pausing is just not advancing the clock.
 */
import type { ProviderId } from '../components/ProviderMark'

export interface DemoPane {
  logo: ProviderId
  title: string
  account: string
  branch: string
  prompt: string
  /** [verb, what], as the app's timeline steps read: "Read src/routes/auth.ts". */
  steps: readonly (readonly [string, string])[]
  /** The answer; `backticks` mark code. */
  answer: string
  /** Ends on "needs you" (waiting for an approval) instead of "done". */
  needsYou?: boolean
}

export type PaneState = 'working' | 'done' | 'needs'

export interface PaneFrame {
  /** Steps shown so far; the last one is running while the pane works. */
  steps: number
  working: boolean
  /** Whole seconds the turn has run, for the Working timer. */
  seconds: number
  /** Words of the answer shown so far. */
  words: number
  state: PaneState
}

/** When the prompt is in and the first step starts. */
export const FIRST_STEP_MS = 700
export const STEP_MS = 1600
export const WORD_MS = 45
/** How long a finished pane stays before its loop starts again. */
export const HOLD_MS = 5200

export function answerWords(answer: string): string[] {
  return answer.split(/\s+/).filter(Boolean)
}

/** Length of one loop of a pane, in ms. */
export function loopMs(pane: DemoPane): number {
  return (
    FIRST_STEP_MS +
    pane.steps.length * STEP_MS +
    answerWords(pane.answer).length * WORD_MS +
    HOLD_MS
  )
}

/** The pane at `t` ms since the page's demo clock started; `offset` staggers the panes. */
export function paneFrame(pane: DemoPane, t: number, offset = 0): PaneFrame {
  const total = loopMs(pane)
  const local = (((t - offset) % total) + total) % total
  const stepsEnd = FIRST_STEP_MS + pane.steps.length * STEP_MS
  const wordCount = answerWords(pane.answer).length
  if (local < stepsEnd) {
    const steps = local < FIRST_STEP_MS ? 0 : Math.floor((local - FIRST_STEP_MS) / STEP_MS) + 1
    return { steps, working: true, seconds: Math.floor(local / 1000), words: 0, state: 'working' }
  }
  const words = Math.min(wordCount, Math.floor((local - stepsEnd) / WORD_MS) + 1)
  const finished = words >= wordCount
  return {
    steps: pane.steps.length,
    working: false,
    seconds: Math.floor(stepsEnd / 1000),
    words,
    state: finished ? (pane.needsYou ? 'needs' : 'done') : 'working',
  }
}

/** The finished frame: what the prerendered page and reduced motion show. */
export function finalFrame(pane: DemoPane): PaneFrame {
  const stepsEnd = FIRST_STEP_MS + pane.steps.length * STEP_MS
  return {
    steps: pane.steps.length,
    working: false,
    seconds: Math.floor(stepsEnd / 1000),
    words: answerWords(pane.answer).length,
    state: pane.needsYou ? 'needs' : 'done',
  }
}

/** Splits text on `backticks` into plain and code runs. */
export function codeRuns(text: string): { code: boolean; text: string }[] {
  return text
    .split('`')
    .map((part, i) => ({ code: i % 2 === 1, text: part }))
    .filter((r) => r.text !== '')
}
