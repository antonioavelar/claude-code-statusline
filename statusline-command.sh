#!/bin/bash
# Claude Code custom status line
# Shows: model name | context usage bar | token count | rate limit badges

input=$(cat)

model=$(echo "$input" | jq -r '.model.display_name // empty')
used=$(echo "$input" | jq -r '.context_window.used_percentage // empty')
total_in=$(echo "$input"  | jq -r '.context_window.total_input_tokens  // 0')
total_out=$(echo "$input" | jq -r '.context_window.total_output_tokens // 0')
five_pct=$(echo "$input"  | jq -r '.rate_limits.five_hour.used_percentage  // empty')
week_pct=$(echo "$input"  | jq -r '.rate_limits.seven_day.used_percentage  // empty')

build_bar() {
  local pct="$1" width=10
  local filled=$(echo "$pct $width" | awk '{printf "%d", ($1/100)*$2}')
  local empty=$((width - filled))
  local bar=""
  for i in $(seq 1 $filled); do bar="${bar}█"; done
  for i in $(seq 1 $empty);  do bar="${bar}░"; done
  echo "$bar"
}

color_for_pct() {
  local val=$(printf "%.0f" "$1" 2>/dev/null)
  if   [ "$val" -ge 90 ]; then printf '\033[31m'
  elif [ "$val" -ge 70 ]; then printf '\033[33m'
  else                         printf '\033[32m'
  fi
}

parts=""

if [ -n "$model" ]; then
  parts=$(printf '\033[36m%s\033[0m' "$model")
fi

if [ -n "$used" ]; then
  bar=$(build_bar "$used")
  pct_fmt=$(printf "%.0f" "$used")
  color=$(color_for_pct "$used")
  parts="${parts}$(printf ' [%s%s\033[0m %s%%]' "$color" "$bar" "$pct_fmt")"
fi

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

rate_parts=""
if [ -n "$five_pct" ]; then
  five_val=$(printf "%.0f" "$five_pct")
  if   [ "$five_val" -ge 90 ]; then rc='\033[31m'
  elif [ "$five_val" -ge 70 ]; then rc='\033[33m'
  else                               rc='\033[32m'
  fi
  rate_parts="$(printf "${rc}5h:%s%%\033[0m" "$five_val")"
fi
if [ -n "$week_pct" ]; then
  week_val=$(printf "%.0f" "$week_pct")
  if   [ "$week_val" -ge 90 ]; then wc='\033[31m'
  elif [ "$week_val" -ge 70 ]; then wc='\033[33m'
  else                               wc='\033[32m'
  fi
  [ -n "$rate_parts" ] && rate_parts="${rate_parts} "
  rate_parts="${rate_parts}$(printf "${wc}7d:%s%%\033[0m" "$week_val")"
fi
if [ -n "$rate_parts" ]; then
  parts="${parts} [${rate_parts}]"
fi

printf '%b' "$parts"
