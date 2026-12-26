// Writes public/screenshots/*.webp from the app's own screenshots: PNGs of a 1440×900 window
// at twice the pixels (2880×1800), one per screen and theme (chat-dark.png, chat-light.png, …).
// The app draws that way with GPUI_X11_SCALE_FACTOR=2 on a 2880×1800 screen. Made-up data only.
// Needs ImageMagick (`magick`) on PATH.
//
//   bun run assets /path/to/pngs
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const from = process.argv[2]
if (!from || !existsSync(from)) throw new Error('Usage: bun run assets <folder with the PNGs>')
const out = join(root, 'public/screenshots')
mkdirSync(out, { recursive: true })

const WEBP = ['-quality', '88', '-define', 'webp:method=6', '-define', 'webp:use-sharp-yuv=1']
/** Whole windows: src/content.ts SCREENS. */
const SCREENS = ['chat', 'grid', 'changes', 'usage', 'accounts', 'new-pane']
/** Close-ups cut from them: name, screen, ImageMagick geometry. Sizes are in src/content.ts too. */
const CLOSEUPS = [
  ['approval', 'chat', '1090x440+1745+1300'],
  ['diff', 'changes', '848x668+2002+166'],
  ['limits', 'usage', '1720x716+654+282'],
]

for (const theme of ['dark', 'light']) {
  for (const name of SCREENS) {
    const png = join(from, `${name}-${theme}.png`)
    const to = (w) => join(out, `${name}-${theme}-${w}.webp`)
    execFileSync('magick', [png, ...WEBP, to(2880)])
    execFileSync('magick', [png, '-resize', '1440x', ...WEBP, to(1440)])
  }
  for (const [name, screen, geometry] of CLOSEUPS) {
    const png = join(from, `${screen}-${theme}.png`)
    const to = join(out, `${name}-${theme}.webp`)
    execFileSync('magick', [png, '-crop', geometry, '+repage', ...WEBP, to])
  }
}
console.log(`Wrote ${out}`)
