#!/usr/bin/env node
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web", "package.json"));
const { chromium } = require("playwright");

const htmlPath = process.argv[2];
const proofPng = process.argv[3];
if (!htmlPath || !proofPng) {
  console.error("Usage: verify-standalone-file.mjs <standalone.html> <proof.png>");
  process.exit(1);
}

const stat = fs.statSync(htmlPath);
if (stat.size < 500_000) {
  console.error(`File too small: ${stat.size} bytes`);
  process.exit(1);
}
const raw = fs.readFileSync(htmlPath, "utf8");
if (/<script[^>]+src=["'][^"']+assets\//i.test(raw)) {
  console.error("External script src to assets/ still present");
  process.exit(1);
}

const fileUrl = `file://${path.resolve(htmlPath)}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
try {
  await page.goto(fileUrl, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForSelector("text=Global overview", { timeout: 30_000 });
  const rootText = await page.locator("#root").innerText();
  if (rootText.length < 200) {
    throw new Error(`#root too empty (${rootText.length} chars)`);
  }
  await page.screenshot({ path: proofPng, fullPage: false });
  console.log(`OK: loaded file://, screenshot ${proofPng}`);
} finally {
  await browser.close();
}