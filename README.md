# Claude Code Status Line

[![test](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml/badge.svg)](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A status line for [Claude Code](https://claude.ai/code) that shows your model, how full the context window is, how many tokens you've used, and how close you are to your usage limits.

![Three example status lines: green when there's plenty of room, yellow when getting close, red when almost at a limit](preview.svg)

- **Warns you early.** Values turn yellow at 70% and red at 90%.
- **Runs anywhere.** macOS, Linux and Windows. One small file, and all it needs is Node.js.
- **Safe to try.** It never replaces your settings without asking, backs them up first, and uninstalls cleanly.

## Install

You need [Node.js](https://nodejs.org) 18 or later. Check with `node --version`.

**macOS and Linux** (in Terminal)

```bash
curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash
```

**Windows** (in PowerShell, not CMD)

```powershell
irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1 | iex
```

Then restart Claude Code.

> [!NOTE]
> Already have a status line? The installer leaves it alone and tells you so. To swap it for this one, see [Replace an existing status line](#replace-an-existing-status-line).

<details>
<summary>Prefer to read the code before running it?</summary>

<br>

The commands above download `install.mjs` and `statusline-command.mjs` to a temporary folder, run `install.mjs`, and delete the folder. To do the same yourself:

```bash
git clone https://github.com/antonioavelar/claude-code-statusline.git
cd claude-code-statusline
node install.mjs
```

This works the same in Terminal, PowerShell, CMD and Git Bash. Run `node install.mjs --help` to see the options.

</details>

## What it shows

```
Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
```

| Segment | What it tells you |
|---|---|
| `Opus 4.6` | The model you're using |
| `[██░░░░░░░░ 22%]` | How full the context window is. When it fills up, Claude Code compacts the conversation. |
| `45.0k tkns` | Tokens used this session, input and output together |
| `[5h:24% 7d:36%]` | How much of your 5-hour and 7-day usage limits you've used |

Each segment only appears when Claude Code sends that data, so some accounts won't see the usage limits.

## Update, replace or remove

### Update

Run the [install command](#install) again. This also replaces any changes you made to the script (see [Customize](#customize)).

### Replace an existing status line

Add `--force` to replace a status line you already have. Your current `settings.json` is saved to `settings.json.bak` first.

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash -s -- --force
```

**Windows** (PowerShell)

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1))) --force
```

### Uninstall

This removes the script and its `statusLine` entry. Your other settings stay as they are.

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash -s -- --uninstall
```

**Windows** (PowerShell)

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1))) --uninstall
```

From a clone, use `node install.mjs --force` or `node install.mjs --uninstall` instead.

### What the installer changes

- It copies `statusline-command.mjs` into your Claude config folder: `~/.claude`, or `%USERPROFILE%\.claude` on Windows. If you've set `CLAUDE_CONFIG_DIR`, it uses that folder instead.
- It adds a `statusLine` entry to `settings.json` in that folder, and leaves your other settings as they are.
- Before changing `settings.json`, it saves a copy as `settings.json.bak`.

## Customize

Edit the installed copy: `~/.claude/statusline-command.mjs`, or `%USERPROFILE%\.claude\statusline-command.mjs` on Windows. The settings are at the top:

```js
const BAR_WIDTH = 10;  // number of cells in the context bar
const WARN_AT = 70;    // % at which a value turns yellow
const DANGER_AT = 90;  // % at which a value turns red

const COLORS = { model: "\x1b[36m", tokens: "\x1b[90m", ok: "\x1b[32m", ... };
```

To hide a segment or change the order, edit `render()` just below them. Claude Code picks up your changes the next time it redraws the status line, so there's no need to restart.

Updating replaces your edited copy, so save your changes somewhere else first.

## Troubleshooting

**`'irm' is not recognized`**<br>
You're in CMD. Open PowerShell and run the command there.

**"You already have a different status line"**<br>
The installer doesn't replace your existing one unless you ask. See [Replace an existing status line](#replace-an-existing-status-line).

**"needs Node.js 18 or later"**<br>
If you installed Claude Code with its native installer, you may not have Node.js. Install it from [nodejs.org](https://nodejs.org), open a new terminal, and run the install command again.

**"Could not read settings.json"**<br>
Your `settings.json` has a JSON error, often a trailing comma or a comment. Fix it and run the installer again.

**Nothing shows up in Claude Code**<br>
First restart Claude Code. If it's still missing, run the script by hand with some test input:

```bash
# macOS and Linux
echo '{"model":{"display_name":"Test"}}' | node ~/.claude/statusline-command.mjs
```

```powershell
# Windows (PowerShell)
'{"model":{"display_name":"Test"}}' | node "$env:USERPROFILE\.claude\statusline-command.mjs"
```

If that prints `Test`, the script works. Check whether your project sets its own `statusLine` in `.claude/settings.json` or `.claude/settings.local.json`, because those override your user settings.

**The bar shows boxes or question marks**<br>
Your terminal font is missing the `█` and `░` characters. Switch to a font that has them, such as Cascadia Code, JetBrains Mono or any [Nerd Font](https://www.nerdfonts.com).

## How it works

Every time Claude Code redraws the status line, it runs the command in your `settings.json` and sends it a JSON object on stdin. The script reads a few fields from it, prints one line with ANSI colors, and exits. It makes no network calls and writes nothing to disk. If the input is missing or broken, it prints nothing, so it can't break your session.

[`examples/sample-input.json`](examples/sample-input.json) shows the fields it reads.

<details>
<summary>Set it up by hand instead of using the installer</summary>

<br>

1. Copy `statusline-command.mjs` into your Claude config folder.
2. Add this to `settings.json` in that folder.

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

</details>

## Development

| File | What it is |
|---|---|
| `statusline-command.mjs` | The status line itself |
| `install.mjs` | The installer, the same on every OS |
| `install.sh`, `install.ps1` | The one-line installers. They download the two files above and run `install.mjs`. |
| `test/statusline.test.mjs` | Tests for the status line and the installer |
| `examples/sample-input.json` | Example of the JSON Claude Code sends |

```bash
npm test          # run the tests
npm run preview   # render the sample input in your terminal
```

The tests run the real script and installer against a temporary config folder, so they never touch your own settings. On every push, CI runs them on Linux and Windows. It also runs the one-line installers with bash, PowerShell 7 and Windows PowerShell 5.1, and runs the installed command through CMD and Git Bash. macOS isn't in CI, so run `npm test` yourself to check it.

## License

[MIT](LICENSE)
