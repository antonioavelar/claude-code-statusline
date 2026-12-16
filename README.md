# Claude Code Status Line

A custom status line for [Claude Code](https://claude.ai/code) that shows model info, context usage, token count, and rate limits at a glance.

![Status Line Preview](preview.png)

## What it shows

```
Opus 4.6 [████░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
```

| Segment | Description |
|---------|-------------|
| `Opus 4.6` | Current model name (cyan) |
| `[████░░░░░░ 22%]` | Context window usage bar (green → yellow → red) |
| `45.0k tkns` | Cumulative session tokens (input + output) |
| `[5h:24% 7d:36%]` | Rate limit usage — 5-hour and 7-day windows (color-coded) |

## Install

### 1. Copy the script

```bash
cp statusline-command.sh ~/.claude/statusline-command.sh
chmod +x ~/.claude/statusline-command.sh
```

### 2. Add to your Claude Code settings

Add this to `~/.claude/settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "bash \"$HOME/.claude/statusline-command.sh\""
  }
}
```

### 3. (Optional) Enable vim mode

For the `-- INSERT --` mode indicator on the input line, add:

```json
{
  "editorMode": "vim"
}
```

### 4. Restart Claude Code

The status line appears on the next session.

## Requirements

- [Claude Code](https://claude.ai/code) with status line support
- `jq` (for JSON parsing) — install with `brew install jq` or `apt install jq`

## License

MIT
