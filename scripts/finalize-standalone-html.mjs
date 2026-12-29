#!/usr/bin/env node
/**
 * After vite-plugin-singlefile build: replace public URL strings in bundled HTML with data URIs.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "web");
const publicDir = path.join(root, "public");
const distDir = path.join(root, "dist-standalone");
const defaultIn =
  ["index.standalone.html", "index.html"]
    .map((f) => path.join(distDir, f))
    .find((p) => fs.existsSync(p)) ?? path.join(distDir, "index.standalone.html");
const inHtml = process.argv[2] ?? defaultIn;
const outHtml =
  process.argv[3] ??
  "/cursor/stores/self/dmmm_2026/deliverables/DMMM_2026_Dashboard_CP_standalone.html";

const ASSETS = [
  ["syngenta-logo.jpg", "image/jpeg"],
  ["flagship/lighthouse.svg", "image/svg+xml"],
  ["flagship/entrepreneurs-club.svg", "image/svg+xml"],
  ["flagship/dms.svg", "image/svg+xml"],
  ["flagship/levelup.svg", "image/svg+xml"],
];

let html = fs.readFileSync(inHtml, "utf8");

for (const [rel, mime] of ASSETS) {
  const disk = path.join(publicDir, rel);
  const buf = fs.readFileSync(disk);
  const dataUri = `data:${mime};base64,${buf.toString("base64")}`;
  for (const pattern of [`/${rel}`, rel, encodeURI(`/${rel}`)]) {
    html = html.split(pattern).join(dataUri);
  }
}

// Remove any leftover external script/module loads (must be fully inline).
if (/<script[^>]+src=["'][^"']*assets\//i.test(html)) {
  console.error("ERROR: HTML still references external assets/ scripts");
  process.exit(1);
}
if (/href=["']\.\/assets\//i.test(html)) {
  console.error("ERROR: HTML still references external assets/ stylesheets");
  process.exit(1);
}

if (html.length < 500_000) {
  console.warn(`WARN: output only ${html.length} bytes (expected >500KB with data)`);
}

fs.mkdirSync(path.dirname(outHtml), { recursive: true });
fs.writeFileSync(outHtml, html);
const zipPath = outHtml.replace(/\.html$/, ".zip");
try {
  execSync(`zip -j -q "${zipPath}" "${outHtml}"`, { stdio: "inherit" });
} catch {
  /* zip optional */
}

console.log(`Wrote ${outHtml} (${(html.length / 1024).toFixed(1)} KiB)`);
if (fs.existsSync(zipPath)) {
  console.log(`Wrote ${zipPath} (${(fs.statSync(zipPath).size / 1024).toFixed(1)} KiB)`);
}