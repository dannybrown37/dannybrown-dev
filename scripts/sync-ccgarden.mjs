#!/usr/bin/env node
// Regenerates the homepage garden from local Claude Code history, rounds the
// coordinates down to display precision, and stages it.
//
// The session logs live only in ~/.claude on Danny's machine -- GitHub Actions
// can never build this -- so it has to be produced here at commit time.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { bedRepos, unlistedRepos } from "../src/lib/garden-repos.ts";
import { roundSvgPrecision } from "../src/lib/round-svg-precision.ts";

const OWNER = "dannybrown37";
const SOURCE = join(homedir(), ".claude", "ccgarden-plot.svg");
const TARGET = join(import.meta.dirname, "..", "public", "ccgarden-plot.svg");

const force = process.argv.includes("--force");

// Each regeneration is a fresh ~88KB blob that git cannot delta against the
// previous day's, so cap it at one per day. The tree's rings are per-day
// anyway; intraday leaves land on tomorrow's first commit.
function alreadyFreshToday() {
  if (!existsSync(TARGET)) return false;
  const modified = statSync(TARGET).mtime.toDateString();
  return modified === new Date().toDateString();
}

function publicRepos() {
  const out = execFileSync(
    "gh",
    [
      "repo",
      "list",
      OWNER,
      "--visibility",
      "public",
      "--limit",
      "1000",
      "--json",
      "name",
      "--jq",
      ".[].name",
    ],
    { encoding: "utf8" },
  );
  const names = out.split("\n").filter(Boolean);
  if (names.length === 0) throw new Error("gh returned no public repos");
  return names;
}

function renderGarden(extraArgs) {
  execFileSync(
    "ccgarden",
    ["--plot", "--poster", "--no-open", "--output", SOURCE, ...extraArgs],
    { stdio: "ignore" },
  );
  return readFileSync(SOURCE, "utf8");
}

// ccgarden can only exclude, so render once to learn which repos it draws,
// then re-render without the ones GitHub doesn't confirm as public. The
// second pass skips recording so both passes see the same data.
function renderPublicGarden() {
  const allowed = publicRepos();
  const first = renderGarden([]);
  if (bedRepos(first).length === 0) {
    throw new Error("no beds found; ccgarden output format changed?");
  }
  const hidden = unlistedRepos(bedRepos(first), allowed);
  const svg =
    hidden.length === 0
      ? first
      : renderGarden([
          "--no-record",
          ...hidden.flatMap((repo) => ["--exclude-repo", repo]),
        ]);
  const leaked = unlistedRepos(bedRepos(svg), allowed);
  if (leaked.length > 0) {
    throw new Error(`non-public repos still drawn: ${leaked.length}`);
  }
  return svg;
}

function run() {
  if (!force && alreadyFreshToday()) {
    console.log("ccgarden: already regenerated today, skipping");
    return;
  }

  let svg;
  try {
    svg = renderPublicGarden();
  } catch (error) {
    console.warn(`ccgarden: skipped (${error.message})`);
    return;
  }

  const rounded = roundSvgPrecision(svg);
  writeFileSync(TARGET, rounded);
  execFileSync("git", ["add", TARGET]);

  const kb = (bytes) => (Buffer.byteLength(bytes) / 1024).toFixed(0);
  console.log(
    `ccgarden: refreshed public/ccgarden-plot.svg (${kb(rounded)}KB) and staged it`,
  );
}

run();
