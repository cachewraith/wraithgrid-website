/**
 * Build-time SEO and GEO (generative engine) files, made from the same copy as the page so
 * the two never disagree: JSON-LD, llms.txt, robots.txt and sitemap.xml. scripts/prerender.mjs
 * calls these after the build. Pure functions of the site URL and the latest release version.
 */
import {
  AGENTS,
  FAQS,
  FEATURES,
  INSTALL_TABS,
  INTRO,
  PAGES,
  SCREENS,
  SHORTCUTS,
  SHOT_HEIGHT,
  SHOT_WIDTH,
  type PageMeta,
  type Screen,
} from '../content'
import { DOCS } from '../docs/pages'
import { docsPath, type DocPage } from './docs'
import { pagePath } from './pages'
import { REPO_URL, RELEASES_URL, SOURCE_URL } from './release'

export const SITE_NAME = 'Beekumi'
export const SUMMARY =
  'Beekumi is a free, open source desktop app for coding agents. It runs Claude Code, Codex, Gemini CLI, Qwen Code, Copilot CLI, Cursor Agent, opencode and Antigravity CLI side by side, each under its own account and in its own project folder or git branch, on Windows, macOS and Linux.'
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

const shot = (site: string, screen: Pick<Screen, 'name'>) =>
  `${site}screenshots/${screen.name}-dark-2880.webp`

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
    applicationSubCategory: 'Workspace for AI coding agents',
    operatingSystem: 'Windows 10, Windows 11, macOS, Linux',
    ...(version && {
      softwareVersion: version,
      releaseNotes: `${REPO_URL}/releases/tag/v${version}`,
    }),
    downloadUrl: RELEASES_URL,
    installUrl: `${site}install`,
    softwareRequirements: `At least one of: ${AGENTS.map((a) => `${a.name} (${a.command})`).join(', ')}`,
    featureList: FEATURES.map((f) => `${f.title}: ${f.body}`),
    screenshot: SCREENS.map((screen) => ({
      '@type': 'ImageObject',
      url: shot(site, screen),
      caption: screen.alt,
      width: SHOT_WIDTH,
      height: SHOT_HEIGHT,
    })),
    image: `${site}social.png`,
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
    'Free and open source (MIT). Independent project, not affiliated with the makers of the tools it runs. Called Wraithgrid until December 2026.',
    '',
    '## How it works',
    '',
    ...INTRO.flatMap((text) => [text, '']),
    'For each account it sets the variable the tool has for its own folder, so all of them stay signed in at the same time, for example:',
    '',
    '- Claude Code: `CLAUDE_CONFIG_DIR=~/.beekumi/accounts/<account> claude`',
    '- Codex: `CODEX_HOME=~/.beekumi/accounts/<account> codex`',
    '',
    'It never reads, copies or proxies the sign-ins inside. Its usage statistics are counts only, with an off switch.',
    '',
    '## Agents',
    '',
    ...AGENTS.map((a) => `- ${a.name} (\`${a.command}\`)`),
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
    '- macOS (Intel): `*-mac-x64.dmg`.',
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
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <url>',
    `    <loc>${xml(site)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    ...SCREENS.map(
      (screen) =>
        `    <image:image><image:loc>${xml(shot(site, screen))}</image:loc></image:image>`,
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
