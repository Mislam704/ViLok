import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, "..", "dist");

const requiredRoutes = [
  "index.html",
  "learn/index.html",
  "docs/index.html",
  "playground/index.html",
  "examples/index.html",
  "download/index.html",
  "security/index.html",
  "community/index.html",
  "contribute/index.html",
  "roadmap/index.html",
  "faq/index.html",
  "404.html",
  "search-index.json",
  "sitemap.xml",
  "robots.txt",
  "assets/logo.svg",
  "assets/logo-mono.svg",
  "assets/wordmark.svg",
  "assets/favicon.svg",
  "assets/og-card.svg",
  "assets/styles.css",
  "assets/site.js",
  "playground-app/vilok.wasm"
];

for (const rel of requiredRoutes) {
  assert.equal(fs.existsSync(path.join(distDir, rel)), true, `Missing build artifact: ${rel}`);
}
console.log(`All ${requiredRoutes.length} required build artifacts exist.`);

// Check internal href/src links on all generated HTML pages
const htmlFiles = [];
function findHtml(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findHtml(p);
    else if (e.name.endsWith(".html")) htmlFiles.push(p);
  }
}
findHtml(distDir);

let checkedLinks = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  // Ensure no analytics/tracking scripts
  assert.equal(/google-analytics|gtag\(|plausible|hotjar/i.test(html), false, `Tracker found in ${file}`);
  // Ensure WASM is only referenced on playground pages
  if (!file.includes("playground")) {
    assert.equal(html.includes("vilok.wasm"), false, `Unexpected WASM reference on non-playground page ${file}`);
  }
  const attrRe = /(?:href|src)="(\/[^"#?]*)(?:[#?][^"]*)?"/g;
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const target = m[1];
    let resolved = path.join(distDir, target.replace(/^\/+/, ""));
    if (target.endsWith("/")) resolved = path.join(resolved, "index.html");
    assert.equal(fs.existsSync(resolved), true, `Broken internal link in ${path.relative(distDir, file)}: ${target}`);
    checkedLinks++;
  }
}
console.log(`Verified ${checkedLinks} internal links across ${htmlFiles.length} HTML pages.`);

const searchIndex = JSON.parse(fs.readFileSync(path.join(distDir, "search-index.json"), "utf8"));
assert.ok(searchIndex.length >= 20, "Search index should contain pages, docs, and examples");
console.log(`Search index verified (${searchIndex.length} entries).`);

// Check ?example= and ?lesson= query links reference real IDs
const { EXAMPLES, LESSONS } = await import("../../playground/src/content.js");
const exIds = new Set(EXAMPLES.map((e) => e.id));
const lessonIds = new Set(LESSONS.map((l) => String(l.id)));
let queryLinks = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  for (const m of html.matchAll(/\/playground\/\?(example|lesson)=([a-z0-9-]+)/g)) {
    const [, kind, val] = m;
    if (kind === "example") assert.equal(exIds.has(val), true, `Unknown example id in ${file}: ${val}`);
    if (kind === "lesson") assert.equal(lessonIds.has(val), true, `Unknown lesson id in ${file}: ${val}`);
    queryLinks++;
  }
}
console.log(`Verified ${queryLinks} Playground deep-links.`);

console.log("All website QA tests passed.");
