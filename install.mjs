#!/usr/bin/env node
//
// Installer for the Claude Code status line. Works on macOS, Linux and Windows.
// Run `node install.mjs --help` for options.
//

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `
Usage: node install.mjs [option]

  (no option)    Install. Leaves a status line you already have untouched.
  --force        Install, replacing a status line you already have.
  --uninstall    Remove the script and its statusLine setting.
  --help         Show this help.

Installs into $CLAUDE_CONFIG_DIR if set, otherwise ~/.claude.
`;

const README = "https://github.com/antonioavelar/claude-code-statusline";
const SCRIPT_NAME = "statusline-command.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
const settingsPath = path.join(claudeDir, "settings.json");
const target = path.join(claudeDir, SCRIPT_NAME);

// Forward slashes work in cmd, PowerShell and Git Bash alike.
const command = `node "${target.split(path.sep).join("/")}"`;

const c = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  dim: (s) => `\x1b[90m${s}\x1b[0m`,
};
const ok = (msg) => console.log(`  ${c.green("✓")} ${msg}`);
const warn = (msg) => console.log(`  ${c.yellow("!")} ${msg}`);
const skip = (msg) => console.log(`  ${c.dim("–")} ${msg}`);

function fail(msg, hint) {
  console.error(`\n  ${c.red("✗")} ${msg}`);
  if (hint) console.error(`    ${hint}`);
  console.error("");
  process.exit(1);
}

function readSettings() {
  if (!fs.existsSync(settingsPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(settingsPath, "utf8"));
  } catch {
    fail(`Could not read ${settingsPath}`, "Fix the JSON in that file (comments aren't allowed) and run again.");
  }
}

function writeSettings(settings) {
  if (fs.existsSync(settingsPath)) {
    fs.copyFileSync(settingsPath, settingsPath + ".bak");
  }
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + "\n");
}

function isOurs(statusLine) {
  return typeof statusLine?.command === "string" && statusLine.command.includes(SCRIPT_NAME);
}

function install(force) {
  console.log(`\n${c.cyan("Claude Code Status Line")} — install\n`);

  // Read settings first, so a broken settings.json stops us before any change.
  const settings = readSettings();

  fs.mkdirSync(claudeDir, { recursive: true });
  fs.copyFileSync(path.join(here, SCRIPT_NAME), target);
  ok(`Copied ${SCRIPT_NAME} to ${c.dim(claudeDir)}`);

  const existing = settings.statusLine;
  if (existing && !isOurs(existing) && !force) {
    warn("You already have a different status line, so settings.json was left alone:");
    console.log(`    ${c.dim(existing.command ?? JSON.stringify(existing))}`);
    console.log(`\n  To replace it, run the installer again with ${c.cyan("--force")}. Your settings are backed up to settings.json.bak first.`);
    console.log(`  ${c.dim(`How to pass --force: ${README}#replace-an-existing-status-line`)}\n`);
    return;
  }

  if (existing?.command === command && existing?.type === "command") {
    ok("statusLine already set");
  } else {
    settings.statusLine = { type: "command", command };
    writeSettings(settings);
    ok(`Set statusLine in ${c.dim(settingsPath)}`);
  }

  console.log(`\n  ${c.green("Done!")} Restart Claude Code to see it.\n`);
}

function uninstall() {
  console.log(`\n${c.cyan("Claude Code Status Line")} — uninstall\n`);

  const settings = readSettings();

  if (fs.existsSync(target)) {
    fs.rmSync(target);
    ok(`Removed ${SCRIPT_NAME}`);
  } else {
    skip(`${SCRIPT_NAME} was not installed`);
  }

  if (isOurs(settings.statusLine)) {
    delete settings.statusLine;
    writeSettings(settings);
    ok("Removed statusLine from settings.json");
  } else if (settings.statusLine) {
    skip(`Your statusLine runs a different script, so it was left alone: ${c.dim(settings.statusLine.command ?? "")}`);
  } else {
    skip("No statusLine in settings.json");
  }

  console.log(`\n  ${c.green("Done!")} Restart Claude Code to apply.\n`);
}

const args = process.argv.slice(2);
const known = ["--force", "--uninstall", "--help", "-h"];
const unknown = args.filter((a) => !known.includes(a));

if (args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
} else if (unknown.length) {
  console.error(`\n  ${c.red("✗")} Unknown option: ${unknown.join(" ")}`);
  console.log(HELP);
  process.exit(1);
} else if (args.includes("--uninstall")) {
  uninstall();
} else {
  install(args.includes("--force"));
}
