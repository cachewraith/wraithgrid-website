// Takes the page's screenshots from a real Wraithgrid build (the Electron main over the same
// React UI the Tauri app ships), with demo accounts, git repos, saved chats, usage and scripted
// agents (scripts/demo-agent.sh stands in for every agent CLI, so no real one is ever found).
//
//   cd ../wraithgrid && bun run build && \
//     cargo build --release --locked --manifest-path host-rs/Cargo.toml   # app + pty host
//   env -u WAYLAND_DISPLAY XDG_SESSION_TYPE=x11 GDK_BACKEND=x11 \
//     xvfb-run -a -s '-screen 0 1920x1080x24' node scripts/screenshots.cjs
//   ONLY=chat,slash node scripts/screenshots.cjs          # just some shots
//   WRAITHGRID_DIR=/path node scripts/screenshots.cjs     # explicit app checkout
//
// Writes public/screenshots/<name>.png at 1920×1080. Linux/macOS only. Then `bun run assets`.
// Everything lives in a scratch dir (HOME, user data, repos); the pty host it starts is
// stopped at the end, found by that scratch user-data dir in its environment.
const { createRequire } = require('node:module')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const APP = path.resolve(ROOT, process.env.WRAITHGRID_DIR ?? '../wraithgrid')
const OUT = path.resolve(process.env.SHOTS_DIR ?? path.join(ROOT, 'public/screenshots'))
const { _electron: electron } = createRequire(path.join(APP, 'package.json'))('@playwright/test')
const W = 1920
const H = 1080
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null
// A fixed zone, so the times on screen don't depend on (or reveal) where this runs.
process.env.TZ = process.env.SHOTS_TZ ?? 'Australia/Sydney'
const MIN = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000
const NOW = Date.now()

const git = (cwd, args, at = NOW) =>
  execFileSync('git', args, {
    cwd,
    env: {
      GIT_AUTHOR_DATE: new Date(at).toISOString(),
      GIT_COMMITTER_DATE: new Date(at).toISOString(),
      PATH: '/usr/bin:/bin',
      HOME: cwd,
      GIT_AUTHOR_NAME: 'Dana Reyes',
      GIT_AUTHOR_EMAIL: 'dana@example.com',
      GIT_COMMITTER_NAME: 'Dana Reyes',
      GIT_COMMITTER_EMAIL: 'dana@example.com',
      GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_NOSYSTEM: '1',
    },
  })

function write(dir, files) {
  for (const [f, c] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
    fs.writeFileSync(path.join(dir, f), c)
  }
}

/**
 * A repo with a few commits on main (`[subject, files, hours ago]`), optionally on a new branch,
 * with uncommitted edits.
 */
function repo(dir, branch, history, edits) {
  fs.mkdirSync(dir, { recursive: true })
  git(dir, ['init', '-q', '-b', 'main'])
  for (const [subject, files, hoursAgo = 30] of history) {
    write(dir, files)
    git(dir, ['add', '.'])
    git(dir, ['commit', '-qm', subject], NOW - hoursAgo * HOUR)
  }
  if (branch !== 'main') git(dir, ['checkout', '-qb', branch])
  write(dir, edits)
}

// ---- The demo code the chats talk about ------------------------------------------------

const AUTH_BEFORE = `import { Router } from 'express'
import { login, logout, refresh } from '../handlers/session'
import { requireCsrf } from '../middleware/csrf'

export const router = Router()

router.post('/login', requireCsrf, login)
router.post('/refresh', refresh)
router.post('/logout', requireCsrf, logout)
`
const AUTH_AFTER = `import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { RedisStore } from 'rate-limit-redis'
import { login, logout, refresh } from '../handlers/session'
import { requireCsrf } from '../middleware/csrf'
import { redis } from '../lib/redis'

export const router = Router()

// Five attempts per minute per IP, shared by every API instance through Redis.
const loginLimiter = rateLimit({
  windowMs: 60_000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: new RedisStore({ sendCommand: (...args) => redis.sendCommand(args) }),
})

router.post('/login', loginLimiter, requireCsrf, login)
router.post('/refresh', refresh)
router.post('/logout', requireCsrf, logout)
`
const LIMIT_TEST = `import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../src/app'

describe('POST /login rate limit', () => {
  it('answers 429 on the sixth attempt in a minute', async () => {
    for (let i = 0; i < 5; i++) await request(app).post('/login').send(bad).expect(401)
    const res = await request(app).post('/login').send(bad).expect(429)
    expect(res.headers['ratelimit-policy']).toBe('5;w=60')
  })
})
`
const LAYOUT_BEFORE = `import { ThemeProvider } from './providers'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
`
const LAYOUT_AFTER = `import { ThemeProvider } from './providers'

// Runs before first paint, so the page never flashes the wrong theme.
const themeScript = \`(() => {
  const t = localStorage.getItem('theme') ?? 'system'
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
})()\`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
`
const TF_BEFORE = `resource "google_container_node_pool" "staging" {
  name       = "staging-n1"
  cluster    = google_container_cluster.staging.id
  node_count = 3

  node_config {
    machine_type = "n1-standard-4"
    disk_size_gb = 100
  }
}
`
const TF_AFTER = `resource "google_container_node_pool" "staging" {
  name       = "staging-n2"
  cluster    = google_container_cluster.staging.id
  node_count = 3

  node_config {
    machine_type = "n2-standard-8"
    disk_size_gb = 100
  }

  lifecycle {
    create_before_destroy = true
  }
}
`
const QUEUE_TEST = `import 'package:test/test.dart';
import 'package:shop/sync/queue.dart';

void main() {
  group('SyncQueue', () {
    test('retries with backoff after a network error', () async { /* … */ });
    test('keeps order after a reconnect', () async { /* … */ });
    test('server copy wins when it changed first', () async { /* … */ });
  });
}
`

