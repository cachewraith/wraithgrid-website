const BASE = import.meta.env.BASE_URL

/** The mark and the name, linking home. The mark has one file per site theme. */
export function Brand() {
  return (
    <a className="brand" href={BASE}>
      <img
        className="only-dark"
        src={`${BASE}logos/beekumi-dark.svg`}
        alt=""
        width="26"
        height="26"
      />
      <img
        className="only-light"
        src={`${BASE}logos/beekumi-light.svg`}
        alt=""
        width="26"
        height="26"
      />
      <span>Beekumi</span>
    </a>
  )
}
