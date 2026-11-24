/**
 * Build-time SEO and GEO (generative engine) files, made from the same copy as the page so
 * the two never disagree: JSON-LD, llms.txt, robots.txt and sitemap.xml. scripts/prerender.mjs
 * calls these after the build. Pure functions of the site URL and the latest release version.
 */
import {
  FAQS,
  FEATURES,
  GALLERY,
  HERO_ALT,
  INSTALL_TABS,
  PAGES,
  SHORTCUTS,
  type PageMeta,
  type ShotName,
} from '../content'
import { DOCS } from '../docs/pages'
import { docsPath, type DocPage } from './docs'
import { pagePath } from './pages'
import { REPO_URL, RELEASES_URL, SOURCE_URL } from './release'

export const SITE_NAME = 'Wraithgrid'
export const SUMMARY =
  'Wraithgrid is a free desktop app for running many Claude Code, Codex, Gemini CLI, Antigravity, opencode, Cursor Agent and Copilot CLI sessions side by side, each with its own account, project folder and git branch. It runs on Windows, macOS and Linux.'
const AUTHOR = { name: 'cachewraith', url: 'https://github.com/cachewraith' }

/** Crawlers of AI search and assistant products, welcomed by name in robots.txt. */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'MistralAI-User',
] as const

const shot = (site: string, name: ShotName) => `${site}screenshots/${name}.png`

/** The schema.org graph for the page. `version` is null when GitHub couldn't be read at build. */
export function buildJsonLd(site: string, version: string | null): object {
  const author = { '@type': 'Person', '@id': `${site}#author`, ...AUTHOR, sameAs: [AUTHOR.url] }
  const app = {
    '@type': 'SoftwareApplication',
    '@id': `${site}#app`,
    name: SITE_NAME,
    description: SUMMARY,
    url: site,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Terminal multiplexer for AI coding agents',
    operatingSystem: 'Windows 10, Windows 11, macOS, Linux',
    ...(version && {
      softwareVersion: version,
      releaseNotes: `${REPO_URL}/releases/tag/v${version}`,
    }),
    downloadUrl: RELEASES_URL,
    installUrl: `${site}install`,
    softwareRequirements:
      'At least one of: Claude Code (claude), Codex (codex), Gemini CLI (gemini), Antigravity CLI (agy), opencode, Cursor Agent (cursor-agent), Copilot CLI (copilot)',
    featureList: FEATURES.map((f) => `${f.title}: ${f.body}`),
    screenshot: [
      {
        '@type': 'ImageObject',
        url: shot(site, 'grid-dark'),
        caption: HERO_ALT,
        width: 1920,
        height: 1080,
      },
      ...GALLERY.map((s) => ({
        '@type': 'ImageObject',
        url: shot(site, s.name),
        caption: s.alt,
        width: 1920,
        height: 1080,
      })),
    ],
    image: shot(site, 'grid-dark'),
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@id': author['@id'] },
    publisher: { '@id': author['@id'] },
    sameAs: [REPO_URL, SOURCE_URL],
  }
  const faq = {
    '@type': 'FAQPage',
    '@id': `${site}#faq`,
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  const website = {
    '@type': 'WebSite',
    '@id': `${site}#website`,
    name: SITE_NAME,
    url: site,
    description: SUMMARY,
    inLanguage: 'en',
    publisher: { '@id': author['@id'] },
    about: { '@id': app['@id'] },
  }
  return { '@context': 'https://schema.org', '@graph': [website, app, faq, author] }
}

/** `<script type="application/ld+json">`, with `<` escaped so text can't close the tag. */
function ldScript(data: object): string {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

export function jsonLdScript(site: string, version: string | null): string {
  return ldScript(buildJsonLd(site, version))
}

/** A docs page's absolute URL. `site` ends in "/" (it is the base). */
export function docUrl(site: string, page: Pick<DocPage, 'slug'>): string {
  return `${site.replace(/\/$/, '')}${docsPath(page.slug, '/')}`
}

/** A docs page: a TechArticle about the app, and where it sits (breadcrumbs). */
export function buildDocJsonLd(site: string, page: DocPage): object {
  const url = docUrl(site, page)
  const crumbs = [
    { name: SITE_NAME, item: site },
    { name: 'Docs', item: docUrl(site, { slug: '' }) },
    ...(page.slug ? [{ name: page.nav, item: url }] : []),
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: page.title,
        description: page.description,
        url,
        inLanguage: 'en',
        about: { '@id': `${site}#app` },
        isPartOf: { '@id': `${site}#website` },
        author: { '@type': 'Person', ...AUTHOR },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: c.item,
        })),
      },
    ],
  }
}

export function docJsonLdScript(site: string, page: DocPage): string {
  return ldScript(buildDocJsonLd(site, page))
}

/** A standalone page's absolute URL, e.g. https://…/changelog. */
export function pageUrl(site: string, page: Pick<PageMeta, 'id'>): string {
  return `${site.replace(/\/$/, '')}${pagePath(page.id, '/')}`
}

