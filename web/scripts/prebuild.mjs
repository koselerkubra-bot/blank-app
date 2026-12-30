#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const py = path.join(repoRoot, "scripts", "build_dashboard_data.py");
const xlsx = path.join(repoRoot, "data", "DMMM_2026_Dashboard_Data.xlsx");
const bundle = path.join(here, "../src/data/markets.generated.json");

if (existsSync(py) && existsSync(xlsx)) {
  const r = spawnSync("python3", [py], { stdio: "inherit", cwd: repoRoot });
  process.exit(r.status ?? 1);
}

if (!existsSync(bundle)) {
  console.error("Missing markets.generated.json and cannot regenerate (no repo data/).");
  process.exit(1);
}

console.log("Using committed markets.generated.json (hosted build has no xlsx).");