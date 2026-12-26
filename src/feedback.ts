// The feedback page (feedback.html): plain DOM, no React, so it stays small.
import './styles/tokens.css'
import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './styles/base.css'
import './styles/feedback.css'
import {
  feedbackBody,
  formatSize,
  imageName,
  imageProblem,
  OS_NAMES,
  sendFeedback,
  takesFiles,
  type FeedbackFields,
} from './lib/feedback'
import { detectOS } from './lib/os'

function need<T extends Element>(selector: string, kind: new () => T): T {
  const el = document.querySelector(selector)
  if (!(el instanceof kind)) throw new Error(`feedback.html has no ${selector}`)
  return el
}

const form = need('#form', HTMLFormElement)
const drop = need('#drop', HTMLElement)
const fileInput = need('#file', HTMLInputElement)
const thumbs = need('#thumbs', HTMLElement)
const status = need('#status', HTMLElement)
const submit = need('#submit', HTMLButtonElement)
const done = need('#done', HTMLElement)
const preview = need('#preview', HTMLDialogElement)
const previewImg = need('#preview img', HTMLImageElement)
const os = need('#os', HTMLSelectElement)
const stars = [...document.querySelectorAll<HTMLButtonElement>('#stars button')]

let images: { file: File; url: string }[] = []
let rating = 0
let uploads = false

// Guess the OS so most people never touch the select. The default, so a reset keeps it.
for (const option of os.options) option.defaultSelected = option.value === OS_NAMES[detectOS()]

void takesFiles().then((on) => {
  uploads = on
  for (const el of document.querySelectorAll<HTMLElement>('[data-shots]')) el.hidden = !on
})

function setStatus(text: string, kind: '' | 'error' = ''): void {
  status.textContent = text
  status.className = `status ${kind}`.trim()
}

function render(): void {
  thumbs.replaceChildren(
    ...images.map((img, i) => {
      const li = document.createElement('li')
      li.className = 'thumb'
      const el = document.createElement('img')
      el.src = img.url
      el.alt = img.file.name
      el.addEventListener('click', () => {
        previewImg.src = img.url
        previewImg.alt = img.file.name
        preview.showModal()
      })
      const size = document.createElement('span')
      size.className = 'size'
      size.textContent = formatSize(img.file.size)
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'remove'
      remove.textContent = '×'
      remove.setAttribute('aria-label', `Remove ${img.file.name}`)
      remove.addEventListener('click', () => {
        URL.revokeObjectURL(img.url)
        images.splice(i, 1)
        render()
      })
      li.append(el, size, remove)
      return li
    }),
  )
}

function addFiles(files: Iterable<File>): void {
  if (!uploads) return
  const problems: string[] = []
  for (const file of files) {
    const problem = imageProblem(file, images.length)
    if (problem) {
      problems.push(problem)
      continue
    }
    const name = imageName(
      file,
      images.map((i) => i.file.name),
    )
    const named = name === file.name ? file : new File([file], name, { type: file.type })
    images.push({ file: named, url: URL.createObjectURL(named) })
  }
  render()
  setStatus(problems.join(' '), problems.length ? 'error' : '')
}

// Paste a picture anywhere on the page. Excel and Word put text and a picture on the clipboard
// together: in a text field that paste stays text.
document.addEventListener('paste', (e) => {
  const data = e.clipboardData
  const files = [...(data?.files ?? [])].filter((f) => f.type.startsWith('image/'))
  if (!uploads || form.hidden || !data || !files.length) return
  const inField = (e.target as Element | null)?.closest('input, textarea') != null
  if (inField && data.types.includes('text/plain')) return
  e.preventDefault()
  addFiles(files)
})

drop.addEventListener('click', () => {
  fileInput.click()
})
drop.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  fileInput.click()
})
fileInput.addEventListener('change', () => {
  addFiles(fileInput.files ?? [])
  fileInput.value = ''
})
drop.addEventListener('dragover', () => {
  drop.classList.add('over')
})
drop.addEventListener('dragleave', (e) => {
  if (!drop.contains(e.relatedTarget as Node | null)) drop.classList.remove('over')
})
drop.addEventListener('drop', (e) => {
  drop.classList.remove('over')
  addFiles(e.dataTransfer?.files ?? [])
})
// A file dropped outside the zone must not navigate away from the form.
for (const type of ['dragover', 'drop'])
  window.addEventListener(type, (e) => {
    e.preventDefault()
  })

preview.addEventListener('click', () => {
  preview.close()
})

function setRating(n: number): void {
  rating = n
  stars.forEach((star, i) => {
    star.classList.toggle('on', i < n)
    star.setAttribute('aria-checked', String(i + 1 === n))
  })
}
stars.forEach((star, i) => {
  star.addEventListener('click', () => {
    setRating(rating === i + 1 ? 0 : i + 1)
  })
})

function fields(): FeedbackFields {
  const data = new FormData(form)
  const text = (name: string): string => {
    const v = data.get(name)
    return typeof v === 'string' ? v.trim() : ''
  }
  return {
    type: text('type'),
    title: text('title'),
    details: text('details'),
    rating,
    version: text('version'),
    os: text('os'),
    email: text('email'),
    website: text('website'),
  }
}

function problemWith(f: FeedbackFields): [field: string, message: string] | null {
  if (!f.title) return ['title', 'Add a short summary.']
  if (!f.details) return ['details', 'Add some details so we can follow up.']
  if (f.email && !need('#email', HTMLInputElement).checkValidity())
    return ['email', 'That email address doesn’t look right.']
  return null
}

// A message about what was typed goes once it is changed.
form.addEventListener('input', () => {
  setStatus('')
})
form.addEventListener('submit', (e) => {
  e.preventDefault()
  if (submit.disabled) return
  const f = fields()
  const problem = problemWith(f)
  if (problem) {
    setStatus(problem[1], 'error')
    need(`#${problem[0]}`, HTMLElement).focus()
    return
  }
  submit.disabled = true
  setStatus('Sending…')
  const body = feedbackBody(
    f,
    images.map((i) => i.file),
  )
  void sendFeedback(body).then((error) => {
    submit.disabled = false
    if (error) {
      setStatus(error, 'error')
      return
    }
    setStatus('')
    form.hidden = true
    done.hidden = false
  })
})

need('#again', HTMLElement).addEventListener('click', () => {
  form.reset()
  for (const img of images) URL.revokeObjectURL(img.url)
  images = []
  render()
  setRating(0)
  done.hidden = true
  form.hidden = false
  need('#title', HTMLElement).focus()
})
