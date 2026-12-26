/** The tools whose marks the app bundles; files in public/logos (see its README). */
export type ProviderId =
  'claude' | 'codex' | 'gemini' | 'qwen' | 'copilot' | 'cursor' | 'opencode' | 'agy'

const BASE = import.meta.env.BASE_URL

/** Marks in one color have a file per site theme; CSS shows the matching one. */
const PER_THEME: readonly ProviderId[] = ['codex', 'qwen', 'cursor', 'opencode']

export function ProviderMark({ id, size = 20 }: { id: ProviderId; size?: number }) {
  // Copilot's own mark may not be bundled: a letter, as in the app.
  if (id === 'copilot')
    return (
      <span className="provider-letter" aria-hidden="true">
        C
      </span>
    )
  const img = (file: string, className = '') => (
    <img
      className={`provider-mark ${className}`.trim()}
      src={`${BASE}logos/${file}.svg`}
      alt=""
      width={size}
      height={size}
    />
  )
  if (!PER_THEME.includes(id)) return img(id)
  return (
    <>
      {img(`${id}-dark`, 'only-dark')}
      {img(`${id}-light`, 'only-light')}
    </>
  )
}
