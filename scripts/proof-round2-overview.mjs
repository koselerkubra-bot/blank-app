#!/usr/bin/env node
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web", "package.json"));
const { chromium } = require("playwright");

const html = process.argv[2];
const out = process.argv[3];
const fileUrl = `file://${path.resolve(html)}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
await page.goto(fileUrl, { waitUntil: "networkidle", timeout: 120_000 });
await page.waitForTimeout(4000);
const body = await page.locator("body").innerText();
const daRow =
  /Data & Analyt/i.test(body) && /1\.9\s*2\.3/.test(body.replace(/\s+/g, " "));
if (!daRow) {
  throw new Error("D&A same-41 1.9→2.3 not visible in overview capability table");
}
if (!/all 45 CP/i.test(body)) {
  throw new Error("all-45 CP 2026 series label not found");
}
await page.getByText(/Capability averages/i).first().scrollIntoViewIfNeeded();
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log("OK", out);