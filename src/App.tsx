import { useEffect, useSyncExternalStore } from 'react'
import { ChangelogPage } from './components/ChangelogPage'
import { DocsPage } from './components/docs/DocsPage'
import { Install } from './components/Install'
import { Agents } from './components/landing/Agents'
import { Faq } from './components/landing/Faq'
import { Features } from './components/landing/Features'
import { Hero } from './components/landing/Hero'
import { HowItWorks } from './components/landing/HowItWorks'
import { Intro } from './components/landing/Intro'
import { Privacy } from './components/landing/Privacy'
import { Shortcuts } from './components/landing/Shortcuts'
import { Shell } from './components/Shell'
import { pageMeta } from './content'
import { DOCS } from './docs/pages'
import { useReleaseInfo } from './hooks/useRelease'
import { useTheme } from './hooks/useTheme'
import { useUserCount } from './hooks/useUserCount'
import { docFromPath } from './lib/docs'
import { initNavigation } from './lib/navigation'
import { detectOS, type OS } from './lib/os'
import { pageFromPath } from './lib/pages'
import type { ReleaseNote } from './lib/release'

const noSubscribe = () => () => undefined
const NO_NOTES: readonly ReleaseNote[] = []

interface Props {
  /** The URL path: the landing page, a docs page under /docs, or /changelog. */
  path: string
  /** The release list the build fetched and embedded in /changelog; null elsewhere. */
  releases?: readonly ReleaseNote[] | null
}

export function App({ path, releases = null }: Props) {
  // 'other' matches the prerendered HTML; React re-renders with the real OS after hydration.
  const os = useSyncExternalStore(noSubscribe, detectOS, (): OS => 'other')
  const info = useReleaseInfo()
  const release = info?.latest ?? null
  const users = useUserCount()
  const theme = useTheme()
  useEffect(initNavigation, [])
  const doc = docFromPath(path, import.meta.env.BASE_URL, DOCS)
  const page = pageFromPath(path, import.meta.env.BASE_URL)
  const shell = { os, release, users, theme }

  if (doc)
    return (
      <Shell {...shell} place={{ at: 'docs', page: doc }}>
        <DocsPage page={doc} />
      </Shell>
    )

  if (page) {
    const { title, description } = pageMeta(page)
    const notes = info?.notes.length ? info.notes : (releases ?? NO_NOTES)
    return (
      <Shell {...shell} place={{ at: 'changelog', notes }}>
        <ChangelogPage
          title={title}
          description={description}
          notes={notes}
          failed={info === null}
        />
      </Shell>
    )
  }

  return (
    <Shell {...shell} place={{ at: 'home' }}>
      <Hero os={os} release={release} />
      <Intro />
      <HowItWorks />
      <Agents />
      <Features />
      <Privacy />
      <Install os={os} release={release} />
      <Shortcuts />
      <Faq />
    </Shell>
  )
}
