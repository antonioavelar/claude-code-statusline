import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "statusline-command.mjs");
const installer = path.join(root, "install.mjs");
const sample = fs.readFileSync(path.join(root, "examples", "sample-input.json"), "utf8");

const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const GREEN = "\x1b[32m";
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");

function statusline(input) {
  const text = typeof input === "string" ? input : JSON.stringify(input);
  const r = spawnSync(process.execPath, [script], { input: text, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

function runInstaller(dir, ...args) {
  return spawnSync(process.execPath, [installer, ...args], {
    encoding: "utf8",
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
  });
}

function tempConfigDir(settings) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "statusline-test-"));
  if (settings) fs.writeFileSync(path.join(dir, "settings.json"), JSON.stringify(settings));
  return dir;
}

const readSettings = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "settings.json"), "utf8"));

// ── Status line ──────────────────────────────────────────────────────

test("renders the sample input", () => {
  assert.equal(
    stripAnsi(statusline(sample)),
    "Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]",
  );
});

test("colors values by how close they are to the limit", () => {
  const out = statusline({
    context_window: { used_percentage: 75 },
    rate_limits: { five_hour: { used_percentage: 95 }, seven_day: { used_percentage: 10 } },
  });
  assert.ok(out.includes(`${YELLOW}████████░░`), "context at 75% is yellow");
  assert.ok(out.includes(`${RED}5h:95%`), "5h at 95% is red");
  assert.ok(out.includes(`${GREEN}7d:10%`), "7d at 10% is green");
});

test("keeps the bar inside its width above 100%", () => {
  assert.equal(stripAnsi(statusline({ context_window: { used_percentage: 120 } })), "[██████████ 120%]");
});

test("formats token counts", () => {
  const tokens = (n) => stripAnsi(statusline({ context_window: { total_input_tokens: n } }));
  assert.equal(tokens(950), "950 tkns");
  assert.equal(tokens(45_000), "45.0k tkns");
  assert.equal(tokens(1_500_000), "1.5M tkns");
});

test("leaves out segments with no data", () => {
  assert.equal(stripAnsi(statusline({ model: { display_name: "Sonnet" } })), "Sonnet");
  assert.equal(statusline({}), "");
});

test("prints nothing for broken input", () => {
  assert.equal(statusline("not json"), "");
  assert.equal(statusline(""), "");
});

// ── Installer ────────────────────────────────────────────────────────

test("installs into an empty config folder, and the installed command works", () => {
  const dir = tempConfigDir();
  const r = runInstaller(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(dir, "statusline-command.mjs")));

  const { statusLine } = readSettings(dir);
  assert.equal(statusLine.type, "command");

  // Run the exact command from settings.json through the OS default shell,
  // the way Claude Code would.
  const out = execSync(statusLine.command, { input: sample, encoding: "utf8" });
  assert.equal(stripAnsi(out), "Opus 4.6 [██░░░░░░░░ 22%] 45.0k tkns [5h:24% 7d:36%]");
});

test("keeps other settings and an existing status line", () => {
  const dir = tempConfigDir({ model: "opus", statusLine: { type: "command", command: "my-own-script" } });
  const r = runInstaller(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readSettings(dir), { model: "opus", statusLine: { type: "command", command: "my-own-script" } });
});

test("--force replaces an existing status line and keeps a backup", () => {
  const dir = tempConfigDir({ model: "opus", statusLine: { type: "command", command: "my-own-script" } });
  const r = runInstaller(dir, "--force");
  assert.equal(r.status, 0, r.stderr);

  const settings = readSettings(dir);
  assert.equal(settings.model, "opus");
  assert.ok(settings.statusLine.command.includes("statusline-command.mjs"));

  const backup = JSON.parse(fs.readFileSync(path.join(dir, "settings.json.bak"), "utf8"));
  assert.equal(backup.statusLine.command, "my-own-script");
});

test("--uninstall removes only what it added", () => {
  const dir = tempConfigDir({ model: "opus" });
  runInstaller(dir);
  const r = runInstaller(dir, "--uninstall");
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readSettings(dir), { model: "opus" });
  assert.ok(!fs.existsSync(path.join(dir, "statusline-command.mjs")));
});

test("--uninstall leaves someone else's status line alone", () => {
  const dir = tempConfigDir({ statusLine: { type: "command", command: "my-own-script" } });
  runInstaller(dir, "--uninstall");
  assert.equal(readSettings(dir).statusLine.command, "my-own-script");
});

test("a broken settings.json stops the install before any change", () => {
  const dir = tempConfigDir();
  fs.writeFileSync(path.join(dir, "settings.json"), "{ not json");
  const r = runInstaller(dir);
  assert.equal(r.status, 1);
  assert.ok(!fs.existsSync(path.join(dir, "statusline-command.mjs")));
});

test("--help and unknown options change nothing", () => {
  const dir = tempConfigDir();
  assert.equal(runInstaller(dir, "--help").status, 0);
  assert.equal(runInstaller(dir, "--uninstal").status, 1);
  assert.deepEqual(fs.readdirSync(dir), []);
});