/** A claude session id per chat, shaped like the real ones. */
const sessionId = (paneId) =>
  `${Buffer.from(paneId).toString('hex').padEnd(8, '0')}-5e1a-4c2f-9d3b-7a8e2f41c0d9`

const RS_BEFORE = `pub fn resize(src: &Image, w: u32, h: u32) -> Image {
    lanczos3(src, w, h)
}
`
const RS_AFTER = `mod simd;

pub fn resize(src: &Image, w: u32, h: u32) -> Image {
    if simd::available() {
        return simd::lanczos3(src, w, h);
    }
    lanczos3(src, w, h)
}
`

const pkg = (deps) =>
  `{\n  "name": "api-server",\n  "private": true,\n  "type": "module",\n  "dependencies": {\n${deps.map((d) => `    ${d}`).join(',\n')}\n  }\n}\n`

// ---- Config ------------------------------------------------------------------------------

function setup(home, userData) {
  const code = path.join(home, 'code')
  repo(
    path.join(code, 'api-server'),
    'feat/login-rate-limit',
    [
      [
        'feat: session routes',
        {
          'src/routes/auth.ts': AUTH_BEFORE,
          'package.json': pkg(['"express": "^5.1.0"', '"ioredis": "^5.8.2"', '"zod": "^4.1.12"']),
          'README.md': '# api-server\n',
        },
        75,
      ],
      ['fix(orders): load items in one query', { 'src/routes/orders.ts': '// orders\n' }, 2],
    ],
    {
      'src/routes/auth.ts': AUTH_AFTER,
      'package.json': pkg([
        '"express": "^5.1.0"',
        '"express-rate-limit": "^8.2.1"',
        '"ioredis": "^5.8.2"',
        '"rate-limit-redis": "^4.2.3"',
        '"zod": "^4.1.12"',
      ]),
      'test/auth.limit.test.ts': LIMIT_TEST,
    },
  )
  repo(
    path.join(code, 'web-app'),
    'fix/theme-flash',
    [['feat: settings page', { 'src/app/layout.tsx': LAYOUT_BEFORE }]],
    { 'src/app/layout.tsx': LAYOUT_AFTER },
  )
  repo(
    path.join(code, 'infra'),
    'staging-n2-pool',
    [['staging: gke cluster', { 'terraform/staging/nodes.tf': TF_BEFORE }]],
    { 'terraform/staging/nodes.tf': TF_AFTER },
  )
  repo(
    path.join(code, 'mobile'),
    'test/sync-queue',
    [['feat(sync): offline queue', { 'lib/sync/queue.dart': '// queue\n' }]],
    { 'test/sync/queue_test.dart': QUEUE_TEST },
  )
  repo(
    path.join(code, 'wasm-image'),
    'perf/simd-resize',
    [
      [
        'feat: lanczos3 resize kernel',
        { 'Cargo.toml': '[package]\nname = "wasm-image"\n', 'src/lib.rs': RS_BEFORE },
        170,
      ],
      [
        'ci: publish the npm package on tags',
        { '.github/workflows/release.yml': 'on: push\n' },
        50,
      ],
      ['fix: keep alpha when resizing PNGs', { 'src/alpha.rs': '// alpha\n' }, 5],
    ],
    {
      'src/lib.rs': RS_AFTER,
      'src/simd.rs': '//! SIMD paths for the resize kernel.\n',
      'benches/resize.rs': '// criterion benches\n',
    },
  )
  repo(
    path.join(code, 'docs-site'),
    'main',
    [['docs: getting started', { 'content/start.md': '# Getting started\n' }]],
    {},
  )

  const account = (id, name, cli, color, icon, folderId, signedIn = true) => ({
    id,
    name,
    cli,
    // Under the scratch HOME: the app never sees a real agent account.
    configDir: `~/.wraithgrid/accounts/${name}`,
    color,
    signedIn,
    imported: false,
    icon,
    folderId,
  })
  const chat = (id, accountId, dir, title) => ({
    id,
    accountId,
    cwd: `~/code/${dir}`,
    args: [],
    shell: false,
    title,
    resume: true,
    view: 'chat',
    chatSessionId: sessionId(id),
    hasConversation: true,
    model: null,
    effort: null,
    chatMode: null,
  })
  const closed = (pane, ago) => ({ pane, closedAt: NOW - ago })
  const split = (dir, children) => ({
    type: 'split',
    dir,
    sizes: children.map(() => 100 / children.length),
    children,
  })
  const leaf = (paneId) => ({ type: 'pane', paneId })
  const ws = (id, name, icon, color, folder, accountId, panes, layout, history = []) => ({
    id,
    name,
    icon,
    color,
    folder,
    accountId,
    panes,
    layout,
    history,
  })

  for (const name of ['work', 'client-acme', 'personal', 'oss', 'lab'])
    fs.mkdirSync(path.join(home, '.wraithgrid/accounts', name), { recursive: true })
  fs.mkdirSync(userData, { recursive: true })
  fs.writeFileSync(
    path.join(userData, 'config.json'),
    JSON.stringify({
      version: 1,
      // Empty: the CLIs are found on the scratch PATH, which only holds the demo agent.
      claudePath: '',
      accounts: [
        account('a-work', 'work', 'claude', '#2dd4bf', 'material:work', 'f-work'),
        account('a-acme', 'client-acme', 'claude', '#f5a524', 'lucide:building-2', 'f-work'),
        account('a-personal', 'personal', 'claude', '#7c5cff', '🦊', null),
        account('a-oss', 'oss', 'codex', '#f43f5e', '🐙', null),
        account('a-lab', 'lab', 'agy', '#3b82f6', 'material:science', null, false),
      ],
      accountFolders: [{ id: 'f-work', name: 'Work', collapsed: false, icon: '', color: '' }],
      workspaces: [
        ws(
          'ws-shop',
          'storefront',
          'ms:shopping-cart',
          '#7c5cff',
          '~/code/api-server',
          'a-work',
          [
            chat('p1', 'a-work', 'api-server', 'Rate-limit /login'),
            chat('p2', 'a-personal', 'web-app', 'Settings page flashes on load'),
            chat('p3', 'a-acme', 'infra', 'Move staging to the n2 pool'),
            chat('p4', 'a-work', 'mobile', 'Tests for the offline sync queue'),
          ],
          split('col', [
            split('row', [leaf('p1'), leaf('p2')]),
            split('row', [leaf('p3'), leaf('p4')]),
          ]),
          [
            closed(chat('h1', 'a-work', 'api-server', 'Fix slow GET /orders'), 2 * HOUR),
            closed(chat('h2', 'a-personal', 'web-app', 'Dark mode toggle in Settings'), 5 * HOUR),
            closed(chat('h3', 'a-work', 'api-server', 'Export orders as CSV'), DAY + 3 * HOUR),
            closed(chat('h4', 'a-acme', 'infra', 'Upgrade Postgres to 18'), 3 * DAY),
          ],
        ),
        ws(
          'ws-docs',
          'docs-site',
          'mit:astro',
          '#2dd4bf',
          '~/code/docs-site',
          'a-personal',
          [chat('d1', 'a-personal', 'docs-site', 'Plan the API reference pages')],
          null,
        ),
        ws(
          'ws-oss',
          'wasm-image',
          'mit:rust',
          '#f43f5e',
          '~/code/wasm-image',
          'a-personal',
          [],
          null,
          [
            closed(
              chat('w1', 'a-personal', 'wasm-image', 'Why is resize slower in Safari?'),
              4 * HOUR,
            ),
            closed(chat('w2', 'a-oss', 'wasm-image', 'Publish 0.4.0 to npm'), 2 * DAY),
          ],
        ),
      ],
      machines: [],
      schedules: [
        job(
          'j1',
          'ws-shop',
          'a-work',
          'Review open PRs and list the ones that need me, newest first',
          {
            when: { kind: 'weekly', days: [1, 2, 3, 4, 5], time: '09:00' },
            chatMode: 'plan',
            nextAt: nextWeekday([1, 2, 3, 4, 5], 9),
            runs: [
              { at: prevWeekday([1, 2, 3, 4, 5], 9, 1), result: 'done', paneId: null, note: '' },
              { at: prevWeekday([1, 2, 3, 4, 5], 9, 2), result: 'done', paneId: null, note: '' },
            ],
          },
        ),
        job(
          'j2',
          'ws-shop',
          'a-work',
          'Update dependencies, run the tests and open a PR if green',
          {
            when: { kind: 'hours', every: 6, from: '00:00' },
            nextAt: nextEvery(6),
            runs: [{ at: nextEvery(6) - 6 * HOUR, result: 'done', paneId: null, note: '' }],
          },
        ),
        job('j3', 'ws-shop', 'a-acme', 'Carry on the staging rollout from where it stopped', {
          when: { kind: 'reset', window: 'fiveHour' },
          nextAt: null,
          runs: [{ at: NOW - HOUR, result: 'waiting', paneId: null, note: 'at limit' }],
        }),
        job('j4', 'ws-docs', 'a-personal', 'Draft the weekly release notes from merged PRs', {
          when: { kind: 'weekly', days: [5], time: '17:00' },
          enabled: false,
          nextAt: null,
          runs: [{ at: NOW - 70 * HOUR, result: 'missed', paneId: null, note: '3h late' }],
        }),
      ],
      activeWorkspace: 'ws-shop',
      recentFolders: ['~/code/api-server', '~/code/web-app', '~/code/infra', '~/code/mobile'],
      settings: {
        theme: 'dark',
        themeDark: 'wraith',
        themeLight: 'daylight',
        sharedMode: 'per-account',
        checkUpdatesOnLaunch: false,
        notifyPanes: false,
        defaultAccountId: 'a-work',
        chatOnlyMigrated: true,
        newPaneView: 'chat',
        cliPaths: {},
        sidebarOpenProjects: ['ws-shop', 'ws-docs'],
        prefs: { shareUsageStats: false, notifySound: 'none' },
      },
    }),
  )
  // The Tauri app asks for a signed-in Wraithgrid account; an offline one, never a real one.
  fs.writeFileSync(
    path.join(userData, 'cloud-session.json'),
    JSON.stringify({
      server: 'http://127.0.0.1:9',
      token: 'offline-test-token',
      expiresAt: '2027-12-31T00:00:00.000Z',
      deviceId: 'test-device',
      user: {
        id: 'u-test',
        name: 'Test User',
        email: 'test@example.invalid',
        image: null,
        providers: [],
        plan: 'pro',
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    }),
    { mode: 0o600 },
  )
  stageChats(userData)
  stageUsage(userData)
}

/** The next local `hour`:00 on one of `days` (0 = Sunday). */
function nextWeekday(days, hour) {
  const d = new Date(NOW)
  d.setMinutes(0, 0, 0)
  d.setHours(hour)
  while (d.getTime() <= NOW || !days.includes(d.getDay())) d.setDate(d.getDate() + 1)
  return d.getTime()
}

/** The `n`th last local `hour`:00 on one of `days`. */
function prevWeekday(days, hour, n = 1) {
  const d = new Date(NOW)
  d.setMinutes(0, 0, 0)
  d.setHours(hour)
  for (let left = n; ; d.setDate(d.getDate() - 1))
    if (d.getTime() < NOW && days.includes(d.getDay()) && --left === 0) return d.getTime()
}

/** The next run of an every-`every`-hours job counted from midnight. */
function nextEvery(every) {
  const d = new Date(NOW)
  d.setMinutes(0, 0, 0)
  d.setHours(0)
  while (d.getTime() <= NOW) d.setHours(d.getHours() + every)
  return d.getTime()
}

/** A scheduled job as config.schedules keeps it. */
function job(id, wsId, accountId, prompt, extra) {
  return {
    id,
    wsId,
    accountId,
    prompt,
    model: null,
    effort: null,
    chatMode: null,
    target: { kind: 'new' },
    atLimit: 'wait',
    enabled: true,
    oneShot: false,
    nextAt: NOW + 14 * HOUR,
    runs: [],
    ...extra,
  }
}

// ---- Saved chats ------------------------------------------------------------------------

/** Timestamps along a turn: `t(s)` is `s` seconds after the turn began. */
const clock = (startAgo) => (s) => NOW - startAgo + s * 1000

const tool = (id, name, toolKind, subtitle, output, preview, at, endAt) => ({
  kind: 'tool',
  id,
  name,
  toolKind,
  subtitle,
  preview: preview ?? null,
  output,
  isError: false,
  approval: null,
  at,
  endAt,
})
const sh = (command) => ({ type: 'code', text: command })
const diff = (p, before, after) => ({ type: 'diff', path: p, before, after })

/** The chat panes' conversations, as the app saves a chat view (userData/chats/<pane>.json). */
function stageChats(userData) {
  const dir = path.join(userData, 'chats')
  fs.mkdirSync(dir, { recursive: true })
  const save = (id, items) =>
    fs.writeFileSync(
      path.join(dir, `${id}.json`),
      JSON.stringify({
        v: 1,
        sessionId: sessionId(id),
        model: 'claude-opus-5-5',
        seq: 60,
        models: [],
        items,
      }),
    )

  let t = clock(38 * MIN)
  save('p1', [
    {
      kind: 'user',
      id: 'u1',
      text: 'Rate-limit POST /login: 5 attempts a minute per IP, shared across instances (we run 3 behind the LB). Add a test for the 429.',
      images: 0,
      at: t(0),
    },
    {
      kind: 'assistant',
      id: 'a1',
      text: "I'll put `express-rate-limit` in front of the login route with a Redis store, so the count holds across all three instances.",
      at: t(4),
    },
    tool('t1', 'Read', 'read', 'src/routes/auth.ts', 'Read 9 lines', null, t(5), t(6)),
    tool(
      't2',
      'Grep',
      'search',
      '"createClient|new Redis" in src',
      'src/lib/redis.ts:4',
      null,
      t(6),
      t(8),
    ),
    tool('t3', 'Read', 'read', 'src/lib/redis.ts', 'Read 18 lines', null, t(8), t(9)),
    tool(
      't4',
      'Bash',
      'shell',
      'Add the limiter packages',
      '+ express-rate-limit 8.2.1\n+ rate-limit-redis 4.2.3\nDone in 2.4s',
      sh('pnpm add express-rate-limit rate-limit-redis'),
      t(10),
      t(14),
    ),
    tool(
      't5',
      'Edit',
      'edit',
      'src/routes/auth.ts',
      'Updated src/routes/auth.ts',
      diff('src/routes/auth.ts', AUTH_BEFORE, AUTH_AFTER),
      t(16),
      t(17),
    ),
    tool('t6', 'Write', 'edit', 'test/auth.limit.test.ts', 'Wrote 11 lines', null, t(18), t(19)),
    tool(
      't7',
      'Bash',
      'shell',
      'Run the auth tests',
      ' ✓ test/auth.test.ts (22 tests) 1.1s\n ✓ test/auth.limit.test.ts (1 test) 214ms\n\n Test Files  2 passed (2)\n      Tests  23 passed (23)',
      sh('pnpm vitest run test/auth'),
      t(20),
      t(29),
    ),
    {
      kind: 'assistant',
      id: 'a2',
      text:
        'Done. `POST /login` now allows **5 attempts per minute per IP**, counted in Redis so all three instances share one budget. The sixth attempt gets a `429` with a `RateLimit-Policy: 5;w=60` header.\n\n' +
        "```ts\nconst loginLimiter = rateLimit({\n  windowMs: 60_000,\n  limit: 5,\n  store: new RedisStore({ sendCommand: (...args) => redis.sendCommand(args) }),\n})\n\nrouter.post('/login', loginLimiter, requireCsrf, login)\n```\n\n" +
        'The limiter runs **before** the CSRF check, so a flood of bad tokens is counted too. All **23** auth tests pass, including the new 429 case. Want the same limit on `/refresh`?',
      at: t(31),
    },
    { kind: 'turn', id: 'r1', costUsd: 0.47, durationMs: 34_000, error: null },
  ])

  t = clock(21 * MIN)
  save('p2', [
    {
      kind: 'user',
      id: 'u1',
      text: 'The settings page flashes white for a moment before going dark. Why, and can you fix it?',
      images: 0,
      at: t(0),
    },
    tool(
      't1',
      'Grep',
      'search',
      '"useTheme" in src',
      'Found 6 matches in 4 files',
      null,
      t(3),
      t(4),
    ),
    tool('t2', 'Read', 'read', 'src/app/providers.tsx', 'Read 42 lines', null, t(4), t(5)),
    tool('t3', 'Read', 'read', 'src/app/layout.tsx', 'Read 11 lines', null, t(5), t(6)),
    {
      kind: 'assistant',
      id: 'a1',
      text: 'Found it: the theme is read from `localStorage` inside a `useEffect`, which only runs **after** the first paint, so the page paints with the default light theme first. A tiny inline script in `<head>` can set it before anything is drawn.',
      at: t(8),
    },
    tool(
      't4',
      'Edit',
      'edit',
      'src/app/layout.tsx',
      'Updated src/app/layout.tsx',
      diff('src/app/layout.tsx', LAYOUT_BEFORE, LAYOUT_AFTER),
      t(10),
      t(11),
    ),
    tool(
      't5',
      'Bash',
      'shell',
      'Type-check and build',
      '✓ Compiled successfully in 6.8s',
      sh('pnpm tsc --noEmit && pnpm next build'),
      t(12),
      t(24),
    ),
    {
      kind: 'assistant',
      id: 'a2',
      text: 'Fixed. The theme is now applied by an inline script before React hydrates, so the first paint is already dark. `suppressHydrationWarning` on `<html>` keeps React quiet about the attribute it did not set.',
      at: t(26),
    },
    { kind: 'turn', id: 'r1', costUsd: 0.19, durationMs: 27_000, error: null },
  ])

  t = clock(54 * MIN)
  save('p3', [
    {
      kind: 'user',
      id: 'u1',
      text: 'Move staging from the n1 pool to n2-standard-8 nodes without downtime',
      images: 0,
      at: t(0),
    },
    tool('t1', 'Read', 'read', 'terraform/staging/nodes.tf', 'Read 10 lines', null, t(2), t(3)),
    tool(
      't2',
      'Edit',
      'edit',
      'terraform/staging/nodes.tf',
      'Updated terraform/staging/nodes.tf',
      diff('terraform/staging/nodes.tf', TF_BEFORE, TF_AFTER),
      t(5),
      t(6),
    ),
    tool(
      't3',
      'Bash',
      'shell',
      'Plan the staging change',
      'Plan: 1 to add, 0 to change, 1 to destroy.\n\nSaved the plan to: staging.plan',
      sh('terraform -chdir=terraform/staging plan -out=staging.plan'),
      t(7),
      t(31),
    ),
    {
      kind: 'assistant',
      id: 'a1',
      text:
        'The plan creates the new pool **before** destroying the old one (`create_before_destroy`), so pods can move over first:\n\n' +
        '| | before | after |\n| --- | --- | --- |\n| pool | staging-n1 | staging-n2 |\n| machine | n1-standard-4 | n2-standard-8 |\n| nodes | 3 | 3 |\n\n' +
        'Next: `kubectl drain` the n1 nodes once n2 is ready, then `terraform apply staging.plan`.',
      at: t(33),
    },
    { kind: 'turn', id: 'r1', costUsd: 0.23, durationMs: 35_000, error: null },
  ])

  t = clock(12 * MIN)
  save('p4', [
    {
      kind: 'user',
      id: 'u1',
      text: 'Write tests for the offline sync queue: retries, ordering after reconnect, and conflicts',
      images: 0,
      at: t(0),
    },
    tool(
      't1',
      'TodoWrite',
      'todo',
      'Plan',
      'Updated',
      {
        type: 'todos',
        items: [
          { text: 'Read the queue and its retry logic', status: 'done' },
          { text: 'Cover retry with backoff', status: 'done' },
          { text: 'Cover ordering after a reconnect', status: 'done' },
          { text: 'Cover server-side conflicts', status: 'done' },
          { text: 'Run the suite', status: 'done' },
        ],
      },
      t(2),
      t(2),
    ),
    tool('t2', 'Read', 'read', 'lib/sync/queue.dart', 'Read 96 lines', null, t(3), t(4)),
    tool('t3', 'Read', 'read', 'lib/sync/backoff.dart', 'Read 31 lines', null, t(4), t(5)),
    tool('t4', 'Write', 'edit', 'test/sync/queue_test.dart', 'Wrote 148 lines', null, t(7), t(8)),
    tool(
      't5',
      'Bash',
      'shell',
      'Run the sync tests',
      '00:03 +11: All tests passed!',
      sh('flutter test test/sync'),
      t(9),
      t(21),
    ),
    {
      kind: 'assistant',
      id: 'a1',
      text: 'Added **11 tests** in `test/sync/queue_test.dart`:\n\n1. retry with exponential backoff, capped at 30 s\n2. order kept after a reconnect, even with retries in flight\n3. conflicts: the server copy wins when it changed first\n\nAll 11 pass in 3 s.',
      at: t(23),
    },
    { kind: 'turn', id: 'r1', costUsd: 0.21, durationMs: 24_000, error: null },
  ])

  t = clock(3 * HOUR)
  save('d1', [
    {
      kind: 'user',
      id: 'u1',
      text: 'Plan the API reference pages for the docs site',
      images: 0,
      at: t(0),
    },
    {
      kind: 'assistant',
      id: 'a1',
      text: 'One page per resource (Orders, Customers, Webhooks), generated from the OpenAPI spec, with a hand-written guide on top of each.',
      at: t(9),
    },
    { kind: 'turn', id: 'r1', costUsd: 0.06, durationMs: 9000, error: null },
  ])
}

/** A month of chat usage and the claude accounts' limits (userData/usage.json). */
function stageUsage(userData) {
  const day = (ms) => {
    const d = new Date(ms)
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  }
  const chats = [
    ['a-work', 'ws-shop', 'p1', 'Rate-limit /login'],
    ['a-work', 'ws-shop', 'h1', 'Fix slow GET /orders'],
    ['a-personal', 'ws-shop', 'p2', 'Settings page flashes on load'],
    ['a-acme', 'ws-shop', 'p3', 'Move staging to the n2 pool'],
    ['a-work', 'ws-shop', 'p4', 'Tests for the offline sync queue'],
    ['a-personal', 'ws-docs', 'd1', 'Plan the API reference pages'],
  ]
  // The busiest chats cost the most.
  const WEIGHT = [2.4, 1.9, 1.3, 1.6, 1.1, 0.5]
  const buckets = []
  for (let d = 29; d >= 0; d--) {
    const weekday = new Date(NOW - d * DAY).getDay()
    const weekend = weekday === 0 || weekday === 6
    for (const [n, [accountId, workspaceId, paneId, title]] of chats.entries()) {
      // An uneven month: busier midweek, quiet weekends, some chats rest on some days.
      if ((d + n * 3) % 5 === 0 || (weekend && n % 2 === 0)) continue
      const w = 0.3 + ((d * 7 + n * 5) % 11) / 12
      const cost = Number(((weekend ? 0.35 : 1) * (0.3 + w * WEIGHT[n])).toFixed(4))
      buckets.push({
        day: day(NOW - d * DAY),
        accountId,
        workspaceId,
        paneId,
        title,
        costUsd: cost,
        input: Math.round(cost * 900),
        output: Math.round(cost * 21_000),
        cacheRead: Math.round(cost * 520_000),
        cacheWrite: Math.round(cost * 40_000),
        turns: Math.max(1, Math.round(w * 14)),
      })
    }
  }
  const win = (u, h) => ({ utilization: u, resetsAt: NOW + h * HOUR })
  fs.writeFileSync(
    path.join(userData, 'usage.json'),
    JSON.stringify({
      buckets,
      limits: {
        'a-work': { fiveHour: win(0.42, 2.3), sevenDay: win(0.58, 76), at: NOW - 2 * MIN },
        'a-acme': { fiveHour: win(0.83, 0.6), sevenDay: win(0.71, 118), at: NOW - 5 * MIN },
        'a-personal': { fiveHour: win(0.17, 3.9), sevenDay: win(0.34, 52), at: NOW - 9 * MIN },
      },
    }),
  )
}

/** Every agent CLI the app knows on the scratch PATH, all pointing at the demo script. */
function fakeBin(tmp) {
  const bin = path.join(tmp, 'bin')
  fs.mkdirSync(bin)
  const agent = path.join(bin, 'agent')
  fs.copyFileSync(path.join(__dirname, 'demo-agent.sh'), agent)
  fs.chmodSync(agent, 0o755)
  for (const name of ['claude', 'gemini', 'agy', 'codex', 'opencode', 'cursor-agent', 'copilot'])
    fs.symlinkSync('agent', path.join(bin, name))
  return bin
}

/** The pty host this run started: found by our scratch user-data dir in its environment. */
function stopOurHost(userData) {
  for (const pid of fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
    let environ
    try {
      environ = fs.readFileSync(`/proc/${pid}/environ`, 'latin1').split('\0')
    } catch {
      continue
    }
    if (!environ.includes(`WRAITHGRID_USER_DATA_DIR=${userData}`)) continue
    try {
      process.kill(Number(pid), 'SIGTERM')
      console.log(`stopped ${pid} (${fs.readFileSync(`/proc/${pid}/comm`, 'utf8').trim()})`)
    } catch {
      // Already gone.
    }
  }
}

;(async () => {
  if (process.platform === 'linux' && process.env.WAYLAND_DISPLAY)
    throw new Error('Unset WAYLAND_DISPLAY (run under xvfb-run), or the window opens on screen.')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wraithgrid-shots-'))
  const home = path.join(tmp, 'home')
  const userData = path.join(tmp, 'userdata')
  setup(home, userData)
  // A clean environment: nothing of the caller's agents, panes or real Wraithgrid gets in.
  const keep = ['DISPLAY', 'XAUTHORITY', 'TZ']
  const env = Object.fromEntries(keep.filter((k) => process.env[k]).map((k) => [k, process.env[k]]))
  const app = await electron.launch({
    // The app folder (its package.json main), so the app reports its own version.
    args: [APP, `--window-size=${W},${H}`],
    env: {
      ...env,
      HOME: home,
      // TERM set: skip the login-shell PATH probe, so only the demo CLIs are found.
      TERM: 'xterm-256color',
      SHELL: '/bin/bash',
      LANG: 'en_US.UTF-8',
      PATH: `${fakeBin(tmp)}:/usr/bin:/bin`,
      XDG_SESSION_TYPE: 'x11',
      GDK_BACKEND: 'x11',
      WRAITHGRID_USER_DATA_DIR: userData,
      WRAITHGRID_SERVER_URL: 'http://127.0.0.1:9',
    },
  })
  const win = await app.firstWindow()
  win.on('console', (m) => {
    // The CSP note about [::1] frame sources is the app's own and harmless.
    if (m.type() === 'error' && !m.text().includes('Content Security Policy'))
      console.log(`renderer: ${m.text()}`)
  })
  const failed = []
  const pause = (ms) => win.waitForTimeout(ms)
  const step = async (name, fn) => {
    if (ONLY && !ONLY.has(name)) return
    try {
      await fn()
      await win.screenshot({ path: path.join(OUT, `${name}.png`) })
      console.log(`✓ ${name}`)
    } catch (e) {
      failed.push(name)
      console.log(`✗ ${name}: ${e.message.split('\n')[0]}`)
      await win.screenshot({ path: path.join(tmp, `${name}-failed.png`) }).catch(() => {})
      await win.keyboard.press('Escape').catch(() => {})
    }
  }
  try {
    await win.setViewportSize({ width: W, height: H })
    await win.waitForSelector('section.pane')
    const side = win.getByRole('complementary', { name: 'Sidebar' })
    // Other projects' panes stay mounted, hidden: count the ones on screen.
    const pane = (n) => win.locator('section.pane:visible').nth(n)
    // Long enough for the chats to load and the git chips to poll.
    await pause(4000)

    // The hero: four chats, one of them still at work (demo-agent.sh's "flaky" turn).
    await step('grid-dark', async () => {
      const box = pane(3).getByLabel('Message', { exact: true })
      await box.click()
      await box.fill('The full suite has one flaky test now. Find it and fix it')
      await box.press('Enter')
      await pane(3).getByText('Run the sync tests 20 times').waitFor({ timeout: 20_000 })
      await pane(0).locator('.ph-title').click()
      await pause(1500)
    })

    // The Changes panel beside the grid, for the focused chat's repo.
    await step('diff', async () => {
      await pane(0).locator('.ph-title').click()
      await win.keyboard.press('Control+Shift+D')
      await pause(1500)
    })
    if (!ONLY || ONLY.has('diff')) {
      await win.keyboard.press('Control+Shift+D')
      await pause(400)
    }

    await step('palette', async () => {
      await win.keyboard.press('Control+Shift+P')
      await win.getByRole('textbox', { name: 'Search' }).fill(process.env.PALETTE_QUERY ?? '')
      await pause(600)
    })
    await win.keyboard.press('Escape')
    await pause(300)

    // One chat, zoomed, its run of steps opened on the timeline; then the / menu over it.
    await step('chat', async () => {
      await pane(0).locator('.ph-title').click()
      await win.keyboard.press('Control+Shift+Z')
      await pause(600)
      await pane(0).locator('.ct-run').first().click()
      await pause(800)
      const jump = pane(0).getByRole('button', { name: 'Jump to latest' })
      if (await jump.isVisible()) await jump.click()
      await pause(800)
    })
    await step('slash', async () => {
      if (ONLY && !ONLY.has('chat')) {
        await pane(0).locator('.ph-title').click()
        await win.keyboard.press('Control+Shift+Z')
      }
      const box = pane(0).getByLabel('Message', { exact: true })
      await box.click()
      await box.fill('/')
      await box.pressSequentially('re')
      await pause(600)
    })
    if (!ONLY || ONLY.has('chat') || ONLY.has('slash')) {
      await pane(0).getByLabel('Message', { exact: true }).fill('')
      await win.keyboard.press('Escape')
      await win.locator('header.top .btn.pri', { hasText: 'Back to grid' }).click()
      await pause(400)
    }

    await step('usage', async () => {
      await side
        .getByRole('button', { name: /^Usage/ })
        .first()
        .click()
      await win.locator('.u-page').getByRole('radio', { name: '30 days' }).click()
      await win.getByRole('group', { name: 'Account client-acme' }).evaluate((el) => {
        el.scrollIntoView({ block: 'start' })
        let box = el.parentElement
        while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement
        box?.scrollBy(0, -28)
      })
      await pause(1000)
    })

    await step('scheduled', async () => {
      await side.getByRole('button', { name: 'Scheduled' }).click()
      await win.getByRole('list', { name: 'Scheduled jobs' }).waitFor()
      await pause(800)
    })

    await step('accounts', async () => {
      await side.getByRole('button', { name: /Account menu/ }).click()
      await win.getByRole('menuitem', { name: /^Manage accounts/ }).click()
      await pause(800)
    })

    await step('mods', async () => {
      await win.getByRole('button', { name: 'More' }).click()
      await win.getByRole('menuitem', { name: 'Mods' }).click()
      await win.getByRole('heading', { name: 'Mods', level: 1 }).waitFor()
      await win.getByText('most installed first').waitFor()
      await pause(1000)
    })

    const appearance = async () => {
      await win.getByRole('button', { name: 'More' }).click()
      await win.getByRole('menuitem', { name: 'Settings' }).click()
      await win.getByRole('tab', { name: 'Appearance' }).click()
    }
    await step('settings', async () => {
      await appearance()
      await pause(800)
    })

    await step('grid-light', async () => {
      if (ONLY && !ONLY.has('settings')) await appearance()
      await win.getByRole('radio', { name: 'Daylight' }).click()
      await win.locator('header.top .btn.gh').first().click()
      await pane(0).waitFor()
      await pane(1).locator('.ph-title').click()
      await pause(2500)
    })

    // Back to the dark theme for the last one, which opens a new chat.
    if (!ONLY || ONLY.has('grid-light')) {
      await appearance()
      await win.getByRole('radio', { name: 'Wraith' }).click()
      await win.locator('header.top .btn.gh').first().click()
      await pause(800)
    }

    // A new chat's first screen, in a project with work in progress and earlier chats.
    await step('new-pane', async () => {
      await side.locator('.ws-row', { hasText: 'wasm-image' }).click()
      await pause(500)
      await win.keyboard.press('Control+Shift+N')
      await win.getByRole('button', { name: 'Start chat' }).waitFor()
      await pause(500)
      if (process.env.KEEP_TMP)
        await win.screenshot({ path: path.join(tmp, 'new-chat-dialog.png') })
      await win.getByRole('button', { name: 'Start chat' }).click()
      await win.locator('.fs-rows .fs-r').first().waitFor()
      await win.mouse.move(W - 40, H - 40)
      await pause(1500)
    })
  } finally {
    await app.close().catch(() => {})
    stopOurHost(userData)
    if (process.env.KEEP_TMP) console.log(`kept ${tmp}`)
    else fs.rmSync(tmp, { recursive: true, force: true })
  }
  if (failed.length) {
    console.error(`failed: ${failed.join(', ')}`)
    process.exit(1)
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
