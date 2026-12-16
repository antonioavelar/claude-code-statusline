#!/bin/bash
set -e

CLAUDE_DIR="$HOME/.claude"
SETTINGS="$CLAUDE_DIR/settings.json"
TARGET="$CLAUDE_DIR/statusline-command.sh"

GREEN='\033[32m'
DIM='\033[90m'
RESET='\033[0m'

echo ""
echo "Uninstalling Claude Code Status Line..."
echo ""

if [ -f "$TARGET" ]; then
  rm "$TARGET"
  echo -e "  ${GREEN}✓${RESET} Removed statusline-command.sh"
else
  echo -e "  ${DIM}—${RESET} statusline-command.sh not found, skipping"
fi

if [ -f "$SETTINGS" ] && jq -e '.statusLine' "$SETTINGS" &>/dev/null; then
  updated=$(jq 'del(.statusLine)' "$SETTINGS")
  echo "$updated" > "$SETTINGS"
  echo -e "  ${GREEN}✓${RESET} Removed statusLine from settings.json"
else
  echo -e "  ${DIM}—${RESET} No statusLine in settings.json, skipping"
fi

echo ""
echo -e "  ${GREEN}Done!${RESET} Restart Claude Code to apply."
echo ""
