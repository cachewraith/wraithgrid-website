import { describe, expect, it } from 'vitest'
import { DEMO_PANES } from '../content'
import {
  FIRST_STEP_MS,
  HOLD_MS,
  STEP_MS,
  WORD_MS,
  answerWords,
  codeRuns,
  finalFrame,
  loopMs,
  paneFrame,
  type DemoPane,
} from './demo'

const pane: DemoPane = {
  logo: 'claude',
  title: 't',
  account: 'work',
  branch: 'main',
  prompt: 'p',
  steps: [
    ['Read', 'a'],
    ['Ran', 'b'],
  ],
  answer: 'Done. `x` works.',
}

describe('paneFrame', () => {
  it('starts with the prompt only, working', () => {
    expect(paneFrame(pane, 0)).toMatchObject({
      steps: 0,
      working: true,
      words: 0,
      state: 'working',
    })
  })

  it('adds one running step per STEP_MS', () => {
    expect(paneFrame(pane, FIRST_STEP_MS).steps).toBe(1)
    expect(paneFrame(pane, FIRST_STEP_MS + STEP_MS).steps).toBe(2)
    expect(paneFrame(pane, FIRST_STEP_MS + STEP_MS).seconds).toBe(2)
  })

  it('types the answer a word at a time, then is done', () => {
    const end = FIRST_STEP_MS + 2 * STEP_MS
    expect(paneFrame(pane, end)).toMatchObject({ steps: 2, working: false, words: 1 })
    expect(paneFrame(pane, end + 2 * WORD_MS).state).toBe('done')
    expect(paneFrame(pane, end + 2 * WORD_MS).words).toBe(3)
  })

  it('loops, and a needs-you pane ends waiting', () => {
    expect(loopMs(pane)).toBe(FIRST_STEP_MS + 2 * STEP_MS + 3 * WORD_MS + HOLD_MS)
    expect(paneFrame(pane, loopMs(pane))).toEqual(paneFrame(pane, 0))
    expect(finalFrame({ ...pane, needsYou: true }).state).toBe('needs')
  })

  it('staggers by offset, before the clock starts too', () => {
    expect(paneFrame(pane, 500, 500)).toEqual(paneFrame(pane, 0))
    expect(paneFrame(pane, 0, 500).steps).toBe(pane.steps.length)
  })
})

describe('codeRuns', () => {
  it('splits on backticks', () => {
    expect(codeRuns('a `b` c')).toEqual([
      { code: false, text: 'a ' },
      { code: true, text: 'b' },
      { code: false, text: ' c' },
    ])
  })
})

describe('DEMO_PANES', () => {
  it('has four panes whose answers have balanced backticks', () => {
    expect(DEMO_PANES).toHaveLength(4)
    for (const p of DEMO_PANES) {
      expect(p.answer.split('`').length % 2, p.title).toBe(1)
      // A word must not span a code run's edge with a space inside the code.
      for (const r of codeRuns(p.answer).filter((x) => x.code))
        expect(r.text.includes(' '), r.text).toBe(false)
      expect(answerWords(p.answer).length).toBeGreaterThan(5)
    }
  })
})
