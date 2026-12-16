#!/usr/bin/env bash
#
# One-line installer for macOS and Linux:
#
#   curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash
#
# Options go after `bash -s --`, for example:
#
#   curl -fsSL https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.sh | bash -s -- --uninstall
#
# Downloads the two script files to a temporary folder and runs install.mjs.

set -eo pipefail

# Wrapped in a function so a partly downloaded script never runs.
main() {
  local source="${STATUSLINE_SOURCE:-https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main}"

  if ! command -v node >/dev/null 2>&1; then
    echo "Claude Code Status Line needs Node.js 18 or later. Get it from https://nodejs.org and run this again." >&2
    exit 1
  fi

  local tmp
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT

  for file in install.mjs statusline-command.mjs; do
    if [ -d "$source" ]; then
      cp "$source/$file" "$tmp/$file"
    else
      curl -fsSL "$source/$file" -o "$tmp/$file"
    fi
  done

  node "$tmp/install.mjs" "$@"
}

main "$@"
