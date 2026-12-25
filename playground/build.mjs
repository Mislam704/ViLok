import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const wasmSrc = path.join(repoRoot, "target", "wasm32-unknown-unknown", "release", "vilok.wasm");
const distDir = path.join(here, "dist");

if (!fs.existsSync(wasmSrc)) {
  console.error(`Missing WebAssembly binary at ${wasmSrc}`);
  console.error("Build it first with:");
  console.error("  cargo rustc --lib --crate-type cdylib --target wasm32-unknown-unknown --release --locked");
  process.exit(1);
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, "src"), { recursive: true });

const copies = [
  ["index.html", "index.html"],
  ["src/styles.css", "src/styles.css"],
  ["src/highlighter.js", "src/highlighter.js"],
  ["src/content.js", "src/content.js"],
  ["src/worker.js", "src/worker.js"],
  ["src/app.js", "src/app.js"]
];

for (const [srcRel, destRel] of copies) {
  fs.copyFileSync(path.join(here, srcRel), path.join(distDir, destRel));
}

fs.copyFileSync(wasmSrc, path.join(distDir, "vilok.wasm"));

let total = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else total += fs.statSync(p).size;
  }
}
walk(distDir);
const wasmSize = fs.statSync(path.join(distDir, "vilok.wasm")).size;
console.log(`Built playground/dist/ (${total} bytes total, vilok.wasm: ${wasmSize} bytes)`);
