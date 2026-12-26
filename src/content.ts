/** Page copy and data. Product facts come from the app's README, docs/GUIDE.md and
 * docs/WHATS-NEW.md; don't invent others. */
import type { ProviderId } from './components/ProviderMark'
import type { PageId } from './lib/pages'
import type { Platform, Release } from './lib/release'
import type { SectionId } from './lib/sections'

/** The page's sections in order, for the sidebar. `null` is the top of the page. */
export const SECTIONS: readonly { id: SectionId | null; label: string }[] = [
  { id: null, label: 'Overview' },
  { id: 'how', label: 'How it works' },
  { id: 'agents', label: 'Agents' },
  { id: 'features', label: 'Features' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'install', label: 'Install' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'faq', label: 'Questions' },
]

/* ---------- Screenshots (scripts/assets.mjs): one file per theme, twice the pixels ---------- */

export const SHOT_WIDTH = 2880
export const SHOT_HEIGHT = 1800

export type ScreenName = 'chat' | 'grid' | 'changes' | 'usage' | 'accounts' | 'new-pane'

export interface Screen {
  name: ScreenName
  /** The tab over the picture. */
  tab: string
  caption: string
  alt: string
}

export const SCREENS: readonly Screen[] = [
  {
    name: 'chat',
    tab: 'Chats',
    caption:
      'Two chats in one project, each under its own account. The left one has finished; the right one waits for a yes before it pushes.',
    alt: 'Beekumi with two chats side by side. On the left Claude Code explains and fixes a slow orders endpoint, with a table of queries before and after. On the right it has run the tests and asks to run git push, with Allow and Deny. The sidebar lists the project and its chats; the line at the bottom shows how much of each account’s limits is used.',
  },
  {
    name: 'grid',
    tab: 'Terminals',
    caption:
      'The same agents in their own terminal screens: Claude Code twice, Codex and Gemini CLI, in four folders.',
    alt: 'Four terminals in a two by two grid: Claude Code running tests, Codex after fixing a theme flash, Claude Code under a client account asking to run terraform plan, and Gemini CLI after writing tests. The sidebar marks which one is working and which one needs you.',
  },
  {
    name: 'changes',
    tab: 'Changes',
    caption:
      'What changed in the folder, next to the chat that changed it. Tick files, write a message, commit, push, open a pull request.',
    alt: 'The tool panel open on Changes beside two chats: two changed files as a colored diff, each with a checkbox, a commit message box and buttons for commit, push, pull and pull request.',
  },
  {
    name: 'usage',
    tab: 'Usage',
    caption:
      'Every account’s limits and reset times, then what the chats used, by account and model.',
    alt: 'The Usage page: three Claude accounts with their 5-hour and weekly limits as bars, one at 86 percent in amber, then totals for seven days in cost, turns and tokens, and a table per account.',
  },
  {
    name: 'accounts',
    tab: 'Accounts',
    caption: 'All signed in at the same time. Folders keep work and client accounts together.',
    alt: 'The Accounts page: a table of three Claude Code accounts, one Codex and one Gemini CLI account, all signed in, two of them in a folder called Work.',
  },
  {
    name: 'new-pane',
    tab: 'New chat',
    caption:
      'Pick an account and a folder. Give the agent its own branch when others work there too.',
    alt: 'The New chat dialog: a list of accounts with the provider of each, the project folder with its branch, and a choice between working in the folder itself or on its own branch.',
  },
]

/** Close-ups cut from the screens. Sizes are the files' own, at twice the pixels. */
export interface Closeup {
  name: 'approval' | 'diff' | 'limits'
  width: number
  height: number
  alt: string
}

/* ---------- What it is ---------- */

export const INTRO: readonly string[] = [
  'Claude Code, Codex, Gemini CLI and the others are command-line tools. Each gives you one login, one terminal and one task at a time. That is fine until you have a work account and a private one, or three things to get done this afternoon.',
  'Beekumi gives every one of them a place in a single window. You pick an account and a project folder, and the agent starts there, as a chat you read or as the terminal you know. Start as many as you need. The sidebar tells you which are working, which are done and which are waiting for you.',
  'It does not replace the tools or stand between you and them. Beekumi starts the command you installed, signed in as you already are.',
]

