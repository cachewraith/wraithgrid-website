/**
 * The app's thirteen built-in themes, for the theme cards on the page and in the docs. Copied
 * from the app (app-rs/crates/themes/src/theme.rs; Graphite, Iris and Sand are wg-* there): only the
 * colors a card draws.
 */
export interface AppTheme {
  id: string
  name: string
  mode: 'dark' | 'light'
  tagline: string
  colors: {
    frame: string
    sidebar: string
    bg: string
    raised: string
    text: string
    faint: string
    accent: string
  }
}

export const APP_THEMES: readonly AppTheme[] = [
  {
    id: 'carbon',
    name: 'Carbon',
    mode: 'dark',
    tagline: 'Black, blue accent.',
    colors: {
      frame: '#000000',
      sidebar: '#000000',
      bg: '#000000',
      raised: '#1e1e1e',
      text: '#f5f5f5',
      faint: '#969696',
      accent: '#3b6ff0',
    },
  },
  {
    id: 'carbon-light',
    name: 'Carbon Light',
    mode: 'light',
    tagline: 'White, blue accent.',
    colors: {
      frame: '#fafafa',
      sidebar: '#fafafa',
      bg: '#fcfcfc',
      raised: '#f4f4f5',
      text: '#18181b',
      faint: '#63636b',
      accent: '#1f4fd6',
    },
  },
  {
    id: 'graphite-dark',
    name: 'Graphite',
    mode: 'dark',
    tagline: 'Neutral graphite, blue accent.',
    colors: {
      frame: '#151516',
      sidebar: '#151516',
      bg: '#1f2021',
      raised: '#323334',
      text: '#f2f3f5',
      faint: '#9c9d9f',
      accent: '#3874cc',
    },
  },
  {
    id: 'graphite-light',
    name: 'Graphite Light',
    mode: 'light',
    tagline: 'Soft grey sidebar, blue accent.',
    colors: {
      frame: '#eaeaec',
      sidebar: '#eaeaec',
      bg: '#fdfdfd',
      raised: '#f0f0f0',
      text: '#1d1e1f',
      faint: '#626365',
      accent: '#3370c7',
    },
  },
  {
    id: 'iris-dark',
    name: 'Iris',
    mode: 'dark',
    tagline: 'Cool grey, violet accent.',
    colors: {
      frame: '#151419',
      sidebar: '#151419',
      bg: '#201f24',
      raised: '#333237',
      text: '#f3f3f5',
      faint: '#9c9ca5',
      accent: '#7757e1',
    },
  },
  {
    id: 'iris-light',
    name: 'Iris Light',
    mode: 'light',
    tagline: 'Lavender-grey, violet accent.',
    colors: {
      frame: '#eae9f1',
      sidebar: '#eae9f1',
      bg: '#fdfdff',
      raised: '#f0f0f2',
      text: '#1e1d24',
      faint: '#63626c',
      accent: '#7352dc',
    },
  },
  {
    id: 'sand-dark',
    name: 'Sand',
    mode: 'dark',
    tagline: 'Warm brown-black, rust accent.',
    colors: {
      frame: '#191410',
      sidebar: '#191410',
      bg: '#241f1a',
      raised: '#37322d',
      text: '#f5f3f1',
      faint: '#a59b92',
      accent: '#b8542a',
    },
  },
  {
    id: 'sand-light',
    name: 'Sand Light',
    mode: 'light',
    tagline: 'Warm off-white, rust accent.',
    colors: {
      frame: '#f0e9e3',
      sidebar: '#f0e9e3',
      bg: '#fefdfb',
      raised: '#f1f0ed',
      text: '#231d17',
      faint: '#6b6158',
      accent: '#b35025',
    },
  },
  {
    id: 'wraith',
    name: 'Wraith',
    mode: 'dark',
    tagline: 'Neutral grey, violet accent.',
    colors: {
      frame: '#121212',
      sidebar: '#171717',
      bg: '#1c1c1c',
      raised: '#2a2a2a',
      text: '#ececec',
      faint: '#8f8f8f',
      accent: '#7c5cff',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    mode: 'dark',
    tagline: 'Deep navy, cyan accent.',
    colors: {
      frame: '#080b12',
      sidebar: '#0b0f19',
      bg: '#0f1420',
      raised: '#1b2333',
      text: '#e2e8f5',
      faint: '#7c879c',
      accent: '#22d3ee',
    },
  },
  {
    id: 'clay',
    name: 'Clay',
    mode: 'dark',
    tagline: 'Warm brown-grey, terracotta accent.',
    colors: {
      frame: '#12100e',
      sidebar: '#191613',
      bg: '#1f1b18',
      raised: '#2e2823',
      text: '#f0e9e1',
      faint: '#968a7d',
      accent: '#d97757',
    },
  },
  {
    id: 'daylight',
    name: 'Daylight',
    mode: 'light',
    tagline: 'Clean white, violet accent.',
    colors: {
      frame: '#e8e8e7',
      sidebar: '#f9f9f8',
      bg: '#ffffff',
      raised: '#efefed',
      text: '#1f1f1f',
      faint: '#6b6b6b',
      accent: '#7c5cff',
    },
  },
  {
    id: 'paper',
    name: 'Paper',
    mode: 'light',
    tagline: 'Warm off-white, ink-blue accent.',
    colors: {
      frame: '#e8e1d2',
      sidebar: '#f3eee3',
      bg: '#fbf8f1',
      raised: '#ece5d6',
      text: '#2b2620',
      faint: '#7a7063',
      accent: '#2f5fb3',
    },
  },
]

/** A theme file people can start from (the format in the app's docs/THEMES.md). */
export const THEME_EXAMPLE = `{
  "name": "Ocean",
  "mode": "dark",
  "author": "you",
  "colors": {
    "bg": "#0f1a24",
    "text": "#e6f1ff",
    "accent": "#38bdf8"
  },
  "terminal": {
    "red": "#ff6b81"
  },
  "style": {
    "radius": "large",
    "depth": "deep",
    "density": "spacious"
  }
}`
