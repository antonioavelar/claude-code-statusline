#!/usr/bin/env node
//
// Claude Code Status Line
// https://github.com/antonioavelar/claude-code-statusline
//
// Claude Code pipes a JSON object to this script on stdin; it prints one line:
//
//   Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]
//
// No dependencies, no network calls, nothing written to disk.
//

// ── Settings: edit these to customize ────────────────────────────────

const BAR_WIDTH = 10;  // number of cells in the context bar
const WARN_AT = 70;    // % at which a value turns yellow
const DANGER_AT = 90;  // % at which a value turns red

const COLORS = {
  model: "\x1b[36m",   // cyan
  tokens: "\x1b[90m",  // gray
  ok: "\x1b[32m",      // green
  warn: "\x1b[33m",    // yellow
  danger: "\x1b[31m",  // red
};

// ── Main ─────────────────────────────────────────────────────────────

if (process.stdin.isTTY) {
  console.error("This script reads Claude Code's status JSON from stdin. Try:");
  console.error("  node statusline-command.mjs < examples/sample-input.json");
  process.exit(1);
}

const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString());
    process.stdout.write(render(input));
  } catch {
    // Print nothing: an empty status line beats an error in your session.
  }
});

function render(input) {
  const parts = [];

  // Model name
  const model = input.model?.display_name;
  if (model) {
    parts.push(paint(COLORS.model, model));
  }

  // Context window usage bar
  const used = input.context_window?.used_percentage;
  if (used != null) {
    parts.push(`[${paint(colorFor(used), bar(used))} ${Math.round(used)}%]`);
  }

  // Tokens used this session (input + output)
  const total =
    (input.context_window?.total_input_tokens ?? 0) +
    (input.context_window?.total_output_tokens ?? 0);
  if (total > 0) {
    parts.push(paint(COLORS.tokens, `${formatTokens(total)} tkns`));
  }

  // Rate limits: 5-hour and 7-day windows
  const badges = [];
  const fiveHour = input.rate_limits?.five_hour?.used_percentage;
  const sevenDay = input.rate_limits?.seven_day?.used_percentage;
  if (fiveHour != null) badges.push(paint(colorFor(fiveHour), `5h:${Math.round(fiveHour)}%`));
  if (sevenDay != null) badges.push(paint(colorFor(sevenDay), `7d:${Math.round(sevenDay)}%`));
  if (badges.length) {
    parts.push(`[${badges.join(" ")}]`);
  }

  return parts.join(" ");
}

// ── Helpers ──────────────────────────────────────────────────────────

function paint(color, text) {
  return `${color}${text}\x1b[0m`;
}

function colorFor(pct) {
  if (pct >= DANGER_AT) return COLORS.danger;
  if (pct >= WARN_AT) return COLORS.warn;
  return COLORS.ok;
}

// bar(22) → "██░░░░░░░░"
function bar(pct) {
  const filled = Math.min(BAR_WIDTH, Math.max(0, Math.round((pct / 100) * BAR_WIDTH)));
  return "█".repeat(filled) + "░".repeat(BAR_WIDTH - filled);
}

// 950 → "950", 45000 → "45.0k", 1500000 → "1.5M"
function formatTokens(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}
