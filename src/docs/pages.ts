/**
 * The docs pages. Facts come from the app (README, docs/WHATS-NEW.md, docs/THEMES.md, v2.4.0;
 * Git repositories is v2.5.0); don't add any the app doesn't have. Inline text: `code`, **bold**, [label](/path), ⟦key⟧.
 */
import type { DocPage } from '../lib/docs'
import { THEME_EXAMPLE } from '../lib/app-themes'

export const DOCS: readonly DocPage[] = [
  {
    slug: '',
    nav: 'Getting started',
    title: 'Getting started with Wraithgrid',
    description:
      'Install Wraithgrid, sign in, add an account, open a project and start your first chat with Claude Code, Codex, Gemini CLI or another agent CLI.',
    sections: [
      {
        id: 'install',
        title: 'Install',
        blocks: [
          {
            p: 'Download the installer for Windows, macOS or Linux from the [Install section](/install). On Linux you can also run the one-line installer, which picks the right package and checks its checksum:',
          },
          {
            code: 'curl -fsSL https://raw.githubusercontent.com/cachewraith/wraithgrid/main/scripts/install.sh | sh',
            label: 'Linux',
          },
          {
            p: 'Wraithgrid runs the official agent CLIs, so install at least one of them first: Claude Code (`claude`), Codex, Gemini CLI, Antigravity (`agy`), opencode, Cursor Agent or Copilot CLI. It finds them on your PATH, or you set a path in **Settings → Agents & CLIs**.',
          },
          {
            note: 'The macOS app is not notarized yet: the first launch needs right-click → Open.',
          },
        ],
      },
      {
        id: 'sign-in',
        title: 'Sign in to Wraithgrid',
        blocks: [
          {
            p: 'The first time you open Wraithgrid (since v2.4.0) it asks you to sign in or create a free Wraithgrid account. After that it opens as before, even offline, and your agents keep running while you sign in.',
          },
          {
            list: [
              '**Create an account**: your name, email and a password, then the 6-digit code we email you. Type or paste it into the boxes; it confirms on its own. **Send a new one** if it didn’t arrive.',
              '**Sign in** with your email and password, or **Continue with Google** or **GitHub** when the server offers them (it opens your browser).',
              '**Forgot password**: your email, the code from the email, then a new password. Your other computers are signed out.',
            ],
          },
          {
            p: 'The bottom-left button of the sidebar shows your name and plan; its menu has **Sign out**. **Settings → General** changes your name or password.',
          },
          {
            note: 'Your Wraithgrid account is separate from your agent accounts: Claude, Codex and the rest keep their own logins, on your computer.',
          },
        ],
      },
      {
        id: 'account',
        title: 'Add an account',
        blocks: [
          {
            p: 'An agent account is one login of one CLI, with its own config folder under `~/.wraithgrid/accounts`. Personal, work and client accounts can all be signed in at once.',
          },
          {
            steps: [
              'Open the **Accounts** page and press **Add account**.',
              'Pick the provider, then sign in. To keep a login you already have, reuse the one in `~/.claude` or `~/.codex` (or any folder): nothing is copied. For claude and codex the sign-in runs in a dialog; other CLIs sign in from a terminal the first time a pane starts.',
              'Confirm the name, filled in from your email. Leaving before this step adds nothing.',
            ],
          },
          {
            p: 'The bottom-left menu of the sidebar picks the account new chats use. On the Accounts page, drag a row onto a folder heading to group it; click a row for its name, color, folder and config folder.',
          },
        ],
      },
      {
        id: 'project',
        title: 'Open a project and a chat',
        blocks: [
          {
            steps: [
              'In the sidebar, **+** next to **Projects** opens **New project**: pick the folder (it fills in the name), the account its chats use and the machine it runs on. To start from a repository you don’t have yet, under **Start from** pick **A Git repository** instead ([Git repositories](/docs/git)).',
              'Press **New chat** (⟦Ctrl⟧ ⟦Shift⟧ ⟦N⟧): the project’s account and folder are picked already, so ⟦Enter⟧ starts it. **More options** has **Work on a new branch**, which gives the chat its own git worktree.',
              'Type your request and press ⟦Enter⟧.',
            ],
          },
          {
            p: 'New claude, codex and agy panes open as a chat; other CLIs open as terminals. Click a project in the sidebar for its screen: open chats, and the History of closed ones, with search.',
          },
        ],
      },
      {
        id: 'next',
        title: 'Next',
        blocks: [
          {
            list: [
              '[The chat view](/docs/chat): model, effort, modes, approvals and / commands.',
              '[Git repositories](/docs/git): clone a repository as a project, chat with one from the web app, open one from a link, and the README badge.',
              '[Themes](/docs/themes): the five built-in themes, the editor, community themes, and how to make your own.',
              '[Scheduled chats, teams and preview](/docs/scheduled): chats on a schedule, Send later, a team per project, the web preview.',
              '[Usage](/docs/usage): your plan limits and what chats cost.',
              '[Accounts and mods](/docs/accounts): separate logins, a shared claude setup, mods.',
              '[Terminals, scripts and machines](/docs/terminal): keep agents running, the `wraithgrid` command, ssh.',
              '[Keyboard shortcuts](/docs/shortcuts).',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'chat',
    nav: 'The chat view',
    title: 'The chat view',
    description:
      'Chat with Claude Code, Codex or Antigravity in Wraithgrid: streamed answers, tool cards and approvals, model, effort and permission modes (plan, accept edits, auto), / commands for skills, and history.',
    sections: [
      {
        id: 'how',
        title: 'How it works',
        blocks: [
          {
            p: 'A chat pane runs the official CLI headless (`claude`, `codex` or `agy`), with the pane’s account and folder; for claude also its CLAUDE.md, skills and mods. Your messages sit in an accent-tinted bubble. Answers stream in as formatted text with code blocks you can copy. Commands, file edits (as a diff), searches and task lists show as a quiet timeline of steps that open to show their output.',
          },
          {
            list: [
              'Paste a screenshot with ⟦Ctrl⟧ ⟦V⟧, or attach files with the paperclip or by dropping them (up to 20): images go as images, other files as paths claude reads.',
              'Type `@` to pick a file or folder of the project; ⟦Enter⟧ or ⟦Tab⟧ inserts its path. ⟦↑⟧ and ⟦↓⟧ in an empty box step through the prompts you sent in that chat.',
              'Select text in a message and click **Reply** (⟦Ctrl⟧ ⟦Shift⟧ ⟦R⟧): it is added above the message box as a quote, up to 5. The sent message shows each quote as a card; **Show in chat** scrolls to where it came from.',
              'At a limit, a Claude or Codex chat asks before carrying on as your next account of the same CLI, with the whole conversation: **Switch** or **Stay** (**Settings → Switch account at limit**: Ask first, Automatically or Off). The account button under the message box → **Continue as…** does it by hand, to another CLI too.',
              'The clock button next to Send queues the message for when your limit resets, in an hour, tomorrow morning or at a time you pick: **Send later**.',
              'When Claude asks you something, the chat shows the options to pick, or write your own answer. Several questions come as one card with a tab each; number keys pick an option.',
              'Stop a turn with **Stop** or ⟦Esc⟧. A message sent while one runs waits its turn.',
              'Start over from the pane’s ⋯ menu, or `/new`.',
            ],
          },
          {
            p: 'While the agent thinks or runs a tool, the chat’s own logo pops and turns next to **Thinking** or **Working**, and its row in the sidebar does the same.',
          },
          {
            p: 'When the agent leaves a command or another agent running after its turn, the chat shows **Running in background** with each task and how long it has run, and the pane and sidebar say **in background** until it ends. Closing the chat asks first.',
          },
          {
            note: 'Chat is for Claude Code, Codex and Antigravity; other CLIs open as terminals. Chat agents stop when Wraithgrid quits and carry on the same conversation when it opens again.',
          },
        ],
      },
      {
        id: 'approvals',
        title: 'Approvals',
        blocks: [
          {
            p: 'When the agent wants to run something that needs your OK, a bar appears above the message box with what it will run: **Allow**, **Always allow** (saves the rule the CLI suggests) or **Deny**. The pane header and the sidebar show **needs you** until you answer.',
          },
          {
            note: 'agy can’t ask before a tool in a chat, so it skips what it would need to ask about and says what it skipped and how to allow it. Stop and a new model or mode restart it, and it carries on.',
          },
        ],
      },
      {
        id: 'controls',
        title: 'Model, effort and mode',
        blocks: [
          {
            p: 'Three buttons sit under the message box. The lists come from the CLI itself, so each account shows the models it has.',
          },
          {
            table: {
              head: ['Button', 'What it does'],
              rows: [
                ['Model', 'Switches the model right away, mid-conversation.'],
                [
                  'Effort',
                  'How long the model thinks: Auto, Low, Medium, High, Extra high, Max. Changing it restarts the chat quietly; it carries on.',
                ],
                [
                  'Mode',
                  'How much claude may do without asking. Switches at once, and ⟦Shift⟧ ⟦Tab⟧ steps through the first ones.',
                ],
              ],
            },
          },
          {
            table: {
              head: ['Mode', 'Means'],
              rows: [
                [
                  'Ask before edits',
                  'Asks before it edits files or runs commands (claude’s normal mode).',
                ],
                ['Accept edits', 'Edits files on its own; still asks before commands.'],
                ['Plan', 'Reads and plans only; changes nothing.'],
                [
                  'Auto',
                  'Decides on its own what is safe to run. Shown only for models that support it.',
                ],
                ['Don’t ask', 'Refuses anything that is not already allowed.'],
                [
                  'Full access',
                  'Runs everything without asking. Per chat only, takes a second click, and is never a default.',
                ],
              ],
            },
          },
          {
            p: 'The modes above are claude’s; codex and agy chats list their own. **Settings → Chat** sets the model, effort and mode for new chats.',
          },
        ],
      },
      {
        id: 'slash',
        title: '/ commands and skills',
        blocks: [
          {
            p: 'Type `/` at the start of a message to list what this chat can run: Wraithgrid’s own commands first, then the account’s skills and commands (with the plugin they come from) and claude’s built-in commands. In a Codex chat, `$` suggests its skills too. Keep typing to narrow the list; ⟦↑⟧ ⟦↓⟧ move, ⟦Enter⟧ or ⟦Tab⟧ picks, ⟦Esc⟧ closes.',
          },
          {
            table: {
              head: ['Command', 'Does'],
              rows: [
                ['`/new`', 'Starts a new conversation in this chat (also `/clear`).'],
                ['`/model`, `/effort`, `/mode`', 'Open those menus.'],
                ['`/usage`', 'Opens the Usage screen.'],
              ],
            },
          },
          {
            p: 'Picking a skill puts `/name ` in the box so you can add what it should work on.',
          },
        ],
      },
      {
        id: 'history',
        title: 'Projects and history',
        blocks: [
          {
            p: 'Each project has a screen: click it in the sidebar. **Open** lists its chats with what they are doing; **History** keeps chats you closed (the last 100), with search. Clicking one carries on the conversation where it stopped; the trash button deletes it after asking. A chat is named after its first message until you rename it.',
          },
        ],
      },
    ],
  },
  {
    slug: 'git',
    nav: 'Git repositories',
    title: 'Git repositories',
    description:
      'Clone a Git repository as a Wraithgrid project, chat with one from the web app after you log in (your computer clones it), open one from a wraithgrid://clone link, and add a badge to your README.',
    sections: [
      {
        id: 'clone',
        title: 'Clone from Git',
        blocks: [
          {
            steps: [
              'In the sidebar, **+** next to **Projects** opens **New project**. Under **Start from**, pick **A Git repository**.',
              'Paste the repository’s URL: `https://…`, `ssh://…`, `git@host:owner/repo.git`, or GitHub’s short `owner/repo`. Private repositories use your git credential helper or SSH key.',
              'Type a branch if you want one other than the repository’s default. **Clone into** shows where it lands (a folder named after the repository); **Change** picks another parent folder.',
              'Press **Clone and create**: Wraithgrid clones the repository and makes it a project on this computer, ready for its first chat. If that folder already holds a clone of the same repository, it is used as it is.',
            ],
          },
          { note: 'Cloning from Git needs Wraithgrid v2.5.0 or later.' },
        ],
      },
      {
        id: 'web',
        title: 'Chat with a repo from the browser',
        blocks: [
          {
            p: 'The web app at app.wraithgrid.cachewraith.com works on your own computer: the repository is cloned there and the chat runs there, with your agent accounts. Log in first; nothing is cloned on our servers.',
          },
          {
            steps: [
              '**Log in** at app.wraithgrid.cachewraith.com with your Wraithgrid account (or **Sign up**).',
              'Pair the browser once: in the desktop app, **Settings → General → Web access → Pair a browser**, then **Open in browser**.',
              'In the web app, press **Chat with a repo** at the top of the sidebar.',
              'Enter the repository (`https://…`, `ssh://…`, `git@host:owner/repo.git` or GitHub’s `owner/repo`), a branch if you want one, and your question, then press ⟦Enter⟧.',
              'Your computer clones it into its default folder (**Settings → General → Default working directory**), opens it as a project (or uses the project already on that folder) and starts the chat with your question.',
            ],
          },
          {
            note: 'Wraithgrid has to be open on that computer. Private repositories use the git sign-in or SSH key set up there.',
          },
        ],
      },
      {
        id: 'link',
        title: 'Open a repository from a link',
        blocks: [
          {
            p: 'Wraithgrid opens `wraithgrid://clone` links. Opening one brings up **New project** filled in for that repository, in Git mode. Nothing is cloned until you press **Clone and create**, and when the link has a question, the first chat opens with it in the message box: it is sent only when you press ⟦Enter⟧.',
          },
          {
            code: 'wraithgrid://clone?repo=<URL-encoded git URL>&branch=<optional>&prompt=<optional, URL-encoded question>',
            label: 'Link format',
            prompt: false,
          },
          {
            table: {
              head: ['Parameter', 'What it is'],
              rows: [
                ['`repo`', 'The repository URL, URL-encoded. Required.'],
                ['`branch`', 'The branch to clone. Optional; without it, the default branch.'],
                ['`prompt`', 'A question for the first chat, URL-encoded. Optional.'],
              ],
            },
          },
          {
            code: 'wraithgrid://clone?repo=https%3A%2F%2Fgithub.com%2Fowner%2Frepo.git&prompt=Explain%20how%20authentication%20works%20in%20this%20repo',
            label: 'Example link',
            prompt: false,
          },
        ],
      },
      {
        id: 'badge',
        title: 'A badge for your README',
        blocks: [
          {
            p: 'A badge opens **Chat with a repo** in the web app with your repository filled in: `/chat?view=repo&repo=…`, plus `&branch=…` and `&prompt=…` if you like. Readers log in first, then their own computer clones it.',
          },
          {
            code: '[![Chat about this repo in Wraithgrid](https://wraithgrid.cachewraith.com/badge.svg)](https://app.wraithgrid.cachewraith.com/chat?view=repo&repo=OWNER%2FREPO)',
            label: 'README badge (Markdown)',
            prompt: false,
          },
        ],
      },
    ],
  },
  {
    slug: 'themes',
    nav: 'Themes',
    title: 'Themes',
    description:
      'Wraithgrid’s five built-in themes (Wraith, Midnight, Clay, Daylight, Paper), following the OS light or dark setting, interface zoom, the theme editor, community themes, and how to make and share your own theme file.',
    sections: [
      {
        id: 'built-in',
        title: 'Built-in themes',
        blocks: [
          { themes: true },
          {
            p: 'Pick one in **Settings → Appearance**: each card is a live preview in that theme’s colors. They differ in shape too: Midnight is compact and flat, Clay round and deep with a soft glow on the frame, Paper flat with firmer borders. Terminals follow the theme too when **Terminal colors** is **Match app**.',
          },
        ],
      },
      {
        id: 'editor',
        title: 'Customize a theme',
        blocks: [
          {
            p: '**Settings → Appearance → Customize…** edits a copy of any theme with the whole app as the live preview: colors by role (picker or hex), fonts, chat text size, corners, borders, depth, frame glow, density and motion.',
          },
          {
            list: [
              'Text that gets hard to read against its background is flagged, with a one-click fix to a nearby color that passes.',
              '**Undo** and **Reset** step back; **Cancel** puts the theme you had back.',
              '**Save as new theme** keeps it in your list; **Export…** writes the file to share.',
            ],
          },
        ],
      },
      {
        id: 'community',
        title: 'Community themes',
        blocks: [
          {
            p: '**Settings → Appearance → Browse community…** lists themes others published on GitHub, with a screenshot of each: search, sort, filter dark or light, then **Install**, **Use**, **Update** or **Remove**. **Install from GitHub** takes any theme repository by its address.',
          },
          {
            p: 'To share yours, start a repository from the [theme template](https://github.com/cachewraith/wraithgrid-theme-template) (`wraithgrid-theme.json`, `manifest.json`, `screenshot.png`), then open a pull request adding it to [wraithgrid-themes](https://github.com/cachewraith/wraithgrid-themes). Raising `version` in the manifest offers **Update** to people who installed it.',
          },
          {
            note: 'Wraithgrid fetches only from `raw.githubusercontent.com`, checks the manifest and the theme like an imported file, and refuses a theme that needs a newer app. What came from where is kept in `~/.wraithgrid/themes/community.lock`.',
          },
        ],
      },
      {
        id: 'follow',
        title: 'Follow the OS',
        blocks: [
          {
            p: 'Turn on **Follow the OS light or dark setting** and Wraithgrid keeps one dark and one light pick: clicking a dark card sets the dark one, a light card the light one. The accent row can lay one of five colors over any theme; **Theme** keeps the theme’s own.',
          },
        ],
      },
      {
        id: 'size',
        title: 'Interface size',
        blocks: [
          {
            p: '⟦Ctrl⟧ ⟦=⟧ and ⟦Ctrl⟧ ⟦-⟧ make the whole app bigger or smaller (67% to 200%), ⟦Ctrl⟧ ⟦0⟧ resets it; it is saved. The same control is in **Settings → Appearance → Interface size**. The terminal font size is set separately below it. On macOS it is ⌘ instead of Ctrl.',
          },
        ],
      },
      {
        id: 'make',
        title: 'Make your own',
        blocks: [
          {
            p: 'A theme is one JSON file: colors, plus an optional `style` for fonts, shape, depth, density and motion. Only `name`, `mode` (`dark` or `light`), `colors.bg`, `colors.text` and `colors.accent` are required; the colors you leave out are mixed from those three, so a three-color theme still looks finished.',
          },
          { code: THEME_EXAMPLE, label: 'ocean.json' },
          {
            p: 'Import it from **Settings → Appearance → Import theme…**: Wraithgrid checks it and saves a copy in `~/.wraithgrid/themes`. To start from a built-in theme, right-click its card → **Export as a starting point…**. To share yours, send the file.',
          },
          {
            note: 'Every color must be a hex color: `#rgb`, `#rrggbb` or `#rrggbbaa`, and every `style` value one of the options below. Nothing else is accepted (no CSS, no `rgb()`, no font files), so a theme you are sent can’t carry CSS or script. A file with a mistake is listed in Appearance with the reason instead of being applied.',
          },
        ],
      },
      {
        id: 'colors',
        title: 'Color names',
        blocks: [
          {
            table: {
              head: ['Key', 'Colors'],
              rows: [
                ['`bg`', 'Main area background (required)'],
                ['`text`', 'Main text (required)'],
                ['`accent`', 'Buttons, focus, selection, cursor (required)'],
                ['`sidebar`', 'Sidebar and pane headers'],
                ['`panel`', 'Menus, dialogs, cards'],
                ['`raised`', 'Raised controls, the selected toggle'],
                ['`line`, `lineStrong`', 'Borders, quiet and strong'],
                ['`muted`, `faint`', 'Secondary and hint text'],
                ['`accentText`', 'Accent-colored text and links'],
                [
                  '`accentFill`, `accentFillHover`, `onAccent`',
                  'Filled accent buttons and the text on them',
                ],
                ['`terminal`', 'Terminal background'],
                ['`ok`, `warn`, `err`, `info`', 'Status colors: working, needs you, errors, info'],
                ['`selection`, `hover`', 'Selected and hovered rows'],
                ['`frame`', 'The window around the sidebar and main panels'],
                [
                  '`userBubble`',
                  'Your messages in a chat (default: the accent mixed into `raised`)',
                ],
                ['`codeBlock`', 'Code blocks in chat answers'],
                [
                  '`diffAdd`, `diffDel`',
                  'Added and removed lines in diffs (use an alpha, e.g. `#4ade801f`)',
                ],
              ],
            },
          },
          {
            p: 'An optional `terminal` object sets `background`, `foreground`, `cursor`, `selection` and the 16 ANSI colors (`black` … `white`, `brightBlack` … `brightWhite`). The file name in `~/.wraithgrid/themes` is its id: lowercase letters, digits and `-`; files can be up to 64 KB.',
          },
        ],
      },
      {
        id: 'style',
        title: 'Style options',
        blocks: [
          {
            table: {
              head: ['Key', 'Options', 'Default'],
              rows: [
                [
                  '`font`',
                  '`Geist`, `System`, `Inter`, `IBM Plex Sans`, `Source Sans 3`, `Noto Sans`',
                  '`Geist`',
                ],
                [
                  '`monoFont`',
                  '`JetBrains Mono`, `System`, `IBM Plex Mono`, `Fira Code`, `Cascadia Code`',
                  '`JetBrains Mono`',
                ],
                ['`chatTextSize`', 'Whole number 13–17 (px)', '14.5'],
                [
                  '`radius`',
                  '`small`, `medium`, `large` (scales every rounded corner)',
                  '`medium`',
                ],
                ['`border`', '`thin` (1px), `thick` (1.5px) on the main cards', '`thin`'],
                ['`depth`', '`flat`, `soft`, `deep` shadows on cards, menus and dialogs', '`soft`'],
                ['`density`', '`compact`, `comfortable`, `spacious`', '`comfortable`'],
                [
                  '`motion`',
                  '`on`, `reduced` (no animations), `off` (no animations or transitions)',
                  '`on`',
                ],
                [
                  '`frameGradient`',
                  '`true` for a faint accent glow over the window frame',
                  '`false`',
                ],
              ],
            },
          },
          {
            p: 'Geist and JetBrains Mono come with Wraithgrid; the other fonts are used when installed, else Geist and JetBrains Mono. Your system’s reduce-motion setting always wins over `motion`. Files without `style` look as they always did.',
          },
        ],
      },
    ],
  },
  {
    slug: 'scheduled',
    nav: 'Scheduled, teams, preview',
    title: 'Scheduled chats, teams and preview',
    description:
      'Start Wraithgrid chats on a schedule or when a limit resets, queue a message with Send later, save a team of agents per project, and preview the site an agent builds.',
    sections: [
      {
        id: 'scheduled',
        title: 'Scheduled chats',
        blocks: [
          {
            p: '**Scheduled** in the sidebar lists your jobs as cards: the project and account, the prompt, the schedule, the next run and the last result. **New job** picks the project, the account, the prompt and when it runs:',
          },
          {
            list: [
              'Once, daily, on chosen days, every few hours, or when the account’s 5-hour or weekly limit resets.',
              'In a new chat, or carrying on an existing one; with its own model, effort and mode.',
              'At the limit: wait for the reset, or let **Switch account at limit** carry it to your next account.',
            ],
          },
          {
            p: 'A run starts in the project’s folder. Runs missed by over an hour are recorded as missed, not run late; a run that finds the previous one still going is skipped. A finished run sends a notification. The switch on a card turns it off; ⋯ has Run now, Edit, Duplicate, Open last chat and Delete.',
          },
          {
            note: 'Jobs run while Wraithgrid is open. With jobs on, closing the window keeps the tray icon, so they still run.',
          },
        ],
      },
      {
        id: 'later',
        title: 'Send later',
        blocks: [
          {
            p: 'The clock button next to Send queues what you typed for when your limit resets, in an hour, tomorrow at 09:00 or at a time you pick. It shows above the message box, and on the Scheduled page, with **Cancel** and **Send now**.',
          },
        ],
      },
      {
        id: 'team',
        title: 'A team per project',
        blocks: [
          {
            p: 'On a project’s screen, **Team** saves agents for that project: any providers, each with a role, an account, a model, effort and mode, an optional first message, and its own branch folder or the project folder. The editor shows each account’s use, and when two agents share one limit.',
          },
          {
            p: '**Start team** opens them all as chats, laid out side by side, and sends each its first message. **Stop team** closes them to History.',
          },
        ],
      },
      {
        id: 'preview',
        title: 'Web preview',
        blocks: [
          {
            p: '**Preview** in a project’s menu (or the command palette) runs the project’s dev server and shows the site in a pane beside the chat. The command is found in `package.json` or Laravel’s `artisan` and saved on the project. Back, forward, reload, the address, open in browser and the server log are in its toolbar.',
          },
          {
            p: '**Attach to chat** puts a screenshot of the page, its console errors and failed requests into the project’s chat, ready to send, so the agent can see what it built.',
          },
          {
            note: 'Only addresses on your own computer load, in the preview’s own session; other links open in your browser.',
          },
        ],
      },
    ],
  },
  {
    slug: 'usage',
    nav: 'Usage',
    title: 'Usage and limits',
    description:
      'See each account’s Claude session and weekly limits and when they reset, and what your Wraithgrid chats cost per day, project and chat.',
    sections: [
      {
        id: 'open',
        title: 'Where to find it',
        blocks: [
          {
            p: 'The sidebar shows the account new chats use with its **5h** and **week** meters, reset times and where it switches next (amber from 80%, red from 95%); click it for **Usage**. Also the gauge in the top bar, or `/usage` in a chat.',
          },
        ],
      },
      {
        id: 'limits',
        title: 'Plan limits',
        blocks: [
          {
            p: 'For each claude account: **Current session** and **Weekly**, each as a bar with the % used and when it resets. Bars are grey, amber from 70%, red from 90% with “almost out”.',
          },
          {
            note: 'Since v1.25 these update on their own every 2 minutes while Wraithgrid is open, including use from claude.ai or another computer, using the account’s own sign-in, only with Anthropic. On macOS they are still what claude reports after each chat turn.',
          },
        ],
      },
      {
        id: 'spend',
        title: 'Spend',
        blocks: [
          {
            p: 'A summary of cost, turns and tokens for Today, 7 days or 30 days, a column chart of cost per day (hover a day for its value), and tables per project and per chat.',
          },
          {
            list: [
              'Cost is at API prices: on a Pro or Max plan you pay your plan, not this.',
              'Only chat panes are measured; terminal panes are not.',
              'Kept on your computer in Wraithgrid’s settings folder (`usage.json`, 90 days). Nothing is sent anywhere.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'accounts',
    nav: 'Accounts and mods',
    title: 'Accounts, logins and mods',
    description:
      'How Wraithgrid keeps each account’s login separate per CLI, shares one claude setup across accounts, and manages claude mods for every account.',
    sections: [
      {
        id: 'logins',
        title: 'Separate logins',
        blocks: [
          {
            p: 'For each pane, Wraithgrid points the CLI at its account’s folder through the CLI’s own variable and starts it. It never reads, copies or proxies anything inside those folders.',
          },
          {
            table: {
              head: ['CLI', 'Variable', 'Login'],
              rows: [
                ['Claude Code', '`CLAUDE_CONFIG_DIR`', 'Per account'],
                ['Gemini CLI', '`GEMINI_CLI_HOME`', 'Per account'],
                ['Codex', '`CODEX_HOME`', 'Per account, or shared through the keyring'],
                [
                  'Cursor Agent',
                  '`CURSOR_CONFIG_DIR`',
                  'Per account, or shared through the keyring',
                ],
                ['Copilot CLI', '`COPILOT_HOME`', 'Per account, or shared through the keyring'],
                ['Antigravity, opencode', 'none', 'One login per computer'],
              ],
            },
          },
        ],
      },
      {
        id: 'shared',
        title: 'One claude setup',
        blocks: [
          {
            p: '**Settings → Agents & CLIs → Shared instructions and skills → Overall** gives each provider one brain: all claude accounts share one `CLAUDE.md`, settings, skills, plugins, agents and commands, and all codex accounts one `AGENTS.md`, skills and prompts. They live in `~/.wraithgrid/shared`, filled once from your `~/.claude` and `~/.codex`, which are left as they are. Logins and history always stay separate. **Each account its own** turns it off.',
          },
          {
            p: 'A project with only a `CLAUDE.md` is read by Codex too; an `AGENTS.md` still wins.',
          },
          {
            note: 'A running claude reads these files when it starts: restart its panes after a change.',
          },
        ],
      },
      {
        id: 'mods',
        title: 'Mods',
        blocks: [
          {
            p: 'Claude mods (plugins that change claude’s own screen: side panes, a band above the prompt, status lines) run in every claude pane. The Mods screen (`⋯` in the top bar → **Mods**) lists what every account has installed, searches the marketplaces and the community list, and installs, updates and uninstalls for every account at once.',
          },
        ],
      },
    ],
  },
  {
    slug: 'terminal',
    nav: 'Terminals and scripts',
    title: 'Terminals, scripts and machines',
    description:
      'Terminal panes that keep running after you close Wraithgrid, the wraithgrid command line for scripts and agents, attach, and running a project on another computer over ssh.',
    sections: [
      {
        id: 'running',
        title: 'Agents that keep running',
        blocks: [
          {
            p: 'Terminal panes run in a small background host written in Rust (about 5 MB of memory while idle), not in the window. Close the window with agents running and pick **Keep running**: a tray icon shows how many, and opening Wraithgrid again shows every pane as it is now. **Stop all agents and quit** in the tray, or **Settings → General → When the window closes**, changes that.',
          },
        ],
      },
      {
        id: 'cli',
        title: 'The wraithgrid command',
        blocks: [
          {
            p: 'Turn on **Settings → Advanced → Command line** first; it is off by default. Then any terminal, or an agent in another pane, can drive your panes:',
          },
          {
            code: `wraithgrid list                        # panes: id, title, project, account, state
wraithgrid send alpha "fix the failing test"
wraithgrid wait alpha --until idle     # also: running, blocked, exited
wraithgrid read alpha --lines 50
wraithgrid new --account work --cwd ~/proj/api -- --model opus
wraithgrid split alpha                 # beside alpha, same account and folder
wraithgrid attach alpha                # the pane in this terminal; Ctrl+] leaves it
wraithgrid stop                        # stop every agent`,
            label: 'Shell',
          },
          {
            p: 'Name a pane by its id or title. Inside a pane, `$WRAITHGRID_PANE` holds its own id, so an agent can split itself or prompt another pane. The command sees terminal panes only.',
          },
        ],
      },
      {
        id: 'machines',
        title: 'Another computer',
        blocks: [
          {
            p: 'Add a computer under **Settings → Advanced → Machines** (a host from `~/.ssh/config`, or `user@host`; **Test** checks it), then right-click an empty project → **Run on …**. Its panes start there with that computer’s CLIs, folders and logins, and keep running when you disconnect.',
          },
          {
            note: 'The other computer needs ssh that logs in with a key or an agent. A Linux machine needs nothing else: Wraithgrid copies its host there once per version and removes versions unused for 30 days.',
          },
        ],
      },
    ],
  },
  {
    slug: 'shortcuts',
    nav: 'Keyboard shortcuts',
    title: 'Keyboard shortcuts',
    description:
      'Every Wraithgrid keyboard shortcut: new chat, search, git diff, zoom, chat modes, / commands, and how to rebind them.',
    sections: [
      {
        id: 'list',
        title: 'Shortcuts',
        blocks: [
          {
            table: {
              head: ['Action', 'Keys'],
              rows: [
                ['New chat or pane', '⟦Ctrl⟧ ⟦Shift⟧ ⟦N⟧'],
                ['Search panes and commands', '⟦Ctrl⟧ ⟦Shift⟧ ⟦P⟧'],
                ['Show changes (git diff)', '⟦Ctrl⟧ ⟦Shift⟧ ⟦D⟧'],
                ['Close pane', '⟦Ctrl⟧ ⟦Shift⟧ ⟦W⟧'],
                ['Zoom a pane / back to grid', '⟦Ctrl⟧ ⟦Shift⟧ ⟦Z⟧'],
                ['Move focus', '⟦Ctrl⟧ ⟦Alt⟧ ⟦Arrow⟧'],
                ['Switch project', '⟦Ctrl⟧ ⟦Shift⟧ ⟦1…9⟧'],
                ['Zoom the whole app in / out / reset', '⟦Ctrl⟧ ⟦=⟧ ⟦-⟧ ⟦0⟧'],
                ['Next chat mode', '⟦Shift⟧ ⟦Tab⟧ in the message box'],
                ['Skills and commands', '⟦/⟧ at the start of a message'],
                ['Stop a chat turn', '⟦Esc⟧'],
                ['Paste a screenshot', '⟦Ctrl⟧ ⟦V⟧'],
                ['New line in claude', '⟦Shift⟧ ⟦Enter⟧'],
                ['All shortcuts', '⟦Ctrl⟧ ⟦Shift⟧ ⟦/⟧'],
              ],
            },
          },
          {
            p: 'On macOS the app shortcuts use ⌘ instead of Ctrl. **Settings → Keyboard** rebinds search, new pane, close pane, zoom, the git diff and the shortcuts sheet; a new shortcut needs Ctrl (⌘) with Shift or Alt, so terminals keep their own keys.',
          },
        ],
      },
    ],
  },
]
