import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { renderMarkdown, escapeHtml } from "./src/markdown.mjs";
import { EXAMPLES, LESSONS, AI_PROMPT_TEMPLATE } from "../playground/src/content.js";
import { tokenizeLine } from "../playground/src/highlighter.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const distDir = path.join(here, "dist");
const docsDir = path.join(repoRoot, "docs");
const wasmSrc = path.join(repoRoot, "target", "wasm32-unknown-unknown", "release", "vilok.wasm");

const REPO_URL = "https://github.com/sazid63/ViLok";
const BOARD_URL = "https://github.com/users/sazid63/projects/2/views/1";

function readVersion() {
  const cargo = fs.readFileSync(path.join(repoRoot, "Cargo.toml"), "utf8");
  const m = cargo.match(/^version\s*=\s*"([^"]+)"/m);
  return m ? m[1] : "0.2.0";
}

const VERSION = readVersion();

function highlightViLok(code) {
  return code
    .split("\n")
    .map((line) =>
      tokenizeLine(line)
        .map((tok) => {
          const t = escapeHtml(tok.text);
          if (tok.type === "plain" || tok.type === "var") return t;
          const cls = {
            string: "tok-str",
            block: "tok-blk",
            cmd: "tok-cmd",
            op: "tok-op",
            kw: "tok-kw",
            num: "tok-num"
          }[tok.type];
          return cls ? `<span class="${cls}">${t}</span>` : t;
        })
        .join("")
    )
    .join("\n");
}

function codeBlock(code, lang = "vilok") {
  const body = lang === "vilok" ? highlightViLok(code) : escapeHtml(code);
  return `<div class="code-block" data-lang="${escapeHtml(lang)}">` +
    `<button class="copy-code-btn" type="button" data-copy>Copy</button>` +
    `<pre><code>${body}</code></pre></div>`;
}

const NAV = [
  { href: "/learn/", label: "Learn" },
  { href: "/docs/", label: "Docs" },
  { href: "/playground/", label: "Playground" },
  { href: "/examples/", label: "Examples" },
  { href: "/download/", label: "Download" },
  { href: "/security/", label: "Security" },
  { href: "/community/", label: "Community" }
];

const DOC_PAGES = [
  { slug: "guide", file: "guide.md", group: "Getting Started", title: "One-page language guide", summary: "Every currently supported ViLok command on one page." },
  { slug: "installation", file: "installation.md", group: "Getting Started", title: "Installation", summary: "Windows, Linux, and macOS setup instructions." },
  { slug: "troubleshooting", file: "troubleshooting.md", group: "Practical Programming", title: "Troubleshooting", summary: "Fixes for common mistakes using real ViLok error messages." },
  { slug: "state", file: "state.md", group: "Developer Resources", title: "Current state", summary: "What works today in ViLok 0.2.0 and what is in progress." },
  { slug: "decisions", file: "decisions.md", group: "Developer Resources", title: "Design decisions", summary: "Agreed language principles, safety model, and licensing." },
  { slug: "developer-experience-audit", file: "developer-experience-audit.md", group: "Developer Resources", title: "DX audit", summary: "Evaluation across beginners, AI developers, and older hardware." },
  { slug: "beginner-review", file: "beginner-review.md", group: "Developer Resources", title: "Beginner review", summary: "First-timer review of syntax friction in ViLok 0.2.0." },
  { slug: "release-checklist", file: "release-checklist.md", group: "Developer Resources", title: "Release checklist", summary: "Security, testing, packaging, and baseline measurements." },
  { slug: "language-proposals", file: "language-proposals.md", group: "Future Features", title: "Language proposals", summary: "Draft ideas awaiting Sajid's approval (not yet implemented)." }
];

