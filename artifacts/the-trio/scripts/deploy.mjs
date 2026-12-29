#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const remote = "https://github.com/chasseuragace/chasseuragace.github.io.git";
const temporary = mkdtempSync(join(tmpdir(), "trio-publish-"));
const checkout = join(temporary, "site");
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: "inherit" });

try {
  run("pnpm", ["run", "build"], projectRoot);
  const dist = join(projectRoot, "dist/public");
  if (!existsSync(join(dist, "index.html"))) throw new Error("Build output missing");
  run("git", ["clone", "--single-branch", "--branch", "main", remote, checkout], temporary);
  // Remove tracked publishing files in the temporary checkout only.
  run("git", ["rm", "-r", "--ignore-unmatch", "."], checkout);
  cpSync(dist, checkout, { recursive: true });
  cpSync(join(dist, "index.html"), join(checkout, "404.html"));
  writeFileSync(join(checkout, ".nojekyll"), "");
  run("git", ["add", "-A"], checkout);
  const changed = execFileSync("git", ["status", "--porcelain"], { cwd: checkout, encoding: "utf8" }).trim();
  if (changed) {
    run("git", ["commit", "-m", "Publish updated portfolio website"], checkout);
    run("git", ["push", "origin", "HEAD:main"], checkout);
  } else {
    console.log("Published site is already up to date.");
  }
  console.log("Published to https://chasseuragace.github.io/");
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
