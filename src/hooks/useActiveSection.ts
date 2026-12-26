import { useEffect, useState } from 'react'

/** The id of the section being read: the last whose top passed 30% of the screen. */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  useEffect(() => {
    const els = ids.flatMap((id) => {
      const el = document.getElementById(id)
      return el ? [el] : []
    })
    if (els.length === 0) return
    const io = new IntersectionObserver(
      () => {
        // Called when a section crosses the line at 30% of the screen: the last one above it.
        const line = window.innerHeight * 0.3 + 1
        const above = els.filter((el) => el.getBoundingClientRect().top <= line).at(-1)
        setActive((above ?? els[0])?.id ?? null)
      },
      { rootMargin: '0px 0px -70% 0px' },
    )
    for (const el of els) io.observe(el)
    return () => {
      io.disconnect()
    }
  }, [ids])
  return active
}
