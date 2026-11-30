import { describe, expect, it, vi } from 'vitest'
import {
  feedbackBody,
  imageName,
  imageProblem,
  MAX_BYTES,
  sendFeedback,
  takesFiles,
} from './feedback'

const png = (name: string, size = 10) => ({ name, type: 'image/png', size })
const reply = (status: number, body: unknown = {}) =>
  vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status }))
const FIELDS = {
  type: 'bug',
  title: 'T',
  details: 'D',
  rating: 0,
  version: '',
  os: 'Linux',
  email: '',
  website: '',
}

describe('pictures', () => {
  it('names pasted ones, never twice', () => {
    expect(imageName(png('image.png'), [])).toBe('screenshot-1.png')
    expect(imageName(png('image.png'), ['screenshot-2.png'])).toBe('screenshot-1.png')
    expect(imageName(png(''), ['screenshot-1.png'])).toBe('screenshot-2.png')
    expect(imageName(png('mine.png'), [])).toBe('mine.png')
  })
  it('says why one is refused', () => {
    expect(imageProblem(png('a.png', MAX_BYTES), 4)).toBeNull()
    expect(imageProblem(png('a.png', MAX_BYTES + 1), 0)).toContain('5 MB')
    expect(imageProblem(png('a.png', 0), 0)).toContain('empty')
    expect(imageProblem(png('a.png'), 5)).toContain('up to 5')
    for (const type of ['image/svg+xml', 'image/heic', 'image/tiff', 'text/plain', ''])
      expect(imageProblem({ name: 'a', type, size: 1 }, 0)).toContain('not a PNG')
  })
})

describe('sending', () => {
  it('leaves empty fields out', () => {
    const file = new File(['x'], 'a.png', { type: 'image/png' })
    const body = feedbackBody(FIELDS, [file])
    expect(JSON.parse(body.get('feedback') as string)).toEqual({
      source: 'website',
      type: 'bug',
      title: 'T',
      details: 'D',
      os: 'Linux',
    })
    expect(body.getAll('files')).toHaveLength(1)
    const full = feedbackBody({ ...FIELDS, rating: 4, email: 'a@b.co', website: 'spam' }, [])
    expect(JSON.parse(full.get('feedback') as string)).toMatchObject({ rating: 4, website: 'spam' })
  })
  it('is only done when the server kept it', async () => {
    expect(await sendFeedback(new FormData(), reply(201, { id: 'fbk_1' }))).toBeNull()
    expect(await sendFeedback(new FormData(), reply(503))).toContain('Nothing was sent')
    expect(await sendFeedback(new FormData(), reply(429))).toContain('Too many')
    const bad = { error: { code: 'bad_file', message: 'a.png is not an image' } }
    expect(await sendFeedback(new FormData(), reply(415, bad))).toBe('a.png is not an image.')
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline'))
    expect(await sendFeedback(new FormData(), offline)).toContain('connection')
  })
  it('takes pictures only when the server says so', async () => {
    expect(await takesFiles(reply(200, { uploads: { feedbackFiles: true } }))).toBe(true)
    expect(await takesFiles(reply(200, {}))).toBe(false)
    expect(await takesFiles(reply(500))).toBe(false)
  })
})
