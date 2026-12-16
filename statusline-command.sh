#!/bin/bash
#
# Claude Code Status Line
# https://github.com/antonioavelar/claude-code-statusline
#
# Reads JSON from stdin (piped by Claude Code) and prints a formatted
# status line with ANSI colors. No network calls, no side effects.
#
# Output: Opus 4.6 [████░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
#

input=$(cat)

# ── Extract fields ──────────────────────────────────────────────────

model=$(echo "$input" | jq -r '.model.display_name // empty')
used=$(echo "$input" | jq -r '.context_window.used_percentage // empty')
total_in=$(echo "$input"  | jq -r '.context_window.total_input_tokens  // 0')
total_out=$(echo "$input" | jq -r '.context_window.total_output_tokens // 0')
five_pct=$(echo "$input"  | jq -r '.rate_limits.five_hour.used_percentage  // empty')
week_pct=$(echo "$input"  | jq -r '.rate_limits.seven_day.used_percentage  // empty')

# ── Helpers ─────────────────────────────────────────────────────────

# Renders a progress bar: build_bar 22 → "██░░░░░░░░"
build_bar() {
  local pct="$1" width=10
  local filled=$(echo "$pct $width" | awk '{printf "%d", ($1/100)*$2}')
  local empty=$((width - filled))
  local bar=""
  for i in $(seq 1 $filled); do bar="${bar}█"; done
  for i in $(seq 1 $empty);  do bar="${bar}░"; done
  echo "$bar"
}

# Returns an ANSI color code: green < 70%, yellow < 90%, red >= 90%
color_for_pct() {
  local val=$(printf "%.0f" "$1" 2>/dev/null)
  if   [ "$val" -ge 90 ]; then printf '\033[31m'   # red
  elif [ "$val" -ge 70 ]; then printf '\033[33m'   # yellow
  else                         printf '\033[32m'   # green
  fi
}

# Applies the same color logic to a rate-limit value, returns "label:val%"
rate_badge() {
  local label="$1" pct="$2"
  local val=$(printf "%.0f" "$pct")
  local color
  if   [ "$val" -ge 90 ]; then color='\033[31m'
  elif [ "$val" -ge 70 ]; then color='\033[33m'
  else                         color='\033[32m'
  fi
  printf "${color}%s:%s%%\033[0m" "$label" "$val"
}

# ── Build output ────────────────────────────────────────────────────

parts=""

# Model name (cyan)
if [ -n "$model" ]; then
  parts=$(printf '\033[36m%s\033[0m' "$model")
fi

# Context window usage bar
if [ -n "$used" ]; then
  bar=$(build_bar "$used")
  pct_fmt=$(printf "%.0f" "$used")
  color=$(color_for_pct "$used")
  parts="${parts}$(printf ' [%s%s\033[0m %s%%]' "$color" "$bar" "$pct_fmt")"
fi

# Session token counter (auto-scales: 1234 → "1.2k", 1234567 → "1.2M")
if [ "$total_in" -gt 0 ] 2>/dev/null || [ "$total_out" -gt 0 ] 2>/dev/null; then
  total=$(( total_in + total_out ))
  if [ "$total" -ge 1000000 ]; then
    tok_fmt=$(awk "BEGIN {printf \"%.1fM\", $total/1000000}")
  elif [ "$total" -ge 1000 ]; then
    tok_fmt=$(awk "BEGIN {printf \"%.1fk\", $total/1000}")
  else
    tok_fmt="$total"
  fi
  parts="${parts}$(printf ' \033[90m%s tkns\033[0m' "$tok_fmt")"
fi

# Rate limit badges [5h:24% 7d:36%]
rate_parts=""
if [ -n "$five_pct" ]; then
  rate_parts="$(rate_badge "5h" "$five_pct")"
fi
if [ -n "$week_pct" ]; then
  [ -n "$rate_parts" ] && rate_parts="${rate_parts} "
  rate_parts="${rate_parts}$(rate_badge "7d" "$week_pct")"
fi
if [ -n "$rate_parts" ]; then
  parts="${parts} [${rate_parts}]"
fi

printf '%b' "$parts"
