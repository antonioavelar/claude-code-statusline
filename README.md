# Claude Code Status Line

> Know where you stand — model, context, tokens, and rate limits, always visible.

![Status Line Preview](preview.png)

Works on **macOS, Linux and Windows**. One file, no packages to install — all it needs is Node.js.

## Quick Start

```bash
git clone https://github.com/antonioavelar/claude-code-statusline.git
cd claude-code-statusline
node install.mjs
```

Restart Claude Code. That's it.

The same three commands work in Terminal, PowerShell, CMD and Git Bash.

## What You Get

```
Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
```

| Segment | What it tells you |
|---|---|
| `Opus 4.6` | Which model is running |
| `[██░░░░░░░░ 22%]` | How much of the context window you've used |
| `45.0k tkns` | Total tokens used this session (input + output) |
| `[5h:24% 7d:36%]` | How close you are to the 5-hour and 7-day rate limits |

**Colors change as you approach a limit:** green when you're fine, yellow from 70%, red from 90%.

Segments only show up when Claude Code sends the data. The rate limits, for example, only appear on plans that have them.

## Installer Options

```bash
node install.mjs              # install
node install.mjs --force      # install, replacing a status line you already have
node install.mjs --uninstall  # remove it
```

The installer:

- copies `statusline-command.mjs` into your Claude config folder (`~/.claude`, or `%USERPROFILE%\.claude` on Windows)
- adds a `statusLine` entry to `settings.json` and keeps your other settings as they are
- saves your previous settings to `settings.json.bak` before any change
- leaves an existing status line alone unless you pass `--force`
- respects `CLAUDE_CONFIG_DIR` if you've set it

## Manual Install

**1. Copy the script** into your Claude config folder:

| OS | Destination |
|---|---|
| macOS / Linux | `~/.claude/statusline-command.mjs` |
| Windows | `%USERPROFILE%\.claude\statusline-command.mjs` |

**2. Add this to `settings.json`** in the same folder, using the full path to the script:

```jsonc
// macOS / Linux
"statusLine": {
  "type": "command",
  "command": "node \"/Users/you/.claude/statusline-command.mjs\""
}

// Windows (forward slashes are fine)
"statusLine": {
  "type": "command",
  "command": "node \"C:/Users/you/.claude/statusline-command.mjs\""
}
```

**3. Restart Claude Code.**

## Optional: Vim Mode

The screenshot also shows vim-style editing (`-- INSERT --` under the input box). That's a separate Claude Code setting, unrelated to this script:

```jsonc
"editorMode": "vim"
```

## How It Works

Every time Claude Code redraws the status line, it starts the command and sends it a JSON object on stdin. The script reads it, picks out the fields above and prints one line with ANSI colors. It makes no network calls and changes nothing on disk. If the input is missing or broken, it prints nothing, so it can't break your session.

Try it without Claude Code:

```bash
node statusline-command.mjs < examples/sample-input.json
```

See [`examples/sample-input.json`](examples/sample-input.json) for the fields it uses.

## Customize

Everything is in one short file, `statusline-command.mjs`:

| Change | Where |
|---|---|
| Bar width | `BAR_WIDTH` |
| When colors turn yellow or red | the `70` / `90` in `colorForPct()` |
| Which segments show, and in what order | the blocks in `render()` |
| Colors | the ANSI codes, such as `\x1b[36m` for cyan |

After editing, run the installer again (or copy the file into your Claude config folder yourself) and restart Claude Code.

## Requirements

- [Claude Code](https://claude.ai/code)
- [Node.js](https://nodejs.org) 18 or later. If you installed Claude Code with `npm`, you already have it. Check with `node --version`.

## License

MIT
