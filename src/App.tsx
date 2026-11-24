import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { ChangelogPage } from './components/ChangelogPage'
import { Faq } from './components/Faq'
import { Features } from './components/Features'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { Gallery } from './components/Gallery'
import { GitPage } from './components/GitPage'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Install } from './components/Install'
import { Nav } from './components/Nav'
import { Shortcuts } from './components/Shortcuts'
import { Spotlights } from './components/Spotlights'
import { Themes } from './components/Themes'
import { DocsPage } from './components/docs/DocsPage'
import { pageMeta } from './content'
import { DOCS } from './docs/pages'
import { docFromPath } from './lib/docs'
import { initNavigation } from './lib/navigation'
import { pageFromPath, type PageId } from './lib/pages'
import type { ReleaseNote } from './lib/release'
import { useReleaseInfo } from './hooks/useRelease'
import { useTheme } from './hooks/useTheme'
import { useUserCount } from './hooks/useUserCount'
import { detectOS, type OS } from './lib/os'

const noSubscribe = () => () => undefined

interface Props {
  /** The URL path: the landing page, a docs page under /docs, or /git or /changelog. */
  path: string
  /** The release list the build fetched and embedded in /changelog; null elsewhere. */
  releases?: readonly ReleaseNote[] | null
}

interface ShellProps {
  current: 'docs' | PageId
  theme: ReturnType<typeof useTheme>
  children: ReactNode
}

/** The chrome around a docs page or a standalone page. */
function Shell({ current, theme, children }: ShellProps) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav themeMode={theme.mode} onThemeChange={theme.setMode} current={current} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  )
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

  if (doc)
    return (
      <Shell current="docs" theme={theme}>
        <DocsPage page={doc} />
      </Shell>
    )

  if (page) {
    const { title, description } = pageMeta(page)
    return (
      <Shell current={page} theme={theme}>
        {page === 'git' ? (
          <GitPage title={title} description={description} />
        ) : (
          <ChangelogPage title={title} description={description} initial={releases} info={info} />
        )}
      </Shell>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav themeMode={theme.mode} onThemeChange={theme.setMode} />
      <main id="main" tabIndex={-1}>
        <Hero os={os} release={release} downloads={info?.totalDownloads ?? null} users={users} />
        <HowItWorks />
        <Spotlights />
        <Features />
        <Themes />
        <Gallery />
        {/* Keyed so the default tab follows the OS once it's known. */}
        <Install key={os} os={os} release={release} />
        <Shortcuts />
        <Faq />
        <FinalCta os={os} release={release} />
      </main>
      <Footer />
    </>
  )
}