function layout({ title, description, currentPath, body }) {
  const navHtml = NAV.map((item) => {
    const active = currentPath === item.href || (item.href !== "/" && currentPath.startsWith(item.href));
    return `<a href="${item.href}"${active ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
  }).join("");

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="/assets/og-card.svg">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand" href="/">
        <img src="/assets/logo.svg" alt="" width="30" height="30">
        <span>ViLok</span>
      </a>
      <nav class="nav-links" id="navLinks" aria-label="Primary navigation">
        ${navHtml}
      </nav>
      <div class="nav-actions">
        <button id="searchToggle" class="btn btn-ghost btn-sm" type="button" aria-label="Search documentation">Search</button>
        <button id="themeToggle" class="btn btn-ghost btn-sm" type="button" aria-label="Toggle light or dark theme">Theme</button>
        <button id="menuToggle" class="btn btn-secondary btn-sm menu-btn" type="button" aria-expanded="false" aria-controls="navLinks">Menu</button>
      </div>
    </div>
  </header>

  <div id="searchBackdrop" class="search-backdrop" hidden role="dialog" aria-modal="true" aria-label="Search ViLok">
    <div class="search-dialog">
      <div class="search-input-wrap">
        <label class="sr-only" for="searchInput">Search docs, examples, and FAQs</label>
        <input id="searchInput" type="search" placeholder="Search docs, keywords, examples, errors…" autocomplete="off">
        <button id="searchClose" class="btn btn-ghost btn-sm" type="button">Esc</button>
      </div>
      <div id="searchResults" class="search-results"></div>
    </div>
  </div>

  <main id="main">
    ${body}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand" href="/">
            <img src="/assets/logo.svg" alt="" width="24" height="24">
            <span>ViLok</span>
          </a>
          <p>Lightweight, security-first, English-based programming language. You can read what AI wrote.</p>
        </div>
        <div>
          <strong>Learn</strong>
          <ul class="footer-links">
            <li><a href="/learn/">10-step learning path</a></li>
            <li><a href="/docs/">Documentation</a></li>
            <li><a href="/examples/">Example gallery</a></li>
            <li><a href="/playground/">Playground</a></li>
          </ul>
        </div>
        <div>
          <strong>Project</strong>
          <ul class="footer-links">
            <li><a href="/download/">Download</a></li>
            <li><a href="/security/">Security</a></li>
            <li><a href="/roadmap/">Roadmap</a></li>
            <li><a href="/faq/">FAQ</a></li>
          </ul>
        </div>
        <div>
          <strong>Open Source</strong>
          <ul class="footer-links">
            <li><a href="/community/">Community</a></li>
            <li><a href="/contribute/">Contribute &amp; AI guide</a></li>
            <li><a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href="${BOARD_URL}" target="_blank" rel="noopener noreferrer">Project board</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>Preview ${escapeHtml(VERSION)} · Under active development · Provisional SVG branding</span>
        <span>GPL-3.0-or-later (programs you write belong to you) · Zero analytics or tracking</span>
      </div>
    </div>
  </footer>
  <script src="/assets/site.js" defer></script>
</body>
</html>`;
}

function writePage(relRoute, html) {
  const dir = path.join(distDir, relRoute);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
}

function buildHomepage() {
  const sample = `show "What is your name?"\nask for text as name\nshow "Welcome!"\nshow name`;
  return layout({
    title: "ViLok — Programming that reads like English",
    description: "ViLok is a lightweight, security-first programming language built for humans and AI. You can read what AI wrote.",
    currentPath: "/",
    body: `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="status-pill">Preview ${escapeHtml(VERSION)} · Under active development</span>
          <h1>Programming that reads like English.</h1>
          <p class="hero-lead">ViLok is a lightweight programming language built for humans and AI. Write programs you can understand — <strong>you can read what AI wrote.</strong></p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/playground/">Try ViLok</a>
            <a class="btn" href="/learn/">Get Started</a>
            <a class="btn btn-ghost" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">View on GitHub</a>
          </div>
        </div>
        <div>
          ${codeBlock(sample, "vilok")}
          <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">Real ViLok ${escapeHtml(VERSION)} code — checks every line before running. <a href="/playground/">Run it in the Playground →</a></p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2>Why ViLok exists</h2>
          <p>AI can write code fast, but beginners often cannot tell what a script will do before running it. ViLok trades clever shortcuts for clarity.</p>
        </div>
        <div class="grid-3">
          <article class="card">
            <h3>Readable English syntax</h3>
            <p>One exact way to say each thing, lowercase commands, and closing words like <code>end if</code> and <code>end repeat</code>.</p>
          </article>
          <article class="card">
            <h3>Built for AI workflows</h3>
            <p>The entire current language fits on <a href="/docs/guide/">one page</a> so any AI assistant can learn it and validate output with <code>vilok check</code>.</p>
          </article>
          <article class="card">
            <h3>Security-first direction</h3>
            <p>In preview ${escapeHtml(VERSION)}, scripts have no file, network, shell, or window access. Plain-English permission prompts are planned before adding them.</p>
          </article>
          <article class="card">
            <h3>Tiny &amp; portable</h3>
            <p>Native Rust engine with zero external crates. Runs on older computers and ships cleanly to the browser via WebAssembly.</p>
          </article>
          <article class="card">
            <h3>Learn through examples</h3>
            <p>Start with a greeting, build a quiz, and total a shopping basket in minutes using the <a href="/examples/">example gallery</a>.</p>
          </article>
          <article class="card">
            <h3>Open development</h3>
            <p>Built in public under GPL-3.0-or-later. Programs you write in ViLok belong entirely to you.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container grid-2">
        <div>
          <h2>Current status &amp; next steps</h2>
          <p style="color:var(--text-muted);">ViLok ${escapeHtml(VERSION)} is a working terminal and browser preview. You can store text and whole numbers, add two numbers, ask questions, branch with <code>if</code>/<code>otherwise</code>, and repeat steps.</p>
          <div class="callout">Planned features like file permissions, lists, decimals, and simple desktop windows are <strong>not implemented yet</strong>. See the <a href="/roadmap/">roadmap</a> for approved ${escapeHtml(VERSION)} vs 0.3 plans.</div>
        </div>
        <div class="card">
          <h3>Ready to contribute?</h3>
          <p>ViLok welcomes documentation, beginner feedback, editor support, and Rust improvements. Start with a small unclaimed task.</p>
          <div class="card-actions">
            <a class="btn btn-primary btn-sm" href="/contribute/">Contribution guide</a>
            <a class="btn btn-sm" href="${BOARD_URL}" target="_blank" rel="noopener noreferrer">Project board</a>
            <a class="btn btn-sm" href="${REPO_URL}/labels/good%20first%20issue" target="_blank" rel="noopener noreferrer">Good first issues</a>
          </div>
        </div>
      </div>
    </section>`
  });
}

function buildLearnPage() {
  const cards = LESSONS.map(
    (l) => `<article class="card">
      <span class="card-meta">Lesson ${l.id} of ${LESSONS.length}</span>
      <h3>${escapeHtml(l.title)}</h3>
      <p>${escapeHtml(l.explanation)}</p>
      ${codeBlock(l.code, "vilok")}
      <p><strong>Exercise:</strong> ${escapeHtml(l.exercise)}</p>
      <p style="font-size:13px;margin-top:4px;"><strong>Hint:</strong> ${escapeHtml(l.hint)}</p>
      <div class="card-actions">
        <a class="btn btn-primary btn-sm" href="/playground/?lesson=${l.id}">Try in Playground</a>
        <button class="btn btn-sm" type="button" data-download-code data-filename="lesson-${l.id}.vilok">Download .vilok</button>
      </div>
    </article>`
  ).join("\n");

  return layout({
    title: "Learn ViLok — 10-step beginner path",
    description: "Learn ViLok step by step with real examples, small exercises, and hints.",
    currentPath: "/learn/",
    body: `<section class="page-hero"><div class="container">
      <h1>Learn ViLok</h1>
      <p>Ten short lessons using only commands supported in ViLok ${escapeHtml(VERSION)}. Open any step in the <a href="/playground/">interactive Playground</a> to edit and run it immediately.</p>
    </div></section>
    <section class="section"><div class="container grid-2">${cards}</div></section>`
  });
}

function buildExamplesPage() {
  const cats = [...new Set(EXAMPLES.map((e) => e.category))];
  const options = cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  const cards = EXAMPLES.map(
    (ex) => `<article class="card" data-example-card data-category="${escapeHtml(ex.category)}" data-search-text="${escapeHtml(`${ex.title} ${ex.category} ${ex.description} ${ex.code}`)}">
      <span class="card-meta">${escapeHtml(ex.category)} · ${escapeHtml(ex.difficulty)}</span>
      <h3 id="${escapeHtml(ex.id)}">${escapeHtml(ex.title)}</h3>
      <p>${escapeHtml(ex.description)}</p>
      ${codeBlock(ex.code, "vilok")}
      <p style="font-size:13px;"><strong>Expected:</strong> ${escapeHtml(ex.expected)}</p>
      <div class="card-actions">
        <a class="btn btn-primary btn-sm" href="/playground/?example=${escapeHtml(ex.id)}">Try in Playground</a>
        <button class="btn btn-sm" type="button" data-download-code data-filename="${escapeHtml(ex.id)}.vilok">Download .vilok</button>
      </div>
    </article>`
  ).join("\n");

  return layout({
    title: "Examples — ViLok",
    description: "Verified ViLok example programs organized by category.",
    currentPath: "/examples/",
    body: `<section class="page-hero"><div class="container">
      <h1>Example gallery</h1>
      <p>Every example below runs in the real ViLok ${escapeHtml(VERSION)} interpreter and is tested in the playground test suite.</p>
    </div></section>
    <section class="section"><div class="container">
      <div class="filter-bar">
        <label class="sr-only" for="exampleSearch">Search examples</label>
        <input id="exampleSearch" type="search" placeholder="Search examples by name or keyword…">
        <label class="sr-only" for="exampleCategory">Filter by category</label>
        <select id="exampleCategory" class="btn"><option value="all">All categories</option>${options}</select>
      </div>
      <div class="grid-2">${cards}</div>
    </div></section>`
  });
}

function buildPlaygroundPage(hasWasm) {
  const inner = hasWasm
    ? `<div class="playground-frame-wrap"><iframe class="playground-frame" data-src="/playground-app/index.html" src="about:blank" title="Interactive ViLok Playground"></iframe><noscript><p>JavaScript is needed for the embedded playground. <a href="/playground-app/index.html">Open standalone playground</a>.</p></noscript></div>`
    : `<div class="callout">The WebAssembly build (<code>vilok.wasm</code>) was not present when this site was generated. Build it with <code>cargo rustc --lib --crate-type cdylib --target wasm32-unknown-unknown --release --locked</code> and rerun <code>node website/build.mjs</code>.</div>`;

  return layout({
    title: "Playground — ViLok",
    description: "Write, check, and run ViLok programs in your browser with WebAssembly.",
    currentPath: "/playground/",
    body: `<section class="page-hero"><div class="container">
      <h1>ViLok Playground</h1>
      <p>Powered by the real Rust interpreter compiled to WebAssembly inside an isolated Web Worker. Nothing leaves your browser.</p>
    </div></section>
    <section class="section" style="padding-top:16px;"><div class="container">
      ${inner}
      <p style="font-size:13px;color:var(--text-muted);">Need the standalone full-screen view? <a href="/playground-app/index.html">Open Playground full screen</a>. Program input uses predefined <strong>Input lines</strong>; see <a href="/docs/guide/">the one-page guide</a> for supported commands.</p>
    </div></section>`
  });
}

function buildDownloadPage() {
  return layout({
    title: "Download & Install — ViLok",
    description: "Install ViLok on Windows, Linux, or macOS.",
    currentPath: "/download/",
    body: `<section class="page-hero"><div class="container">
      <h1>Download &amp; install</h1>
      <p id="detectedOs">Choose your platform below. No public GitHub Releases have been published yet — preview ${escapeHtml(VERSION)} can be built from source or packaged locally with the included scripts.</p>
    </div></section>
    <section class="section"><div class="container">
      <div class="callout">Preview ${escapeHtml(VERSION)} status: Official signed public release downloads are <strong>not yet published</strong>. Do not expect external installer links — use the verified source build and packaging commands below.</div>
      <div class="grid-3">
        <article class="card">
          <span class="card-meta">Windows x86-64 (Tested)</span>
          <h3>Portable ZIP package</h3>
          <p>Creates <code>ViLok/vilok.exe</code>, <code>Try-ViLok.cmd</code>, <code>START-HERE.txt</code>, <code>examples/</code>, <code>docs/</code>, and a SHA-256 checksum.</p>
          ${codeBlock("powershell -ExecutionPolicy Bypass -File .\\scripts\\package-windows.ps1 -Verify", "sh")}
        </article>
        <article class="card">
          <span class="card-meta">Linux x86-64 / ARM64</span>
          <h3>Portable tar.gz</h3>
          <p>Preserves executable permissions and writes a SHA-256 checksum file. Verified on GitHub Actions Ubuntu runners.</p>
          ${codeBlock("./scripts/package-unix.sh\ntar -xzf dist/vilok-0.2.0-linux-x64.tar.gz\n./ViLok/vilok demo", "sh")}
        </article>
        <article class="card">
          <span class="card-meta">macOS Intel / Apple Silicon</span>
          <h3>Portable tar.gz</h3>
          <p>Requires Xcode Command Line Tools and Rust. Verified on GitHub Actions macOS runners.</p>
          ${codeBlock("./scripts/package-unix.sh\ntar -xzf dist/vilok-0.2.0-macos-arm64.tar.gz\n./ViLok/vilok demo", "sh")}
        </article>
      </div>
      <div style="margin-top:28px;" class="card">
        <h3>Build directly from source (all platforms)</h3>
        ${codeBlock("git clone https://github.com/sazid63/ViLok.git\ncd ViLok\ncargo build --release --locked\ncargo run -- demo\ncargo run -- check examples/shopping.vilok", "sh")}
        <div class="card-actions">
          <a class="btn btn-sm" href="/docs/installation/">Full installation guide</a>
          <a class="btn btn-sm" href="/docs/troubleshooting/">Troubleshooting</a>
        </div>
      </div>
    </div></section>`
  });
}

function buildSecurityPage() {
  return layout({
    title: "Security — ViLok",
    description: "How ViLok protects users today and what permission controls are planned.",
    currentPath: "/security/",
    body: `<section class="page-hero"><div class="container">
      <h1>Security &amp; safety</h1>
      <p>ViLok is designed so people can understand what a program wants to do before it runs. Here is what works today and what is still planned.</p>
    </div></section>
    <section class="section"><div class="container grid-2">
      <article class="card">
        <span class="card-meta">Implemented today (${escapeHtml(VERSION)})</span>
        <h3>Preview protections</h3>
        <p>Scripts cannot read or write files, open websites, read secrets, or run shell commands. The CLI only reads the single <code>.vilok</code> file you pass on the command line. Every program is checked before the first step runs.</p>
      </article>
      <article class="card">
        <span class="card-meta">Current limits</span>
        <h3>Not a complete sandbox promise</h3>
        <p>Do not type passwords or secrets into prompts. The browser playground runs in a Web Worker with a 256 KB output cap, zero analytics, and <code>textContent</code> rendering, but ViLok is still an experimental preview.</p>
      </article>
      <article class="card">
        <span class="card-meta">Planned (not built yet)</span>
        <h3>Plain-English permissions</h3>
        <p>Future versions will require scripts to declare files, websites, and secrets in plain English with an approval prompt before running and extra checks before risky actions like deleting or overwriting.</p>
      </article>
      <article class="card">
        <span class="card-meta">Good habit</span>
        <h3>Always review AI-generated code</h3>
        <p>Read every line out loud, run <code>vilok check</code> first, and never paste secrets into AI chats. Report security concerns privately through the <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub repository</a>.</p>
      </article>
    </div></section>`
  });
}

function buildCommunityPage() {
  return layout({
    title: "Community — ViLok",
    description: "Connect with ViLok development on GitHub.",
    currentPath: "/community/",
    body: `<section class="page-hero"><div class="container">
      <h1>Community</h1>
      <p>ViLok development happens openly on GitHub. Only real, active project spaces are listed below.</p>
    </div></section>
    <section class="section"><div class="container grid-3">
      <article class="card">
        <h3>GitHub Repository</h3>
        <p>Browse source code, release checklists, and discussions in pull requests.</p>
        <div class="card-actions"><a class="btn btn-primary btn-sm" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">Open repo</a></div>
      </article>
      <article class="card">
        <h3>Project Board</h3>
        <p>See what is Ready, In progress, and Waiting on Sajid.</p>
        <div class="card-actions"><a class="btn btn-sm" href="${BOARD_URL}" target="_blank" rel="noopener noreferrer">View board</a></div>
      </article>
      <article class="card">
        <h3>Issues &amp; PRs</h3>
        <p>Pick a good first issue or review active pull requests.</p>
        <div class="card-actions">
          <a class="btn btn-sm" href="${REPO_URL}/labels/good%20first%20issue" target="_blank" rel="noopener noreferrer">Good first issues</a>
          <a class="btn btn-sm" href="${REPO_URL}/pulls" target="_blank" rel="noopener noreferrer">Pull requests</a>
        </div>
      </article>
    </div></section>`
  });
}

function buildContributePage() {
  return layout({
    title: "Contribute & AI Workflow — ViLok",
    description: "Contribute to ViLok and use any AI assistant effectively with ViLok.",
    currentPath: "/contribute/",
    body: `<section class="page-hero"><div class="container">
      <h1>Contribute &amp; AI-assisted development</h1>
      <p>Help build ViLok, or copy our compact prompt to write valid ViLok ${escapeHtml(VERSION)} scripts with ChatGPT, Claude, Gemini, or GitHub Copilot.</p>
    </div></section>
    <section class="section"><div class="container grid-2">
      <article class="card">
        <h3>Copyable AI prompt</h3>
        <p>No API keys or built-in paid AI services required. Paste this into your preferred AI chat, describe your goal, then validate the output in the <a href="/playground/">Playground</a> or with <code>vilok check</code>.</p>
        ${codeBlock(AI_PROMPT_TEMPLATE, "text")}
        <p style="font-size:13px;">Reminder: never share passwords, credentials, or private files with external AI tools.</p>
      </article>
      <article class="card">
        <h3>Contributing code &amp; docs</h3>
        <p>Pick an unclaimed task on the <a href="${BOARD_URL}" target="_blank" rel="noopener noreferrer">project board</a>, work on one branch per issue, and run all checks before opening a PR:</p>
        ${codeBlock("cargo fmt --check\ncargo clippy --locked --all-targets -- -D warnings\ncargo test --locked\ncargo build --release --locked\ncargo run -- check examples/shopping.vilok", "sh")}
        <div class="card-actions">
          <a class="btn btn-primary btn-sm" href="${REPO_URL}/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">Read CONTRIBUTING.md</a>
          <a class="btn btn-sm" href="${REPO_URL}/issues" target="_blank" rel="noopener noreferrer">Open issues</a>
        </div>
      </article>
    </div></section>`
  });
}

function buildRoadmapPage() {
  return layout({
    title: "Roadmap — ViLok",
    description: "What works today in ViLok 0.2.0 and what is planned next.",
    currentPath: "/roadmap/",
    body: `<section class="page-hero"><div class="container">
      <h1>Roadmap</h1>
      <p>Clear separation between what works right now, approved next steps, and open proposals.</p>
    </div></section>
    <section class="section"><div class="container grid-3">
      <article class="card">
        <span class="card-meta">AVAILABLE NOW · ${escapeHtml(VERSION)}</span>
        <h3>Preview interpreter</h3>
        <p><code>set</code>, <code>show</code>, <code>ask</code>, <code>if</code>/<code>otherwise</code>/<code>end if</code>, <code>repeat</code>/<code>end repeat</code>, non-negative whole-number addition, pre-run checking, CLI, and WASM playground.</p>
      </article>
      <article class="card">
        <span class="card-meta">APPROVED FOR FUTURE · 0.3+</span>
        <h3>Arithmetic, decimals &amp; permissions</h3>
        <p>Subtraction, multiplication, negative numbers, and brackets are approved for 0.3. Exact decimal arithmetic, division, and plain-English file permission prompts are decided for after 0.3. <strong>None are implemented in ${escapeHtml(VERSION)}.</strong></p>
      </article>
      <article class="card">
        <span class="card-meta">PROPOSED / EXPERIMENTAL</span>
        <h3>Input budgets, editors &amp; windows</h3>
        <p>Configurable runner input limits, VS Code/Antigravity/Cursor extension (experimental), website &amp; playground, and simple desktop windows remain proposed or experimental.</p>
      </article>
    </div></section>`
  });
}

function buildFaqPage() {
  const items = [
    ["Do I need Rust installed to try ViLok?", "No. You can run ViLok immediately in the browser Playground, or extract a portable Windows ZIP package and double-click Try-ViLok.cmd."],
    ["Do programs I write in ViLok belong to me?", "Yes. ViLok itself is licensed under GPL-3.0-or-later, and your own .vilok programs belong entirely to you."],
    ["Can ViLok scripts access my files or the internet?", "Not in preview 0.2.0. Scripts can only show text and ask questions in the terminal or Playground. Permission-checked file/network access is planned for later."],
    ["Does the Playground send my code to a server?", "No. It runs the real Rust interpreter compiled to WebAssembly inside a local Web Worker. Nothing is uploaded."],
    ["Why does ViLok use straight double quotes and lowercase commands?", "Keeping one exact wording per command makes programs easier for beginners to read and easier for AI assistants to write accurately."]
  ];
  const cards = items
    .map(([q, a]) => `<article class="card"><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></article>`)
    .join("\n");
  return layout({
    title: "FAQ — ViLok",
    description: "Frequently asked questions about ViLok.",
    currentPath: "/faq/",
    body: `<section class="page-hero"><div class="container"><h1>Frequently asked questions</h1><p>Quick answers for beginners, educators, and developers.</p></div></section>
    <section class="section"><div class="container grid-2">${cards}</div></section>`
  });
}

function buildDocsPortal(searchIndex) {
  const groups = [...new Set(DOC_PAGES.map((d) => d.group))];
  const sidebar = (activeSlug) =>
    groups
      .map(
        (g) => `<div class="docs-nav-group"><div class="docs-nav-title">${escapeHtml(g)}</div>` +
          DOC_PAGES.filter((d) => d.group === g)
            .map((d) => `<a href="/docs/${d.slug}/"${d.slug === activeSlug ? ' aria-current="page"' : ""}>${escapeHtml(d.title)}</a>`)
            .join("") +
          `</div>`
      )
      .join("");

  // /docs/ index page
  const indexCards = DOC_PAGES.map(
    (d) => `<article class="card"><span class="card-meta">${escapeHtml(d.group)}</span><h3><a href="/docs/${d.slug}/">${escapeHtml(d.title)}</a></h3><p>${escapeHtml(d.summary)}</p></article>`
  ).join("\n");

  writePage(
    "docs",
    layout({
      title: "Documentation — ViLok",
      description: "Official ViLok documentation generated from repository markdown.",
      currentPath: "/docs/",
      body: `<section class="page-hero"><div class="container"><h1>Documentation</h1><p>Single source of truth generated directly from <code>docs/*.md</code> in the ViLok repository.</p></div></section>
      <section class="section"><div class="container grid-3">${indexCards}</div></section>`
    })
  );

  DOC_PAGES.forEach((doc, idx) => {
    const raw = fs.readFileSync(path.join(docsDir, doc.file), "utf8");
    const { html, toc } = renderMarkdown(raw);
    const prev = DOC_PAGES[idx - 1];
    const next = DOC_PAGES[idx + 1];
    const tocHtml = toc.length
      ? `<div class="docs-nav-title">On this page</div>` +
        toc.map((t) => `<a class="toc-${t.level}" href="#${escapeHtml(t.id)}">${escapeHtml(t.text)}</a>`).join("")
      : "";

    const pager = `<div class="docs-pager">` +
      (prev ? `<a class="btn btn-sm" href="/docs/${prev.slug}/">← ${escapeHtml(prev.title)}</a>` : `<span></span>`) +
      `<a class="btn btn-ghost btn-sm" href="${REPO_URL}/blob/main/docs/${doc.file}" target="_blank" rel="noopener noreferrer">Edit on GitHub</a>` +
      (next ? `<a class="btn btn-sm" href="/docs/${next.slug}/">${escapeHtml(next.title)} →</a>` : `<span></span>`) +
      `</div>`;

    writePage(
      `docs/${doc.slug}`,
      layout({
        title: `${doc.title} — ViLok Docs`,
        description: doc.summary,
        currentPath: `/docs/${doc.slug}/`,
        body: `<div class="container docs-layout">
          <aside class="docs-sidebar" aria-label="Documentation navigation">${sidebar(doc.slug)}</aside>
          <article class="prose">${html}${pager}</article>
          <nav class="docs-toc" aria-label="Table of contents">${tocHtml}</nav>
        </div>`
      })
    );

    searchIndex.push({
      title: doc.title,
      url: `/docs/${doc.slug}/`,
      category: `Docs · ${doc.group}`,
      summary: doc.summary,
      keywords: toc.map((t) => t.text).join(" ")
    });
  });
}

function buildPlaygroundAppBundle() {
  const pgSrc = path.join(repoRoot, "playground");
  const pgDest = path.join(distDir, "playground-app");
  if (!fs.existsSync(wasmSrc)) return false;

  fs.mkdirSync(path.join(pgDest, "src"), { recursive: true });
  for (const rel of ["index.html", "src/styles.css", "src/highlighter.js", "src/content.js", "src/worker.js", "src/app.js"]) {
    fs.copyFileSync(path.join(pgSrc, rel), path.join(pgDest, rel));
  }
  fs.copyFileSync(wasmSrc, path.join(pgDest, "vilok.wasm"));
  return true;
}

// --- Build ---
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, "assets"), { recursive: true });