export const REASONS: readonly { title: string; body: string }[] = [
  {
    title: 'You have more than one account',
    body: 'Work, private and client logins stay signed in next to each other. When one reaches its limit, the conversation can go on under another.',
  },
  {
    title: 'You have more than one task',
    body: 'Agents work in parallel, each on a branch and in a folder of its own if you like, so they never edit the same file.',
  },
  {
    title: 'You want to see what they do',
    body: 'Read answers, diffs and requests for approval as text you can follow, and look at every change before it is committed.',
  },
]

/* ---------- Agents ---------- */

export interface Agent {
  id: ProviderId
  name: string
  command: string
  /** Can it ask before a tool runs, in a chat? */
  approvals: string
  /** Does each account keep its own sign-in? */
  signIn: string
}

export const AGENTS: readonly Agent[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    command: 'claude',
    approvals: 'Asks you',
    signIn: 'One per account',
  },
  {
    id: 'codex',
    name: 'Codex',
    command: 'codex',
    approvals: 'Asks you',
    signIn: 'One per account ¹',
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    command: 'gemini',
    approvals: 'Asks you',
    signIn: 'One per account',
  },
  {
    id: 'qwen',
    name: 'Qwen Code',
    command: 'qwen',
    approvals: 'Asks you',
    signIn: 'One per account',
  },
  {
    id: 'copilot',
    name: 'Copilot CLI',
    command: 'copilot',
    approvals: 'Asks you',
    signIn: 'One per account ¹',
  },
  {
    id: 'cursor',
    name: 'Cursor Agent',
    command: 'cursor-agent',
    approvals: 'Asks you ²',
    signIn: 'One per account ¹',
  },
  {
    id: 'opencode',
    name: 'opencode',
    command: 'opencode',
    approvals: 'Asks you',
    signIn: 'One per computer',
  },
  {
    id: 'agy',
    name: 'Antigravity CLI',
    command: 'agy',
    approvals: 'Skips, then asks ³',
    signIn: 'One per computer',
  },
]

export const AGENT_NOTES: readonly string[] = [
  'Unless the tool keeps its sign-in in the system keyring. Then its accounts share it.',
  'Opens as a terminal. Settings → Agent CLIs turns on chats for it.',
  'Antigravity cannot ask in the middle of a chat. It skips the step, and a card lets you allow exactly that and try again.',
]

/* ---------- Features ---------- */

export interface Feature {
  title: string
  body: string
}

export interface FeatureGroup {
  id: string
  title: string
  body: string
  closeup?: Closeup
  features: readonly Feature[]
  /** The docs page with the details: slug and link text. */
  docs: { slug: string; label: string }
}

