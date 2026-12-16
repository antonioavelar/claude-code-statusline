#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CLAUDE_DIR="$HOME/.claude"
SETTINGS="$CLAUDE_DIR/settings.json"
TARGET="$CLAUDE_DIR/statusline-command.sh"

# Colors
GREEN='\033[32m'
CYAN='\033[36m'
YELLOW='\033[33m'
DIM='\033[90m'
RESET='\033[0m'

echo ""
echo -e "${CYAN}Claude Code Status Line${RESET} — installer"
echo ""

# Check for jq
if ! command -v jq &>/dev/null; then
  echo -e "${YELLOW}jq is required but not installed.${RESET}"
  echo ""
  if command -v brew &>/dev/null; then
    echo "  brew install jq"
  elif command -v apt-get &>/dev/null; then
    echo "  sudo apt-get install jq"
  else
    echo "  Install jq from https://jqlang.github.io/jq/download/"
  fi
  echo ""
  exit 1
fi

# Check for Claude Code config dir
if [ ! -d "$CLAUDE_DIR" ]; then
  echo -e "${YELLOW}~/.claude directory not found.${RESET}"
  echo "Run Claude Code at least once first, then re-run this installer."
  exit 1
fi

# Copy the script
cp "$SCRIPT_DIR/statusline-command.sh" "$TARGET"
chmod +x "$TARGET"
echo -e "  ${GREEN}✓${RESET} Installed statusline-command.sh"

# Update settings.json
if [ -f "$SETTINGS" ]; then
  existing=$(cat "$SETTINGS")
else
  existing="{}"
fi

# Check if statusLine is already configured
if echo "$existing" | jq -e '.statusLine' &>/dev/null; then
  echo -e "  ${YELLOW}⚠${RESET} statusLine already set in settings.json — skipping"
  echo -e "    ${DIM}To use this one, replace the statusLine block manually${RESET}"
else
  updated=$(echo "$existing" | jq '. + {"statusLine": {"type": "command", "command": "bash \"$HOME/.claude/statusline-command.sh\""}}')
  echo "$updated" > "$SETTINGS"
  echo -e "  ${GREEN}✓${RESET} Added statusLine to settings.json"
fi

echo ""
echo -e "  ${GREEN}Done!${RESET} Restart Claude Code to see the status line."
echo ""
echo -e "  ${DIM}Optional: add \"editorMode\": \"vim\" to settings.json for vim keybindings${RESET}"
echo ""