for (const file of fs.readdirSync(path.join(here, "assets"))) {
  fs.copyFileSync(path.join(here, "assets", file), path.join(distDir, "assets", file));
}
fs.copyFileSync(path.join(here, "src", "styles.css"), path.join(distDir, "assets", "styles.css"));
fs.copyFileSync(path.join(here, "src", "site.js"), path.join(distDir, "assets", "site.js"));

const hasWasm = buildPlaygroundAppBundle();
const searchIndex = [
  { title: "Learn ViLok", url: "/learn/", category: "Guide", summary: "10-step beginner learning path", keywords: "lesson tutorial start" },
  { title: "Playground", url: "/playground/", category: "Tool", summary: "Run ViLok in your browser via WebAssembly", keywords: "run check wasm" },
  { title: "Download & Install", url: "/download/", category: "Setup", summary: "Windows, Linux, macOS installation", keywords: "zip tar.gz cargo build" },
  { title: "Security", url: "/security/", category: "Safety", summary: "Current protections and planned permissions", keywords: "sandbox permissions" },
  { title: "Community", url: "/community/", category: "Project", summary: "GitHub repo, project board, issues", keywords: "github board" },
  { title: "Contribute & AI Prompt", url: "/contribute/", category: "Project", summary: "Copyable AI prompt and contribution guide", keywords: "chatgpt claude gemini copilot" },
  { title: "Roadmap", url: "/roadmap/", category: "Project", summary: "0.2.0 status, 0.3 approved wording, proposals", keywords: "future windows" },
  { title: "FAQ", url: "/faq/", category: "Help", summary: "Frequently asked questions", keywords: "license gpl rust privacy" }
];
for (const ex of EXAMPLES) {
  searchIndex.push({
    title: ex.title,
    url: `/examples/#${ex.id}`,
    category: `Example · ${ex.category}`,
    summary: ex.description,
    keywords: ex.code
  });
}

