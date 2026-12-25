/** The CLIs whose marks the app bundles; files in public/logos (see its README). */
export type ProviderId = 'claude' | 'codex' | 'agy'

const BASE = import.meta.env.BASE_URL

/** Monochrome marks have one file per site theme; CSS shows the matching one. */
const MONO: readonly ProviderId[] = ['codex']

export function ProviderMark({ id, size = 20 }: { id: ProviderId; size?: number }) {
  if (MONO.includes(id))
    return (
      <>
        <img
          className="provider-mark only-dark"
          src={`${BASE}logos/${id}-dark.svg`}
          alt=""
          width={size}
          height={size}
        />
        <img
          className="provider-mark only-light"
          src={`${BASE}logos/${id}-light.svg`}
          alt=""
          width={size}
          height={size}
        />
      </>
    )
  return (
    <img
      className="provider-mark"
      src={`${BASE}logos/${id}.svg`}
      alt=""
      width={size}
      height={size}
    />
  )
}
