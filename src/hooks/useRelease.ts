import { useEffect, useState } from 'react'
import { fetchReleaseInfo, type ReleaseInfo } from '../lib/release'

// One request per page load, shared by every caller (and by StrictMode's double effect).
let pending: Promise<ReleaseInfo | null> | null = null

/**
 * undefined while loading, null after any failure. Until it resolves, buttons link to the
 * releases page, the download counter stays hidden and the changelog shows the build's copy.
 */
export function useReleaseInfo(): ReleaseInfo | null | undefined {
  const [info, setInfo] = useState<ReleaseInfo | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    pending ??= fetchReleaseInfo()
    void pending.then((r) => {
      if (alive) setInfo(r)
    })
    return () => {
      alive = false
    }
  }, [])
  return info
}