writePage("", buildHomepage());
writePage("learn", buildLearnPage());
writePage("examples", buildExamplesPage());
writePage("playground", buildPlaygroundPage(hasWasm));
writePage("download", buildDownloadPage());
writePage("security", buildSecurityPage());
writePage("community", buildCommunityPage());
writePage("contribute", buildContributePage());
writePage("roadmap", buildRoadmapPage());
writePage("faq", buildFaqPage());
buildDocsPortal(searchIndex);

// 404 page
fs.writeFileSync(
  path.join(distDir, "404.html"),
  layout({
    title: "Page not found — ViLok",
    description: "The requested page could not be found.",
    currentPath: "/404",
    body: `<section class="page-hero"><div class="container"><h1>Page not found</h1><p>Try returning to the <a href="/">homepage</a>, browsing <a href="/docs/">docs</a>, or opening the <a href="/playground/">Playground</a>.</p></div></section>`
  }),
  "utf8"
);

// Static search index, robots.txt, and sitemap.xml (no invented official domain)
fs.writeFileSync(path.join(distDir, "search-index.json"), JSON.stringify(searchIndex, null, 2), "utf8");
fs.writeFileSync(path.join(distDir, "robots.txt"), "User-agent: *\nAllow: /\n", "utf8");

const routes = ["/", "/learn/", "/docs/", "/playground/", "/examples/", "/download/", "/security/", "/community/", "/contribute/", "/roadmap/", "/faq/", ...DOC_PAGES.map((d) => `/docs/${d.slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes.map((r) => `  <url><loc>${escapeHtml(r)}</loc></url>`).join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf8");

let total = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else total += fs.statSync(p).size;
  }
}
walk(distDir);
console.log(`Built website/dist/ (${routes.length} routes, ${total} bytes total, playground WASM included: ${hasWasm})`);
