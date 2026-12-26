import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  INSTALL_SCRIPT,
  INSTALL_TABS,
  VERIFY_COMMAND,
  installFile,
  type InstallTab,
} from '../content'
import type { OS } from '../lib/os'
import { RELEASES_URL, downloadHref, type Platform, type Release } from '../lib/release'
import { nextTab } from '../lib/tabs'
import { CodeBlock } from './CodeBlock'
import { ExternalLink } from './ExternalLink'
import { DownloadIcon } from './icons'
import { Block } from './landing/Block'

/** Linux gets the AppImage tab: it runs on any distro, so no distro has to be guessed. */
function initialTab(os: OS): Platform {
  return os === 'linux' ? 'appimage' : os === 'mac' ? 'macArm' : 'windows'
}

function WindowsNote({ file }: { file: string }) {
  return (
    <>
      <p>
        Run <code>{file}</code> and follow the installer.
      </p>
      <p className="note">
        <strong>Windows SmartScreen will warn you.</strong> The installer is not code-signed yet, so
        Windows shows “Windows protected your PC”. Choose <b>More info</b>, then <b>Run anyway</b>.
        To check the file first, verify its checksum below.
      </p>
    </>
  )
}

function MacNote({ release }: { release: Release | null }) {
  const intel = release?.assets.macIntel
  return (
    <>
      <p>
        On an Intel Mac, download{' '}
        <ExternalLink href={downloadHref(release, 'macIntel')}>
          {intel?.name ?? 'the mac-x64 .dmg'}
        </ExternalLink>{' '}
        instead. Open the .dmg and drag Beekumi to Applications.
      </p>
      <p className="note">
        <strong>The first launch is blocked by Gatekeeper.</strong> The app is not notarized yet.
        Right-click Beekumi in Applications, choose <b>Open</b>, then <b>Open</b> again. Or run:
      </p>
      <CodeBlock
        code="xattr -dr com.apple.quarantine /Applications/Beekumi.app"
        label="Remove the quarantine flag"
      />
    </>
  )
}

function Panel({ tab, release }: { tab: InstallTab; release: Release | null }) {
  const asset = release?.assets[tab.id]
  const file = installFile(tab, release)
  return (
    <>
      <div className="install-download">
        <ExternalLink className="btn btn-primary" href={downloadHref(release, tab.id)}>
          <DownloadIcon />
          {asset
            ? `Download ${asset.name}`
            : tab.id === 'appimage'
              ? 'Download the AppImage'
              : `Download for ${tab.label}`}
        </ExternalLink>
        <span className="install-req">{tab.requirement}</span>
      </div>

      {tab.command ? (
        <>
          <p>Then, in the folder you downloaded it to:</p>
          <CodeBlock code={tab.command(file)} label={`${tab.label} install command`} />
        </>
      ) : tab.id === 'macArm' ? (
        <MacNote release={release} />
      ) : (
        <WindowsNote file={file} />
      )}
    </>
  )
}

export function Install({ os, release }: { os: OS; release: Release | null }) {
  // Until a tab is picked, it follows the visitor's system, which is known after the first render.
  const [picked, setActive] = useState<Platform | null>(null)
  const active = picked ?? initialTab(os)
  const tabRefs = useRef(new Map<Platform, HTMLButtonElement>())

  // On a phone the row of tabs is wider than the screen: show the chosen one.
  useEffect(() => {
    const tab = tabRefs.current.get(active)
    const row = tab?.parentElement
    if (tab && row) row.scrollLeft = tab.offsetLeft - row.offsetLeft - 24
  }, [active])

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = INSTALL_TABS.findIndex((t) => t.id === active)
    const next = nextTab(e.key, i, INSTALL_TABS.length)
    const tab = next === null ? undefined : INSTALL_TABS[next]
    if (!tab) return
    e.preventDefault()
    setActive(tab.id)
    tabRefs.current.get(tab.id)?.focus()
  }

  return (
    <Block
      id="install"
      title="Install"
      intro="Beekumi updates itself after this. To build it yourself, see the source code."
    >
      <div className="install">
        <div>
          <div className="tabs" role="tablist" aria-label="Platform" onKeyDown={onKeyDown}>
            {INSTALL_TABS.map((t) => (
              <button
                key={t.id}
                ref={(el) => {
                  if (el) tabRefs.current.set(t.id, el)
                  else tabRefs.current.delete(t.id)
                }}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={active === t.id ? 0 : -1}
                onClick={() => {
                  setActive(t.id)
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {INSTALL_TABS.map((t) => (
            <div
              key={t.id}
              className="tabpanel"
              role="tabpanel"
              id={`panel-${t.id}`}
              aria-labelledby={`tab-${t.id}`}
              hidden={active !== t.id}
              tabIndex={0}
            >
              {active === t.id && <Panel tab={t} release={release} />}
            </div>
          ))}
        </div>

        <div className="install-more">
          <div>
            <h3>Or in one line</h3>
            <p>
              On Linux or macOS, this picks the package for your system, checks it against{' '}
              <code>SHA256SUMS.txt</code> and installs it:
            </p>
            <CodeBlock code={INSTALL_SCRIPT} label="One-line install command" />
          </div>

          <div>
            <h3>Verify the download</h3>
            <p>
              Every release ships a <code>SHA256SUMS.txt</code>.{' '}
              <ExternalLink href={release?.checksums?.url ?? RELEASES_URL}>
                Download it
              </ExternalLink>{' '}
              into the same folder as the package, then run:
            </p>
            <CodeBlock code={VERIFY_COMMAND} label="Checksum verification command" />
            <p className="install-req">
              It prints <code>OK</code> next to each file you downloaded.
            </p>
          </div>
        </div>
      </div>
    </Block>
  )
}