export const FEATURE_GROUPS: readonly FeatureGroup[] = [
  {
    id: 'chats',
    title: 'Chats and terminals',
    body: 'Read an agent as a conversation, or use its own screen. Both can sit side by side in one project.',
    closeup: {
      name: 'approval',
      width: 1090,
      height: 440,
      alt: 'A request for approval in a chat: Allow Bash? Push feat/dark-mode, the command git push -u origin feat/dark-mode, and the buttons Allow and Deny.',
    },
    features: [
      {
        title: 'Approvals',
        body: 'When an agent wants to run something, you see the exact command and choose Allow, Always allow or Deny.',
      },
      {
        title: 'Model, effort and mode',
        body: 'Change them under the message box, also in the middle of a conversation. The list comes from the tool, so you see what your account has.',
      },
      {
        title: 'Tabs and splits',
        body: 'Every place in the grid holds several chats and terminals as tabs. Drag one to a side to split it, or into a window of its own.',
      },
      {
        title: 'Search every chat',
        body: 'Find what was said in any conversation, in all projects.',
      },
      {
        title: 'Rewind and fork',
        body: 'Go back to an earlier message with the files as they were, or start a second chat from there.',
      },
      {
        title: 'Voice typing',
        body: 'Speak instead of typing. The speech model runs on your computer.',
      },
    ],
    docs: { slug: 'chat', label: 'More about chats' },
  },
  {
    id: 'git',
    title: 'Git beside the chat',
    body: 'The work ends in a commit, so the diff, the history and the pull request are one keystroke away.',
    closeup: {
      name: 'diff',
      width: 848,
      height: 668,
      alt: 'A diff of orders.ts in the Changes panel: a loop with one query per order removed in red, one query for all items added in green.',
    },
    features: [
      {
        title: 'A branch for each agent',
        body: 'Start a chat on a new branch and it gets its own checkout of the project, a git worktree.',
      },
      {
        title: 'Comments on lines',
        body: 'Write on the lines of a diff and send all your comments to the agent in one message.',
      },
      {
        title: 'Pull requests',
        body: 'See checks and reviews, send what failed to an agent, answer threads and merge, without leaving the window.',
      },
      {
        title: 'Commit messages',
        body: 'Write your own, or let an agent draft one from the diff. Files that may hold secrets are left out.',
      },
    ],
    docs: { slug: 'git', label: 'More about git' },
  },
  {
    id: 'usage',
    title: 'Accounts and limits',
    body: 'Know how much is left before you start something long.',
    closeup: {
      name: 'limits',
      width: 1720,
      height: 716,
      alt: 'The limits table: account work at 38 percent of 5 hours and 61 percent of the week, client-acme at 12 and 29, personal at 86 in amber and 47, each with its reset time. Codex shows after its next turn; Gemini CLI does not report limits.',
    },
    features: [
      {
        title: 'Continue as another account',
        body: 'At a limit, a Claude or Codex chat offers to go on under your next account with the whole conversation. You can also do it by hand, to another tool too.',
      },
      {
        title: 'What it costs',
        body: 'Cost, turns and tokens by day, project, account and model, at API prices. On a subscription you pay your plan, not this.',
      },
      {
        title: 'One set of instructions',
        body: 'All accounts of a tool can share one CLAUDE.md or AGENTS.md, with the same skills. Logins and history stay apart.',
      },
    ],
    docs: { slug: 'usage', label: 'More about usage' },
  },
  {
    id: 'away',
    title: 'While you are away',
    body: 'Agents do not need you to watch.',
    features: [
      {
        title: 'They keep running',
        body: 'Close the window in the middle of an answer. The agent finishes, and the whole answer is there when you come back.',
      },
      {
        title: 'Scheduled chats',
        body: 'Start one at a time you choose, when a limit resets, or when a pull request opens, a check fails or an issue gets a label.',
      },
      {
        title: 'From a browser',
        body: 'Pair a browser once and carry on with the chats on your computer. Messages are end-to-end encrypted.',
      },
      {
        title: 'Telegram and Slack',
        body: 'Write to a bot of your own and a chat on your computer answers. Only people you allow are heard. These messages pass through Telegram’s or Slack’s servers.',
      },
    ],
    docs: { slug: 'away', label: 'More about working away' },
  },
  {
    id: 'teams',
    title: 'Several agents on one goal',
    body: 'For work that is too big for one conversation.',
    features: [
      {
        title: 'A team with a coordinator',
        body: 'You give the goal. A coordinator shares it out between your agents, each on its own branch, and you approve every merge.',
      },
      {
        title: 'Race',
        body: 'Send one prompt to several agents or models, compare their diffs and keep the best.',
      },
      {
        title: 'From an issue',
        body: 'Start a chat from a GitHub, Linear or Jira issue, on a branch named after it.',
      },
      {
        title: 'Preview',
        body: 'See the app an agent builds beside the chat, and let the agent try it while you look on.',
      },
    ],
    docs: { slug: 'teams', label: 'More about teams' },
  },
  {
    id: 'extend',
    title: 'Make it yours',
    body: 'Change how it looks, add to it, or drive it from a script.',
    features: [
      {
        title: 'Plugins',
        body: 'Add commands, panels and themes. Each runs in a sandbox, asks before it reads a chat or a file, and can never reach your accounts.',
      },
      {
        title: 'Themes',
        body: 'Thirteen built in, light and dark, and an editor to make your own.',
      },
      {
        title: 'Command line',
        body: 'List, start, prompt and wait for chats and terminals from any shell, or from an agent.',
      },
      {
        title: 'Other computers',
        body: 'Run a project’s agents on a server over your own ssh. They go on when the connection drops.',
      },
      {
        title: 'MCP servers',
        body: 'Add them once, for the accounts you choose.',
      },
      {
        title: 'Your language',
        body: 'The interface speaks 11 languages. Khmer, Brazilian Portuguese and Indonesian are complete and in beta.',
      },
    ],
    docs: { slug: 'extend', label: 'More about extending it' },
  },
]

