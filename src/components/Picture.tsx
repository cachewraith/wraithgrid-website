import { SHOT_HEIGHT, SHOT_WIDTH, type Closeup, type Screen } from '../content'

const DIR = `${import.meta.env.BASE_URL}screenshots/`
const THEMES = ['dark', 'light'] as const

/**
 * A screenshot in both site themes. Both are in the HTML and CSS shows one; the hidden one is
 * lazy, so it never loads. The size is fixed, so nothing shifts when it arrives.
 */
export function ScreenPicture({ screen, sizes }: { screen: Screen; sizes: string }) {
  return THEMES.map((theme) => {
    const file = `${DIR}${screen.name}-${theme}`
    return (
      <img
        key={theme}
        className={`only-${theme}`}
        src={`${file}-1440.webp`}
        srcSet={`${file}-1440.webp 1440w, ${file}-2880.webp ${SHOT_WIDTH}w`}
        sizes={sizes}
        alt={screen.alt}
        width={SHOT_WIDTH}
        height={SHOT_HEIGHT}
        loading="lazy"
        decoding="async"
      />
    )
  })
}

/** A part of a screenshot at its real size: the files hold twice the pixels. */
export function CloseupPicture({ closeup }: { closeup: Closeup }) {
  return THEMES.map((theme) => (
    <img
      key={theme}
      className={`only-${theme}`}
      src={`${DIR}${closeup.name}-${theme}.webp`}
      alt={closeup.alt}
      width={closeup.width / 2}
      height={closeup.height / 2}
      loading="lazy"
      decoding="async"
    />
  ))
}
