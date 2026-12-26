/**
 * The docs pages. Facts come from the app (README, docs/GUIDE.md, docs/WHATS-NEW.md,
 * docs/THEMES.md); don't add any the app doesn't have. Settings are named as the app names them.
 * Inline text: `code`, **bold**, [label](/path), ⟦key⟧.
 */
import { THEME_EXAMPLE } from '../lib/app-themes'
import type { DocGroup, DocPage } from '../lib/docs'

export const DOCS: readonly DocPage[] = [
  {
    slug: '',
    nav: 'Getting started',
    title: 'Getting started',
    description:
      'Install Beekumi, sign in, add an account, open a project and start your first chat.',
    sections: [
      {
        id: 'install',
        title: 'Install',
        blocks: [
          {
            p: 'Download the file for your system from [Install](/install). On Linux and macOS this command picks the right one and checks it:',
          },
          {
            code: `curl -fsSL https://raw.githubusercontent.com/cachewraith/wraithgrid/main/scripts/install.sh | sh`,
            label: 'Linux and macOS',
          },
          {
            p: 'Beekumi runs the agents you already use, so install at least one of them: Claude Code, Codex, Gemini CLI, Qwen Code, Copilot CLI, Cursor Agent, opencode or Antigravity CLI. When one is missing, **Add account** shows the command that installs it.',
          },
          {
            note: 'macOS and Windows warn you the first time, because the app is not signed by them yet. On a Mac, right-click Beekumi and choose Open. On Windows, choose More info, then Run anyway.',
          },
        ],
      },
      {
        id: 'sign-in',
        title: 'Sign in to Beekumi',
        blocks: [
          {
            p: 'The first time, Beekumi asks you to sign in or to create a free account with your name, email and a password. A code of 6 digits comes by email. After that the app opens offline too.',
          },
          {
            note: 'This account is separate from your Claude, Codex and other accounts. Those keep their own sign-in, on your computer.',
          },
        ],
      },
      {
        id: 'account',
        title: 'Add an account',
        blocks: [
          {
            p: 'An account is one sign-in of one tool. Each has a folder of its own under `~/.beekumi/accounts`, so work, private and client accounts can be signed in at the same time.',
          },
          {
            steps: [
              'Open **Accounts** from the button at the bottom left and press **Add account**.',
              'Pick the tool and sign in. Claude Code and Codex sign in inside the dialog; the others ask the first time they start. If you are signed in already, point the account at the folder you have, such as `~/.claude`. Nothing is copied.',
              'Check the name. It is filled in from your email.',
            ],
          },
          { p: 'To group accounts, make a folder and drag them onto it.' },
        ],
      },
      {
        id: 'project',
        title: 'Open a project and a chat',
        blocks: [
          { p: 'A project is a folder with your code, and the chats that belong to it.' },
          {
            steps: [
              'Press **+** next to **Projects**. Pick a folder, or a Git repository to clone.',
              'Press ⟦Ctrl⟧ ⟦Shift⟧ ⟦N⟧ for a new chat. The account and the folder of the project are picked already, so ⟦Enter⟧ starts it.',
              'Write what you want done and press ⟦Enter⟧.',
            ],
          },
          {
            p: 'In the sidebar, a chat says **Working** while the agent is busy and **Needs you** when it waits for an answer.',
          },
        ],
      },
      {
        id: 'next',
        title: 'Where to go from here',
        blocks: [
          {
            list: [
              '[Chats](/docs/chat): approvals, models and modes, search, rewind.',
              '[Git](/docs/git): changes, branches, pull requests.',
              '[Usage and limits](/docs/usage): what is left, and what happens at a limit.',
              '[Working away](/docs/away): background agents, scheduled chats, browser and bots.',
              '[Keyboard shortcuts](/docs/shortcuts).',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'chat',
    nav: 'Chats',
    title: 'Chats',
    description:
      'How a chat with an agent works in Beekumi: approvals, model, effort and mode, commands and skills, tabs, search, rewind and voice typing.',
    sections: [
      {
        id: 'how',
        title: 'How a chat works',
        blocks: [
          {
            p: 'A chat runs the tool itself, without its terminal screen, under the account and in the folder you picked. Answers read as text. What the agent did in between, such as files read, commands run and edits made, is a short line you can open.',
          },
          {
            list: [
              'Type `@` to mention a file or folder of the project.',
              'Drop files on the chat or use the paperclip, up to 20. ⟦Ctrl⟧ ⟦V⟧ pastes a screenshot or copied image files, of any kind.',
              'Select text in an answer and press **Reply** to quote it.',
              '⟦Esc⟧ or **Stop** ends a turn. A message you send while the agent works joins the turn or waits for its end: **Settings → Chat**.',
            ],
          },
          {
            p: 'Cursor Agent opens as a terminal. **Settings → Agent CLIs → Open Cursor accounts as chats** changes that.',
          },
        ],
      },
      {
        id: 'approvals',
        title: 'Approvals',
        blocks: [
          {
            p: 'When the agent needs your permission, the request sits above the message box with the exact command or edit: **Allow**, **Always allow** or **Deny**. Always allow saves the rule the tool suggests. The chat shows **Needs you** in the sidebar until you answer.',
          },
          {
            note: 'Antigravity CLI cannot ask in the middle of a chat. It skips the step, and a card then lets you allow exactly that and try again, for this chat only.',
          },
        ],
      },
      {
        id: 'controls',
        title: 'Model, effort and mode',
        blocks: [
          {
            p: 'They are under the message box. The choices come from the tool, so you see what your account has. For Claude Code the modes are:',
          },
          {
            table: {
              head: ['Mode', 'What the agent may do'],
              rows: [
                ['Ask before edits', 'Asks before it edits files or runs commands.'],
                ['Accept edits', 'Edits files by itself; still asks before commands.'],
                ['Plan', 'Reads and plans; changes nothing.'],
                ['Auto', 'Decides by itself what is safe to run.'],
                ['Don’t ask', 'Refuses everything that is not allowed already.'],
                ['Full access', 'Runs everything without asking. For one chat only.'],
              ],
            },
          },
          {
            p: '⟦Shift⟧ ⟦Tab⟧ goes to the next mode. **Settings → Chat** sets what new chats start with.',
          },
        ],
      },
      {
        id: 'commands',
        title: 'Commands, skills and saved prompts',
        blocks: [
          {
            p: 'Type `/` for a list of Beekumi’s commands and the skills and commands of the account. In a Codex chat, `$` lists its skills. Prompts you use often can be saved, for one project or for all, with the bookmark next to the message box.',
          },
        ],
      },
      {
        id: 'tabs',
        title: 'Tabs, splits and windows',
        blocks: [
          {
            p: 'Each place in the grid holds chats and terminals as tabs. Drag a tab to another place, or to a side to split it. A project or a chat can also open in a window of its own, for example on a second screen; the agent keeps working while it moves.',
          },
        ],
      },
      {
        id: 'history',
        title: 'Find and reopen',
        blocks: [
          {
            p: 'Closed chats stay in their project under **History**. Click the project in the sidebar to see them, and click a chat to carry on where it stopped. ⟦Ctrl⟧ ⟦Shift⟧ ⟦H⟧ searches what was said in every chat of every project.',
          },
        ],
      },
      {
        id: 'rewind',
        title: 'Rewind and fork',
        blocks: [
          {
            p: '**Rewind to here** on a message takes the conversation, the files or both back to that point. It tells you first when a file was changed by something other than the agent. **Fork from here** starts a second chat that knows the conversation up to that reply.',
          },
        ],
      },
      {
        id: 'voice',
        title: 'Voice',
        blocks: [
          {
            p: 'The microphone in the message box turns speech into text on your computer; nothing is sent anywhere. The speech model (190 MB) downloads by itself once. **Read aloud** under an answer speaks it with one of your computer’s voices.',
          },
        ],
      },
    ],
  },
  {
    slug: 'git',
    nav: 'Git',
    title: 'Git',
    description:
      'See what an agent changed, commit and push, give each agent its own branch, review pull requests, and open repositories from a link.',
    sections: [
      {
        id: 'changes',
        title: 'See what changed',
        blocks: [
          {
            p: '⟦Ctrl⟧ ⟦Shift⟧ ⟦D⟧ opens the panel at the right, with a tab each for files, changes, history, the pull request and tasks. **Changes** shows the diff of the chat’s folder since the last commit. Tick the files you want, write a message, then commit and push.',
          },
          {
            list: [
              'Click a line to comment on it. When you are done, send all comments to the chat in one message.',
              'An agent can draft the commit message. Files that may hold secrets are never sent for that, and your own words are kept.',
              '**History** shows branches and commits as a graph.',
            ],
          },
        ],
      },
      {
        id: 'branches',
        title: 'A branch for each agent',
        blocks: [
          {
            p: 'In **New chat**, choose **On its own branch**. The agent gets its own checkout of the project, a git worktree, so agents in the same project never edit the same file. When you close the last chat there, Beekumi asks whether to remove the folder. The branch stays.',
          },
          {
            p: '**Settings → Git and worktrees** sets where these folders go, the start of the branch names, and whether new chats start on a branch.',
          },
        ],
      },
      {
        id: 'pull-requests',
        title: 'Pull requests',
        blocks: [
          {
            p: 'The **PR** tab shows the pull request of the branch: its checks, reviews and comments. Send what failed to the agent, answer and resolve threads, and merge from there. GitHub is read through its own `gh` command, as you are signed in there.',
          },
        ],
      },
      {
        id: 'clone',
        title: 'Start from a repository',
        blocks: [
          {
            p: '**+** next to **Projects**, then **A Git repository**. Paste its address, or `owner/repo` for GitHub, and a branch if you want another than the default. Private repositories use your own git sign-in.',
          },
        ],
      },
      {
        id: 'link',
        title: 'Open a repository from a link',
        blocks: [
          {
            p: 'A `beekumi://clone` link opens **New project** with the repository filled in. Nothing is cloned until you say so, and a question in the link waits in the message box until you send it.',
          },
          {
            code: `beekumi://clone?repo=https%3A%2F%2Fgithub.com%2Fowner%2Frepo.git&branch=main&prompt=Explain%20this%20project`,
            label: 'Link',
            prompt: false,
          },
          { p: 'Only `repo` is needed. Links that start with `wraithgrid://` keep working.' },
        ],
      },
    ],
  },
  {
    slug: 'usage',
    nav: 'Usage and limits',
    title: 'Usage and limits',
    description:
      'See how much of each account’s limits is left, what happens when one runs out, and what your chats cost per day, project and account.',
    sections: [
      {
        id: 'limits',
        title: 'What is left',
        blocks: [
          {
            p: 'The line at the bottom of the window shows each account’s limits: the 5 hours and the week for Claude. Click it, or type `/usage` in a chat, for the **Usage** page with the times they reset.',
          },
          {
            p: 'Claude accounts update by themselves. Codex shows its limits after the next turn. Some tools do not report any; the page says so.',
          },
        ],
      },
      {
        id: 'at-limit',
        title: 'At a limit',
        blocks: [
          {
            p: 'When a Claude or Codex chat reaches its limit, Beekumi can carry on under your next account of the same tool, with the whole conversation. **Settings → Usage and limits** sets whether it asks first, does it by itself or never, in which order, and what to do when no account has room.',
          },
          {
            p: 'To move a chat yourself, click the account under the message box and choose **Continue as…**. That works with another tool too. The original chat stays.',
          },
          { p: '**Send later** keeps a message until the limit resets, or until a time you pick.' },
        ],
      },
      {
        id: 'spend',
        title: 'What it costs',
        blocks: [
          {
            p: 'Below the limits are cost, turns and tokens by day, project, account and model. The cost is at API prices: on a subscription you pay your plan, not this. Only chats are counted, not terminals. The numbers stay on your computer.',
          },
        ],
      },
    ],
  },
  {
    slug: 'away',
    nav: 'Working away',
    title: 'Working away',
    description:
      'Agents that keep running after you close the window, scheduled chats, the web app on your phone, and a Telegram or Slack bot of your own.',
    sections: [
      {
        id: 'running',
        title: 'Agents that keep running',
        blocks: [
          {
            p: 'Agents run in a small background process, not in the window. When you close the window while some are busy, Beekumi asks. Choose **Keep running** and they finish their work; an icon in the tray shows how many are left. Open Beekumi again and every chat is as it is now. If an agent has a question, it waits for you.',
          },
          {
            p: '**Settings → General → When the window closes** remembers your choice. **Running**, in the bar at the left, lists everything that is running and stops it.',
          },
        ],
      },
      {
        id: 'scheduled',
        title: 'Scheduled chats',
        blocks: [
          {
            p: 'Open **Scheduled**, the clock in the bar at the left, and press **New job**. Pick the project, the account and the prompt, and when it starts:',
          },
          {
            list: [
              'once, every day, on chosen days or every few hours;',
              'when an account’s limit resets;',
              'when a pull request opens, a check fails, an issue opens or gets a label;',
              'when a webhook on this computer calls.',
            ],
          },
          {
            p: 'Jobs run while Beekumi is open or its tray icon is there. For jobs that read what other people wrote, such as issues, choose **Plan** or **Ask before edits**.',
          },
        ],
      },
      {
        id: 'web',
        title: 'From a browser',
        blocks: [
          {
            p: 'You can work on this computer’s projects from any browser, also on a phone. The chats still run on your computer, so Beekumi has to be open there.',
          },
          {
            steps: [
              'In Beekumi, open **Settings → Web access** and turn on **Allow paired browsers**.',
              'Press **Pair a browser** and open the link in a browser where you are signed in with the same Beekumi account.',
              'Check that both show the same code, and allow it.',
            ],
          },
          {
            note: 'Messages are end-to-end encrypted: our server passes them on and cannot read them. Approvals stay on the computer unless you turn on **Allow tool approvals from the web**.',
          },
        ],
      },
      {
        id: 'bots',
        title: 'Telegram and Slack',
        blocks: [
          {
            p: 'Connect a bot of your own under **Settings → Bots**. Write to it, and a chat on your computer works on it and answers there. Only people and groups you put on the list are heard.',
          },
          {
            note: 'These messages pass through Telegram’s or Slack’s servers and are not end-to-end encrypted.',
          },
        ],
      },
    ],
  },
  {
    slug: 'teams',
    nav: 'Teams and tasks',
    title: 'Teams and tasks',
    description:
      'Give a goal to a team of agents with a coordinator, race one prompt between several agents, start from an issue, and preview the result.',
    sections: [
      {
        id: 'team',
        title: 'A team with a coordinator',
        blocks: [
          {
            steps: [
              'On a project’s page, under **Team**, add agents. Each has an account, a model, a role and its own branch.',
              'Open the menu of one of them and choose **Make coordinator**.',
              'Press **Start team** and write the goal.',
            ],
          },
          {
            p: 'The coordinator hands out tasks to the others. The page shows the state of every task, **Stop all** ends everyone, and a branch is merged only when you press **Merge…**. Without a coordinator, **Start team** opens all agents side by side.',
          },
        ],
      },
      {
        id: 'race',
        title: 'Race',
        blocks: [
          {
            p: '**Race this prompt…** sends one prompt to several agents or models, each on its own branch. Compare the diffs, merge the best and clean up the rest.',
          },
        ],
      },
      {
        id: 'issues',
        title: 'Start from an issue',
        blocks: [
          {
            p: '**Tasks**, in the panel at the right, lists the issues of the project from GitHub, Linear or Jira. Start a chat from one, on its own branch if you like. GitHub needs nothing more than its `gh` command. Connect Linear and Jira under **Settings → Integrations**.',
          },
        ],
      },
      {
        id: 'preview',
        title: 'Preview',
        blocks: [
          {
            p: '**Preview** in a project’s menu starts its dev server and shows the page beside the chat. **Attach to chat** sends a picture of it with its errors. Turn on **Agent** and the agent can try the page itself; you see each step and can take over.',
          },
          {
            note: 'Only addresses on your own computer load there. Other links open in your browser.',
          },
        ],
      },
      {
        id: 'computer',
        title: 'Computer use',
        blocks: [
          {
            p: 'An agent can also work in another app: read its window, click and type. You allow each app by name, for one chat, and ⟦Ctrl⟧ ⟦Alt⟧ ⟦Esc⟧ stops it. This is an experiment, on Linux with X11 only. Turn it on under **Settings → Agent CLIs**.',
          },
        ],
      },
    ],
  },
  {
    slug: 'accounts',
    nav: 'Accounts',
    title: 'Accounts',
    description:
      'How Beekumi keeps the sign-in of each account apart, and how accounts can share one set of instructions and skills.',
    sections: [
      {
        id: 'logins',
        title: 'Separate sign-ins',
        blocks: [
          {
            p: 'Beekumi points a tool at its account’s folder, with the setting the tool has for that, and starts it. It does not read, copy or proxy what is inside. How far accounts are kept apart depends on the tool:',
          },
          {
            table: {
              head: ['Tool', 'Sign-in'],
              rows: [
                ['Claude Code, Gemini CLI, Qwen Code', 'One per account'],
                [
                  'Codex, Copilot CLI, Cursor Agent',
                  'One per account, unless the tool keeps it in the system keyring; then they share it',
                ],
                ['opencode, Antigravity CLI', 'One per computer'],
              ],
            },
          },
        ],
      },
      {
        id: 'shared',
        title: 'One set of instructions',
        blocks: [
          {
            p: '**Settings → Agent CLIs → Shared instructions and skills** has two choices. **Overall** gives all accounts of a tool the same instructions and skills: one `CLAUDE.md` with settings, skills, plugins, agents and commands for Claude Code, one `AGENTS.md` with skills and prompts for Codex. They are kept in `~/.beekumi/shared` and start as a copy of what you have. **Each account its own** keeps them apart.',
          },
          {
            p: 'Sign-ins and history are never shared. A running agent reads these files when it starts, so restart it after a change.',
          },
        ],
      },
      {
        id: 'files',
        title: 'Where files are',
        blocks: [
          {
            table: {
              head: ['What', 'Where'],
              rows: [
                ['Accounts', '`~/.beekumi/accounts`'],
                ['Settings on Linux', '`~/.config/beekumi`'],
                ['Settings on macOS', '`~/Library/Application Support/beekumi`'],
                ['Settings on Windows', '`%APPDATA%\\beekumi`'],
              ],
            },
          },
          {
            p: 'If you used the app when it was called Wraithgrid, your files stay in the folders with the old name and Beekumi uses them there. Sign-ins and worktrees are tied to their place.',
          },
        ],
      },
    ],
  },
  {
    slug: 'extend',
    nav: 'Plugins and tools',
    title: 'Plugins and tools',
    description:
      'Add commands, panels and themes with plugins, give agents tools with MCP servers, manage Claude mods, and change the language.',
    sections: [
      {
        id: 'plugins',
        title: 'Plugins',
        blocks: [
          {
            p: 'A plugin adds commands, a side panel, settings or themes. Install one from the catalog under **Settings → Plugins**.',
          },
          {
            p: 'Each runs in a sandbox without files, network or programs of its own. If it wants to read chats or files, or reach a server, it asks, and you choose the projects. No plugin can run a command, send a message, answer an approval or see an account.',
          },
          {
            p: 'To write one in Rust, start from the samples in [wraithgrid-plugins](https://github.com/cachewraith/wraithgrid-plugins).',
          },
        ],
      },
      {
        id: 'mcp',
        title: 'MCP servers',
        blocks: [
          {
            p: '**Settings → MCP servers** lists the servers of every account and adds or removes them through each tool’s own command, for the accounts you pick or for all. Values you type for keys are handed over once and never shown again.',
          },
        ],
      },
      {
        id: 'mods',
        title: 'Claude mods',
        blocks: [
          {
            p: 'Mods change Claude Code’s own terminal screen. **Settings → Claude mods** shows what your accounts have, searches the marketplaces, and installs, updates and removes mods for all accounts at once. A mod runs with your rights: install the ones you trust.',
          },
        ],
      },
      {
        id: 'language',
        title: 'Language',
        blocks: [
          {
            p: '**Settings → General → Language** offers 11 languages. Khmer, Portuguese (Brazil) and Indonesian cover the whole app and are in beta: tell us what reads wrong. What you and the agents write is not translated.',
          },
        ],
      },
    ],
  },
  {
    slug: 'terminal',
    nav: 'Command line and servers',
    title: 'Command line and servers',
    description:
      'Drive chats and terminals from a script with the beekumi command, and run a project’s agents on another computer over ssh.',
    sections: [
      {
        id: 'cli',
        title: 'The beekumi command',
        blocks: [
          {
            p: 'Turn it on under **Settings → Machines and CLI**; it is off by default. Then any shell, or an agent in another chat, can use it:',
          },
          {
            code: `beekumi list                          # chats and terminals: id, title, account, state
beekumi new --chat "plan the API"     # a chat with its first message
beekumi send planner "go on"          # by id or title
beekumi wait planner --until idle     # also: running, blocked, exited
beekumi read planner --last 1         # its last message
beekumi new --account work --cwd ~/code/api
beekumi attach api                    # a terminal in this one; Ctrl+] leaves it
beekumi stop                          # stop every terminal agent`,
            label: 'Shell',
          },
          {
            p: 'Add `--json` for scripts; `beekumi help` has the rest. Inside a terminal, `$BEEKUMI_PANE` is its own id. Chats need the window open. Approvals are still yours, in the window. The old `wraithgrid` command keeps working.',
          },
        ],
      },
      {
        id: 'machines',
        title: 'Another computer',
        blocks: [
          {
            p: 'Add it under **Settings → Machines and CLI** as a host from `~/.ssh/config` or `user@host`, and press **Test**. Then pick it under **Runs on** when you create a project. Its agents start there, with that computer’s tools, folders and sign-ins, and go on when the connection drops.',
          },
          {
            note: 'ssh has to sign in with a key, without a password prompt. A Linux computer needs nothing else: Beekumi copies its background program there. Nothing listens on the network.',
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
      'The thirteen built-in themes, light and dark with your system, the theme editor, community themes, and how to write a theme file.',
    sections: [
      {
        id: 'built-in',
        title: 'Built-in themes',
        blocks: [
          { themes: true },
          {
            p: 'Pick one under **Settings → Appearance**. Terminals take the colors of the theme when **Terminal colors** is **Match app**.',
          },
        ],
      },
      {
        id: 'follow',
        title: 'Light and dark with your system',
        blocks: [
          {
            p: 'Turn on **Follow the OS light or dark setting** and pick a dark and a light theme. The accent color can be changed on top of any theme.',
          },
        ],
      },
      {
        id: 'size',
        title: 'Size, fonts and contrast',
        blocks: [
          {
            p: '⟦Ctrl⟧ ⟦=⟧ and ⟦Ctrl⟧ ⟦-⟧ make everything larger or smaller, ⟦Ctrl⟧ ⟦0⟧ resets it. The interface font, the code font, spacing, corners and contrast are under **Settings → Appearance**.',
          },
        ],
      },
      {
        id: 'editor',
        title: 'Customize a theme',
        blocks: [
          {
            p: '**Customize…** edits a copy of any theme with the whole app as the preview: colors, fonts, corners, borders, depth, density and motion. Text that gets hard to read is flagged, with a fix one click away. **Save as new theme** keeps it, **Export…** writes the file.',
          },
        ],
      },
      {
        id: 'community',
        title: 'Community themes',
        blocks: [
          {
            p: '**Browse community…** lists themes others published on GitHub, with a picture of each. **Install from GitHub** takes any theme repository by its address.',
          },
          {
            p: 'To share yours, start from the [theme template](https://github.com/cachewraith/wraithgrid-theme-template) and open a pull request that adds it to [the list](https://github.com/cachewraith/wraithgrid-themes).',
          },
        ],
      },
      {
        id: 'make',
        title: 'Write a theme file',
        blocks: [
          {
            p: 'A theme is one JSON file. Only `name`, `mode` and the colors `bg`, `text` and `accent` are needed; the rest is mixed from those three.',
          },
          { code: THEME_EXAMPLE, label: 'ocean.json' },
          { p: '**Import theme…** checks the file and keeps a copy in `~/.beekumi/themes`.' },
          {
            note: 'Colors are hex only: `#rgb`, `#rrggbb` or `#rrggbbaa`. Nothing else is accepted, no CSS and no font files, so a theme from someone else cannot carry code. A file with a mistake is listed with the reason.',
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
            p: 'An optional `terminal` object sets `background`, `foreground`, `cursor`, `selection` and the 16 ANSI colors (`black` … `white`, `brightBlack` … `brightWhite`). The file name in `~/.beekumi/themes` is its id: lowercase letters, digits and `-`; files can be up to 64 KB.',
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
            p: 'Geist and JetBrains Mono come with Beekumi; the other fonts are used when installed, else Geist and JetBrains Mono. Your system’s reduce-motion setting always wins over `motion`. Files without `style` look as they always did.',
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
      'The keyboard shortcuts of Beekumi: new chat, search, changes, panes, zoom and chat modes, and how to change them.',
    sections: [
      {
        id: 'list',
        title: 'Shortcuts',
        blocks: [
          {
            table: {
              head: ['Action', 'Keys'],
              rows: [
                ['New chat or terminal', '⟦Ctrl⟧ ⟦Shift⟧ ⟦N⟧'],
                ['Search panes and commands', '⟦Ctrl⟧ ⟦Shift⟧ ⟦P⟧'],
                ['Search every chat', '⟦Ctrl⟧ ⟦Shift⟧ ⟦H⟧'],
                ['Changes, files and pull request', '⟦Ctrl⟧ ⟦Shift⟧ ⟦D⟧'],
                ['Close a tab', '⟦Ctrl⟧ ⟦Shift⟧ ⟦W⟧'],
                ['One pane on the whole window, and back', '⟦Ctrl⟧ ⟦Shift⟧ ⟦Z⟧'],
                ['Move to another pane', '⟦Ctrl⟧ ⟦Alt⟧ ⟦Arrow⟧'],
                ['Switch project', '⟦Ctrl⟧ ⟦Shift⟧ ⟦1…9⟧'],
                ['Everything larger, smaller, reset', '⟦Ctrl⟧ ⟦=⟧ ⟦-⟧ ⟦0⟧'],
                ['Next chat mode', '⟦Shift⟧ ⟦Tab⟧ in the message box'],
                ['Skills and commands', '⟦/⟧ at the start of a message'],
                ['Stop a turn', '⟦Esc⟧'],
                ['Paste a screenshot', '⟦Ctrl⟧ ⟦V⟧'],
                ['Copy and paste in a terminal', '⟦Ctrl⟧ ⟦Shift⟧ ⟦C⟧ and ⟦V⟧'],
                ['All shortcuts', '⟦Ctrl⟧ ⟦Shift⟧ ⟦/⟧'],
              ],
            },
          },
          {
            p: 'On a Mac, press ⌘ where these say Ctrl. **Settings → Keyboard** changes the keys. A new shortcut needs Ctrl (⌘) with Shift or Alt to work everywhere, so terminals keep their own keys.',
          },
        ],
      },
    ],
  },
]

/** The sidebar's groups, in order; every page is in exactly one (docs.test.ts checks). */
export const DOC_GROUPS: readonly DocGroup[] = [
  { title: 'Start', slugs: [''] },
  { title: 'Work', slugs: ['chat', 'git', 'usage', 'away', 'teams'] },
  { title: 'Set up', slugs: ['accounts', 'extend', 'terminal', 'themes', 'shortcuts'] },
]