/** Every feature, for the search engines' description of the app. */
export const FEATURES: readonly Feature[] = FEATURE_GROUPS.flatMap((g) => g.features)

/* ---------- Privacy, and what it does not do ---------- */

export const PRIVACY: readonly Feature[] = [
  {
    title: 'Your code',
    body: 'Prompts, code and terminal output go only where the agent you run sends them. We never see any of it.',
  },
  {
    title: 'Your logins',
    body: 'Each tool signs in by itself and keeps its login in its own folder. Beekumi does not read, copy or proxy it.',
  },
  {
    title: 'Your Beekumi account',
    body: 'You sign in once; after that the app opens offline too. It sends usage counts, such as hours open and which features were used. You can turn that off in Settings → Data and storage.',
  },
  {
    title: 'The network',
    body: 'Agents in the background listen on a local socket only you can open. There is no network port.',
  },
  {
    title: 'The source',
    body: 'All of the app is open source under the MIT license, so you can check every line above.',
  },
]

export const LIMITS: readonly string[] = [
  'The macOS app is not notarized and the Windows installer is not signed yet, so both systems warn you the first time.',
  'Computer use, where an agent works in another app, is an experiment and only runs on Linux with X11.',
  'Only some tools report their limits. For the others, Usage shows what the chats used.',
  'It comes with no model of its own. You need at least one of the tools above and its account.',
]

/* ---------- Shortcuts ---------- */

export const SHORTCUTS: readonly { action: string; keys: readonly string[] }[] = [
  { action: 'New chat', keys: ['Ctrl', 'Shift', 'N'] },
  { action: 'Search panes and commands', keys: ['Ctrl', 'Shift', 'P'] },
  { action: 'Search every chat', keys: ['Ctrl', 'Shift', 'H'] },
  { action: 'Changes, files and pull request', keys: ['Ctrl', 'Shift', 'D'] },
  { action: 'Close a tab', keys: ['Ctrl', 'Shift', 'W'] },
  { action: 'One pane on the whole window', keys: ['Ctrl', 'Shift', 'Z'] },
  { action: 'Move to the next pane', keys: ['Ctrl', 'Alt', 'Arrow'] },
  { action: 'Switch project', keys: ['Ctrl', 'Shift', '1…9'] },
  { action: 'Next chat mode', keys: ['Shift', 'Tab'] },
  { action: 'Skills and commands', keys: ['/'] },
  { action: 'Paste a screenshot', keys: ['Ctrl', 'V'] },
  { action: 'All shortcuts', keys: ['Ctrl', 'Shift', '/'] },
]

/* ---------- Questions ---------- */

export interface Faq {
  q: string
  a: string
}

