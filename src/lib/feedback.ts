/** The feedback page's rules and requests (`POST /v1/feedback` on the Wraithgrid server). */
import type { OS } from './os'
import { API_ORIGIN } from './stats'

export const MAX_IMAGES = 5
export const MAX_BYTES = 5 * 1024 * 1024
const TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export interface FeedbackFields {
  type: string
  title: string
  details: string
  rating: number
  version: string
  os: string
  email: string
  /** Filled in only by bots; the server then keeps nothing. */
  website: string
}

export const OS_NAMES: Record<OS, string> = {
  windows: 'Windows',
  mac: 'macOS',
  linux: 'Linux',
  mobile: 'Other',
  other: 'Other',
}

export function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Pasted pictures arrive as "image.png": those get a name no other picture here has. */
export function imageName(file: { name: string; type: string }, taken: readonly string[]): string {
  if (file.name && file.name !== 'image.png') return file.name
  const ext = TYPES[file.type] ?? 'png'
  let n = 1
  while (taken.includes(`screenshot-${n}.${ext}`)) n++
  return `screenshot-${n}.${ext}`
}

/** Why a picture can't be added, or null. */
export function imageProblem(
  file: { name: string; type: string; size: number },
  have: number,
): string | null {
  const name = file.name || 'That file'
  if (!(file.type in TYPES)) return `${name} is not a PNG, JPEG, WebP or GIF image.`
  if (have >= MAX_IMAGES) return `${name} was not added: up to ${MAX_IMAGES} images.`
  if (file.size > MAX_BYTES) return `${name} is ${formatSize(file.size)}; the limit is 5 MB.`
  if (file.size === 0) return `${name} is empty.`
  return null
}

/** What the server takes: empty optional fields are left out. */
export function feedbackBody(f: FeedbackFields, images: readonly File[]): FormData {
  const body = new FormData()
  const { rating, version, os, email, website, ...text } = f
  body.append(
    'feedback',
    JSON.stringify({
      source: 'website',
      ...text,
      ...(rating ? { rating } : {}),
      ...(version ? { version } : {}),
      ...(os ? { os } : {}),
      ...(email ? { email } : {}),
      ...(website ? { website } : {}),
    }),
  )
  for (const file of images) body.append('files', file, file.name)
  return body
}

/** Whether the server takes pictures right now; unknown counts as no. */
export async function takesFiles(fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl(`${API_ORIGIN}/v1/config`, { credentials: 'omit' })
    if (!res.ok) return false
    const data = (await res.json()) as { uploads?: { feedbackFiles?: unknown } } | null
    return data?.uploads?.feedbackFiles === true
  } catch {
    return false
  }
}

/** Sends it: null when the server kept it, otherwise what to tell the visitor. */
export async function sendFeedback(
  body: FormData,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  let res: Response
  try {
    res = await fetchImpl(`${API_ORIGIN}/v1/feedback`, {
      method: 'POST',
      body,
      credentials: 'omit',
    })
  } catch {
    return 'Couldn’t reach the server. Check your connection and try again; your text is still here.'
  }
  if (res.ok) return null
  if (res.status === 429) return 'Too many messages from here. Wait a while, then try again.'
  if (res.status === 413 || res.status === 415) {
    const data = (await res.json().catch(() => null)) as { error?: { message?: unknown } } | null
    const message = data?.error?.message
    if (typeof message === 'string' && message) return `${message.replace(/\.$/, '')}.`
  }
  return 'The server couldn’t take that. Nothing was sent, and your text is still here.'
}
