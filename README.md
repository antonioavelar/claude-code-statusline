# Claude Code Status Line

[![test](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml/badge.svg)](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml)

See your model, context usage, tokens and rate limits at a glance, right under the Claude Code input box.

![Status line preview](preview.png)

<sub>The top line is this status line. The line below it is Claude Code's own (vim mode, auto mode and background agents).</sub>

- **Works on macOS, Linux and Windows.** Linux and Windows are tested in CI on every push, and macOS was tested by hand.
- **One small file, no packages.** All it needs is Node.js.
- **Safe to try.** The installer backs up your settings, and `--uninstall` puts them back.

## Install

You need [Node.js](https://nodejs.org) 18 or later. Check with `node --version`.

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash
```

**Windows** (in PowerShell)

```powershell
irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1 | iex
```

Restart Claude Code and the status line appears.

<details>
<summary>Prefer to read the code before running it?</summary>

Clone the repo, look around, then run the installer yourself. This works the same in Terminal, PowerShell, CMD and Git Bash:

```bash
git clone https://github.com/antonioavelar/claude-code-statusline.git
cd claude-code-statusline
node install.mjs
```

The one-liners above do exactly this, without git: they download `install.mjs` and `statusline-command.mjs` to a temporary folder, run `install.mjs`, and delete the folder.

</details>

## What it shows

```
Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
```

| Segment | What it tells you |
|---|---|
| `Opus 4.6` | The model you're using |
| `[██░░░░░░░░ 22%]` | How full the context window is |
| `45.0k tkns` | Tokens used this session, input and output together |
| `[5h:24% 7d:36%]` | How much of your 5-hour and 7-day usage limits you've used |

Percentages turn **yellow at 70%** and **red at 90%**, so you notice before you hit a limit.

A segment only appears when Claude Code sends that data, so on some accounts you won't see the usage limits.

## Installer options

| Option | What it does |
|---|---|
| *(none)* | Install |
| `--force` | Install, replacing a status line you already have |
| `--uninstall` | Remove it |
| `--help` | Show the options |

If the installer says you already have a different status line, run it with `--force` to replace it:

```bash
# macOS and Linux
curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash -s -- --force
```

```powershell
# Windows (PowerShell)
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1))) --force
```

```bash
# From a clone, on any OS
node install.mjs --force
```

To remove it, run the same command with `--uninstall` instead of `--force`.

What the installer does:

- Copies `statusline-command.mjs` into your Claude config folder: `~/.claude`, or `%USERPROFILE%\.claude` on Windows. If you've set `CLAUDE_CONFIG_DIR`, it uses that instead.
- Adds a `statusLine` entry to `settings.json` in that folder. Your other settings stay as they are.
- Saves a copy of your settings to `settings.json.bak` before changing anything.
- Leaves a status line you already have alone, unless you pass `--force`.

To update, run the install command again.

## Install by hand

1. Copy `statusline-command.mjs` into your Claude config folder.
2. Add a `statusLine` entry to `settings.json` in that folder.

   On macOS and Linux:

   ```json
   "statusLine": {
     "type": "command",
     "command": "node ~/.claude/statusline-command.mjs"
   }
   ```

   On Windows, use the full path. Forward slashes are fine:

   ```json
   "statusLine": {
     "type": "command",
     "command": "node \"C:/Users/you/.claude/statusline-command.mjs\""
   }
   ```

3. Restart Claude Code.

## Customize

Edit the installed copy: `~/.claude/statusline-command.mjs`, or `%USERPROFILE%\.claude\statusline-command.mjs` on Windows. The settings are at the top:

```js
const BAR_WIDTH = 10;  // number of cells in the context bar
const WARN_AT = 70;    // % at which a value turns yellow
const DANGER_AT = 90;  // % at which a value turns red

const COLORS = { model: "\x1b[36m", tokens: "\x1b[90m", ok: "\x1b[32m", ... };
```

To hide a segment or change the order, edit `render()` just below them. Save, and the next redraw picks up your changes.

Running the installer again replaces your edited copy with the original, so keep your own version somewhere else if you plan to update.

## Troubleshooting

**Nothing shows up.** Run the installed script by hand with some test input:

```bash
# macOS and Linux
echo '{"model":{"display_name":"Test"}}' | node ~/.claude/statusline-command.mjs
```

```powershell
# Windows (PowerShell)
'{"model":{"display_name":"Test"}}' | node "$env:USERPROFILE\.claude\statusline-command.mjs"
```

You should see `Test` printed in cyan. If `node` isn't found, install Node.js. If it works here but not in Claude Code, check that no other settings file sets its own `statusLine`, such as `.claude/settings.json` or `.claude/settings.local.json` in your project.

**`Could not read settings.json`.** The file has a JSON error, often a trailing comma or a comment. Fix it and run the installer again.

**It still shows your old status line.** You already had one, and the installer doesn't replace it unless you ask. Run it again with `--force` (see [Installer options](#installer-options)).

**The bar looks like boxes or question marks.** Your terminal font is missing the `█` and `░` characters. Switch to a font that has them, such as any [Nerd Font](https://www.nerdfonts.com), Cascadia Code or JetBrains Mono.

## How it works

Every time Claude Code redraws the status line, it runs the command in `settings.json` and sends it a JSON object on stdin. The script picks out a few fields, prints one line with ANSI colors, and exits. It makes no network calls and writes nothing to disk. If the input is missing or broken, it prints nothing, so it can't break your session.

[`examples/sample-input.json`](examples/sample-input.json) shows the fields it reads.

## Development

```bash
npm test          # run the tests
npm run preview   # render the sample input
```

The tests run the real script and installer against a temporary config folder, so they never touch your own settings. CI runs them on Linux and Windows, and also runs the one-line installers with bash, PowerShell 7 and Windows PowerShell 5.1. Run `npm test` yourself to check macOS.

## License

[MIT](LICENSE)