export const FAQS: readonly Faq[] = [
  {
    q: 'Is Beekumi made by Anthropic, OpenAI or Google?',
    a: 'No. It is an independent open source project. It runs their official command-line tools as they are.',
  },
  {
    q: 'Was this called Wraithgrid?',
    a: 'Yes, until December 2026. It is the same app under a new name. An installed Wraithgrid updates itself to Beekumi and keeps your projects, chats, accounts and settings. The download address still has the old name for now.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, and open source under the MIT license. You pay only for the agents you use, to the companies that make them.',
  },
  {
    q: 'Do I need a Beekumi account?',
    a: 'Yes, a free one. You sign in the first time you open the app; after that it opens offline too. It is separate from your Claude, Codex and other accounts, which stay on your computer.',
  },
  {
    q: 'Can Beekumi see my code or my logins?',
    a: 'No. The tools run on your computer and talk to their own servers. Beekumi points each one at its account’s folder and starts it. The only thing it ever moves is one conversation, when you ask to continue it as another account.',
  },
  {
    q: 'Can I use two Claude accounts at the same time?',
    a: 'Yes, as many as you have. Every account gets its own folder with its own sign-in, settings and history, and all of them can work at once. Check that the terms of your plan allow what you have in mind.',
  },
  {
    q: 'What happens when an account reaches its limit?',
    a: 'A Claude or Codex chat asks whether to go on under your next account of the same tool, with the whole conversation. In Settings you can make that automatic or turn it off. You can also queue a message for the moment the limit resets.',
  },
  {
    q: 'What happens when I close the window?',
    a: 'Beekumi asks. Keep the agents running and they finish their work in the background, with an icon in the tray; or stop them. Either way your chats and your layout are there the next time.',
  },
  {
    q: 'Can I use it from my phone or another computer?',
    a: 'Yes, in a browser. Sign in to the web app with your Beekumi account and pair that browser once from Settings → Web access. The chats still run on your computer, so Beekumi has to be open there. Messages are end-to-end encrypted, and approvals stay on the computer unless you allow them from the web.',
  },
  {
    q: 'Does it update itself?',
    a: 'Yes, on Windows, macOS and Linux. It tells you when there is a new version, and you choose when to install it.',
  },
]

export interface InstallTab {
  id: Platform
  label: string
  /** Shown on the download button and in the fallback command, when the real file is unknown. */
  filePattern: string
  command: ((file: string) => string) | null
  requirement: string
}

export const INSTALL_TABS: readonly InstallTab[] = [
  {
    id: 'windows',
    label: 'Windows',
    filePattern: '*-Setup-*-x64.exe',
    command: null,
    requirement: 'Windows 10 (1809) or newer, x64.',
  },
  {
    id: 'macArm',
    label: 'macOS',
    filePattern: '*-mac-arm64.dmg',
    command: null,
    requirement: 'macOS 12 or newer, on Apple silicon (M1 or newer).',
  },
  {
    id: 'deb',
    label: 'Ubuntu · Debian',
    filePattern: '*-amd64.deb',
    command: (f) => `sudo apt install ./${f}`,
    requirement: 'Ubuntu 22.04, Debian 12 or newer, x64.',
  },
  {
    id: 'rpm',
    label: 'Fedora',
    filePattern: '*-x86_64.rpm',
    command: (f) => `sudo dnf install ./${f}`,
    requirement: 'Fedora, x64.',
  },
  {
    id: 'pacman',
    label: 'Arch',
    filePattern: '*-x64.pacman',
    command: (f) => `sudo pacman -U ./${f}`,
    requirement: 'Arch Linux, x64.',
  },
  {
    id: 'appimage',
    label: 'AppImage',
    filePattern: '*-x86_64.AppImage',
    command: (f) => `chmod +x ${f} && ./${f}`,
    requirement: 'Any x64 Linux distro.',
  },
]

/** The real filename when the release is known, else a shell glob that matches it. */
export function installFile(tab: InstallTab, release: Release | null): string {
  return release?.assets[tab.id]?.name ?? tab.filePattern
}

export const VERIFY_COMMAND = 'sha256sum -c SHA256SUMS.txt --ignore-missing'

/** scripts/install.sh in the app repo (since v1.9): picks the package, checks SHA256SUMS. */
export const INSTALL_SCRIPT =
  'curl -fsSL https://raw.githubusercontent.com/cachewraith/wraithgrid/main/scripts/install.sh | sh'

export interface PageMeta {
  id: PageId
  /** Short name in the nav. */
  nav: string
  title: string
  description: string
}

/** The standalone pages (lib/pages.ts): their nav label, <title> and meta description. */
export const PAGES: readonly PageMeta[] = [
  {
    id: 'changelog',
    nav: 'Changelog',
    title: 'Changelog',
    description:
      'Every version of Beekumi, newest first: what is new and what was fixed. Up to 2.19 the app was called Wraithgrid.',
  },
]

export function pageMeta(id: PageId): PageMeta {
  // A plain string compare: with one page the ids' union has a single member.
  const page = PAGES.find((p) => (p.id as string) === id)
  if (!page) throw new Error(`No page "${id}" in PAGES`)
  return page
}
