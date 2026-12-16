# Claude Code Status Line

> Know where you stand — model, context, tokens, and rate limits, always visible.

![Status Line Preview](preview.png)

## Quick Start

```bash
git clone https://github.com/antonioavelar/claude-code-statusline.git
cd claude-code-statusline
bash install.sh
```

Restart Claude Code. That's it.

## What You Get

```
Opus 4.6 [████░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
```

| Segment | What it tells you |
|---|---|
| `Opus 4.6` | Which model is running |
| `[████░░░░░░ 22%]` | How much of the context window you've used |
| `45.0k tkns` | Total tokens consumed this session (in + out) |
| `[5h:24% 7d:36%]` | How close you are to the 5-hour and 7-day rate limits |

**Colors change as you approach limits** — green when you're fine, yellow when you should be aware, red when you're close to hitting a wall.

## Manual Install

If you prefer to do it yourself:

**1. Copy the script**

```bash
cp statusline-command.sh ~/.claude/statusline-command.sh
chmod +x ~/.claude/statusline-command.sh
```

**2. Add to `~/.claude/settings.json`**

```jsonc
{
  // ... your existing settings ...
  "statusLine": {
    "type": "command",
    "command": "bash \"$HOME/.claude/statusline-command.sh\""
  }
}
```

**3. Restart Claude Code**

## Optional: Vim Mode

The screenshot also shows vim-style keybindings (`-- INSERT --` on the input line). To enable that:

```jsonc
{
  // ... your existing settings ...
  "editorMode": "vim"
}
```

## How It Works

Claude Code pipes a JSON object into the status line command on every render. The script reads it with `jq`, extracts the fields it cares about, and prints a formatted string with ANSI colors. No network calls, no dependencies beyond `jq`.

<details>
<summary>Example JSON input from Claude Code</summary>

```json
{
  "model": {
    "display_name": "Opus 4.6"
  },
  "context_window": {
    "used_percentage": 22.0,
    "total_input_tokens": 40000,
    "total_output_tokens": 5000
  },
  "rate_limits": {
    "five_hour": {
      "used_percentage": 24.0
    },
    "seven_day": {
      "used_percentage": 36.0
    }
  }
}
```

</details>

## Customization

The script is intentionally simple — edit `statusline-command.sh` to fit your style:

- **Bar width** — change `width=10` in `build_bar()` to make it wider or narrower
- **Color thresholds** — adjust the `70` / `90` values in `color_for_pct()` to change when yellow and red kick in
- **Segments** — remove or reorder any `if` block to hide a segment or change the layout
- **Colors** — swap the ANSI codes (e.g., `\033[36m` for cyan) to your preferred palette

## Requirements

- [Claude Code](https://claude.ai/code) with status line support
- [`jq`](https://jqlang.github.io/jq/) — `brew install jq` / `apt install jq` / `choco install jq`

## Uninstall

```bash
bash uninstall.sh
```

Or manually: delete `~/.claude/statusline-command.sh` and remove the `statusLine` key from `~/.claude/settings.json`.

## License

MIT
