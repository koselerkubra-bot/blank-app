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
await page.goto(fileUrl, { waitUntil: "networkidle" });
await page.getByRole("heading", { name: "Regional comparison" }).scrollIntoViewIfNeeded();
const text = await page.locator("body").innerText();
if (text.includes("India") && text.match(/Regional comparison[\s\S]{0,400}/)?.[0]?.includes("India\n")) {
  throw new Error("Separate India region label near comparison");
}
if (!text.includes("AMEA")) throw new Error("AMEA not visible");
await page.screenshot({ path: out });
await browser.close();
console.log("OK", out);