/** A standalone page: a WebPage about the app, and where it sits (breadcrumbs). */
export function buildPageJsonLd(site: string, page: PageMeta): object {
  const url = pageUrl(site, page)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        name: page.title,
        description: page.description,
        url,
        inLanguage: 'en',
        about: { '@id': `${site}#app` },
        isPartOf: { '@id': `${site}#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: site },
          { '@type': 'ListItem', position: 2, name: page.nav, item: url },
        ],
      },
    ],
  }
}

export function pageJsonLdScript(site: string, page: PageMeta): string {
  return ldScript(buildPageJsonLd(site, page))
}

/** https://llmstxt.org: a plain-Markdown brief for AI assistants and answer engines. */
export function buildLlmsTxt(site: string, version: string | null): string {
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SUMMARY}`,
    '',
    version
      ? `Latest release: v${version} (${REPO_URL}/releases/tag/v${version}).`
      : `Latest release: ${RELEASES_URL}.`,
    'Free and open source (MIT). Independent project, not affiliated with Anthropic or Google.',
    '',
    '## How it works',
    '',
    'Wraithgrid runs the official agent CLIs unchanged. For each pane it sets one environment variable that points the CLI at that account’s own config folder, so every account stays signed in at the same time:',
    '',
    '- Claude Code: `CLAUDE_CONFIG_DIR=~/.wraithgrid/accounts/<account> claude`',
    '- Gemini CLI: `GEMINI_CLI_HOME=~/.wraithgrid/accounts/<account> gemini`',
    '- Codex: `CODEX_HOME=~/.wraithgrid/accounts/<account> codex`',
    '- Cursor Agent: `CURSOR_CONFIG_DIR=~/.wraithgrid/accounts/<account> cursor-agent`',
    '- Copilot CLI: `COPILOT_HOME=~/.wraithgrid/accounts/<account> copilot`',
    '- Codex, Cursor and Copilot may keep the sign-in in the system keyring, so their accounts can share one login.',
    '- Antigravity CLI (`agy`) and opencode have no per-account folder: all their accounts on one computer share one login.',
    '',
    'It never reads, copies or proxies anything inside those folders, and it has no telemetry.',
    '',
    '## Features',
    '',
    ...FEATURES.map((f) => `- **${f.title}**: ${f.body}`),
    '',
    '## Install',
    '',
    ...INSTALL_TABS.map(
      (t) =>
        `- ${t.label}: \`${t.filePattern}\`. ${t.requirement}${t.command ? ` Install with \`${t.command(t.filePattern)}\`.` : ''}`,
    ),
    '- macOS (Intel): `Wraithgrid-*-mac-x64.dmg`.',
    `- All downloads and SHA256SUMS.txt: ${RELEASES_URL}`,
    '',
    '## Keyboard shortcuts',
    '',
    'On macOS, ⌘ replaces Ctrl.',
    '',
    ...SHORTCUTS.map((s) => `- ${s.action}: ${s.keys.join('+')}`),
    '',
    '## FAQ',
    '',
    ...FAQS.flatMap((f) => [`### ${f.q}`, '', f.a, '']),
    '## Docs',
    '',
    ...DOCS.map((d) => `- [${d.title}](${docUrl(site, d)}): ${d.description}`),
    '',
    '## Links',
    '',
    `- [Website](${site})`,
    ...PAGES.map((p) => `- [${p.title}](${pageUrl(site, p)}): ${p.description}`),
    `- [Downloads and README](${REPO_URL})`,
    `- [Source code (MIT)](${SOURCE_URL})`,
    `- [Releases and changelog](${REPO_URL}/releases)`,
    `- [Report an issue](${REPO_URL}/issues)`,
    '',
  ]
  return lines.join('\n')
}

export function buildRobotsTxt(site: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    '# AI search and assistant crawlers are welcome to read and cite this site.',
    ...AI_CRAWLERS.map((bot) => `User-agent: ${bot}`),
    'Allow: /',
    '',
    `Sitemap: ${site}sitemap.xml`,
    '',
  ].join('\n')
}

function xml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** The page (its section paths are the same page, canonical to it) with its screenshots, then
 * the docs and the standalone pages. */
// Google dropped image:caption/title in 2022; only image:loc is read.
export function buildSitemap(site: string, lastmod: string): string {
  const shots: ShotName[] = ['grid-dark', ...GALLERY.map((s) => s.name)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <url>',
    `    <loc>${xml(site)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    ...shots.map(
      (name) => `    <image:image><image:loc>${xml(shot(site, name))}</image:loc></image:image>`,
    ),
    '  </url>',
    ...[...DOCS.map((d) => docUrl(site, d)), ...PAGES.map((p) => pageUrl(site, p))].flatMap(
      (url) => [
        '  <url>',
        `    <loc>${xml(url)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        '  </url>',
      ],
    ),
    '</urlset>',
    '',
  ].join('\n')
}
