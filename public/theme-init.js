// Runs before first paint (a same-origin file, because the CSP forbids inline scripts).
// Mirrors src/lib/theme.ts: a stored choice wins, else follow the OS, dark when it has no
// preference. Then preloads the first screenshot for that theme, on the landing
// page only (same sizes as components/landing/Hero.tsx).
;(function () {
  var mode = 'system'
  try {
    var stored = localStorage.getItem('beekumi:theme')
    if (stored === 'light' || stored === 'dark' || stored === 'system') mode = stored
  } catch {
    // Storage blocked: fall through to the OS preference.
  }
  var light =
    mode === 'light' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: light)').matches)
  var theme = light ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', theme)

  var script = document.currentScript
  if (!script || !script.src || script.hasAttribute('data-no-preload')) return
  // Docs and changelog pages are made from the same template and have no screenshot at the top.
  if (/\/(docs|changelog)(\/|$)/.test(location.pathname)) return
  var shot = function (size) {
    return new URL('screenshots/chat-' + theme + '-' + size + '.webp', script.src).href
  }
  var link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'image'
  link.type = 'image/webp'
  link.setAttribute('fetchpriority', 'high')
  link.setAttribute('imagesrcset', shot('1440') + ' 1440w, ' + shot('2880') + ' 2880w')
  link.setAttribute(
    'imagesizes',
    '(min-width: 1440px) 1100px, (min-width: 1000px) calc(100vw - 340px), 100vw',
  )
  document.head.appendChild(link)
})()
