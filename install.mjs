#!/usr/bin/env node
//
// Cross-platform installer for the Claude Code status line.
//
//   node install.mjs              install (keeps an existing statusLine untouched)
//   node install.mjs --force      install and replace an existing statusLine
//   node install.mjs --uninstall  remove the script and the statusLine setting
//

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_NAME = "statusline-command.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
const settingsPath = path.join(claudeDir, "settings.json");
const target = path.join(claudeDir, SCRIPT_NAME);

// Forward slashes work in cmd, PowerShell and Git Bash alike.
const command = `node "${target.split(path.sep).join("/")}"`;

const args = process.argv.slice(2);
const force = args.includes("--force");
const uninstall = args.includes("--uninstall");

const c = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  dim: (s) => `\x1b[90m${s}\x1b[0m`,
};
const ok = (msg) => console.log(`  ${c.green("✓")} ${msg}`);
const warn = (msg) => console.log(`  ${c.yellow("!")} ${msg}`);
const skip = (msg) => console.log(`  ${c.dim("–")} ${msg}`);

function readSettings() {
  if (!fs.existsSync(settingsPath)) return {};
  const raw = fs.readFileSync(settingsPath, "utf8");
  try {
    return JSON.parse(raw);
  } catch {
    console.error(`\n  ${c.yellow("Could not parse")} ${settingsPath}`);
    console.error("  Fix the JSON (or remove comments) and run again.\n");
    process.exit(1);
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

function install() {
  console.log(`\n${c.cyan("Claude Code Status Line")} — installer\n`);

  fs.mkdirSync(claudeDir, { recursive: true });
  fs.copyFileSync(path.join(here, SCRIPT_NAME), target);
  ok(`Copied ${SCRIPT_NAME} to ${c.dim(claudeDir)}`);

  const settings = readSettings();
  const existing = settings.statusLine;

  if (existing && !isOurs(existing) && !force) {
    warn("You already have a different statusLine in settings.json — left it alone.");
    console.log(`    ${c.dim("Run again with --force to replace it (a .bak copy is kept).")}`);
  } else {
    settings.statusLine = { type: "command", command };
    writeSettings(settings);
    ok(`Set statusLine in ${c.dim(settingsPath)}`);
  }

  console.log(`\n  ${c.green("Done!")} Restart Claude Code to see it.\n`);
}

function remove() {
  console.log(`\n${c.cyan("Claude Code Status Line")} — uninstall\n`);

  if (fs.existsSync(target)) {
    fs.rmSync(target);
    ok(`Removed ${SCRIPT_NAME}`);
  } else {
    skip(`${SCRIPT_NAME} not found`);
  }

  const settings = readSettings();
  if (isOurs(settings.statusLine)) {
    delete settings.statusLine;
    writeSettings(settings);
    ok("Removed statusLine from settings.json");
  } else {
    skip("statusLine is not ours — left it alone");
  }

  console.log(`\n  ${c.green("Done!")} Restart Claude Code to apply.\n`);
}

uninstall ? remove() : install();
