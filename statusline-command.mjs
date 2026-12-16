#!/usr/bin/env node
//
// Claude Code Status Line (cross-platform)
// https://github.com/antonioavelar/claude-code-statusline
//
// Reads JSON from stdin (piped by Claude Code) and prints a formatted
// status line with ANSI colors. No network calls, no dependencies.
//
// Output: Opus 4.6 [████░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
//

const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString());
    process.stdout.write(render(input));
  } catch {
    // Silent fail — empty status line is better than an error
  }
});

function render(input) {
  const parts = [];

  // Model name (cyan)
  const model = input.model?.display_name;
  if (model) {
    parts.push(`\x1b[36m${model}\x1b[0m`);
  }

  // Context window usage bar
  const used = input.context_window?.used_percentage;
  if (used != null) {
    const bar = buildBar(used);
    const pct = Math.round(used);
    const color = colorForPct(used);
    parts.push(`[${color}${bar}\x1b[0m ${pct}%]`);
  }

  // Session token counter
  const totalIn = input.context_window?.total_input_tokens ?? 0;
  const totalOut = input.context_window?.total_output_tokens ?? 0;
  const total = totalIn + totalOut;
  if (total > 0) {
    parts.push(`\x1b[90m${formatTokens(total)} tkns\x1b[0m`);
  }

  // Rate limit badges [5h:24% 7d:36%]
  const fiveHour = input.rate_limits?.five_hour?.used_percentage;
  const sevenDay = input.rate_limits?.seven_day?.used_percentage;
  const badges = [];
  if (fiveHour != null) badges.push(rateBadge("5h", fiveHour));
  if (sevenDay != null) badges.push(rateBadge("7d", sevenDay));
  if (badges.length) {
    parts.push(`[${badges.join(" ")}]`);
  }

  return parts.join(" ");
}

// ── Helpers ──────────────────────────────────────────────────────────

const BAR_WIDTH = 10;

function buildBar(pct) {
  const filled = Math.min(BAR_WIDTH, Math.max(0, Math.round((pct / 100) * BAR_WIDTH)));
  return "█".repeat(filled) + "░".repeat(BAR_WIDTH - filled);
}

function colorForPct(pct) {
  if (pct >= 90) return "\x1b[31m"; // red
  if (pct >= 70) return "\x1b[33m"; // yellow
  return "\x1b[32m";                // green
}

function rateBadge(label, pct) {
  const val = Math.round(pct);
  return `${colorForPct(pct)}${label}:${val}%\x1b[0m`;
}

function formatTokens(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}
