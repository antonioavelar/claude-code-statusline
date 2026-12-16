# Claude Code Status Line

[![test](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml/badge.svg)](https://github.com/antonioavelar/claude-code-statusline/actions/workflows/test.yml)

See your model, context usage, tokens and rate limits at a glance, right under the Claude Code input box.

![Status line preview](preview.png)

<sub>The top line is this status line. The line below it is Claude Code's own (vim mode, auto mode and background agents).</sub>

- **Works on macOS, Linux and Windows.** Tested on all three on every push.
- **One small file, no packages.** All it needs is Node.js.
- **Safe to try.** The installer backs up your settings, and `--uninstall` puts them back.

## Install

You need [Node.js](https://nodejs.org) 18 or later. Check with `node --version`.

```bash
git clone https://github.com/antonioavelar/claude-code-statusline.git
cd claude-code-statusline
node install.mjs
```

Restart Claude Code and the status line appears.

These commands work the same in Terminal, PowerShell, CMD and Git Bash. No git? Use **Code → Download ZIP** on GitHub, unzip it, and run `node install.mjs` inside the folder.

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

```bash
node install.mjs              # install
node install.mjs --force      # install, replacing a status line you already have
node install.mjs --uninstall  # remove it
node install.mjs --help       # show these options
```

What the installer does:

- Copies `statusline-command.mjs` into your Claude config folder: `~/.claude`, or `%USERPROFILE%\.claude` on Windows. If you've set `CLAUDE_CONFIG_DIR`, it uses that instead.
- Adds a `statusLine` entry to `settings.json` in that folder. Your other settings stay as they are.
- Saves a copy of your settings to `settings.json.bak` before changing anything.
- Leaves a status line you already have alone, unless you pass `--force`.

To update later, run `git pull` and then `node install.mjs` again.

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

The settings are at the top of `statusline-command.mjs`:

```js
const BAR_WIDTH = 10;  // number of cells in the context bar
const WARN_AT = 70;    // % at which a value turns yellow
const DANGER_AT = 90;  // % at which a value turns red

const COLORS = { model: "\x1b[36m", tokens: "\x1b[90m", ok: "\x1b[32m", ... };
```

To hide a segment or change the order, edit `render()` just below them. Then run `node install.mjs` again to copy your version over, and restart Claude Code.

## Troubleshooting

**Nothing shows up.** Run the command from your `settings.json` by hand with the sample input. On macOS or Linux:

```bash
node ~/.claude/statusline-command.mjs < examples/sample-input.json
```

You should see the status line. If you get `node: command not found`, install Node.js. If it works here but not in Claude Code, check that no other settings file sets its own `statusLine`, such as `.claude/settings.json` or `.claude/settings.local.json` in your project.

**`Could not read settings.json`.** The file has a JSON error, often a trailing comma or a comment. Fix it and run the installer again.

**It still shows your old status line.** You already had one. Run `node install.mjs --force` to replace it.

**The bar looks like boxes or question marks.** Your terminal font is missing the `█` and `░` characters. Switch to a font that has them, such as any [Nerd Font](https://www.nerdfonts.com), Cascadia Code or JetBrains Mono.

## How it works

Every time Claude Code redraws the status line, it runs the command in `settings.json` and sends it a JSON object on stdin. The script picks out a few fields, prints one line with ANSI colors, and exits. It makes no network calls and writes nothing to disk. If the input is missing or broken, it prints nothing, so it can't break your session.

[`examples/sample-input.json`](examples/sample-input.json) shows the fields it reads.

## Development

```bash
npm test          # run the tests
npm run preview   # render the sample input
```

The tests run the real script and installer against a temporary config folder, so they never touch your own settings. CI runs them on macOS, Linux and Windows with Node 18 and the latest LTS.

## License

[MIT](LICENSE)
