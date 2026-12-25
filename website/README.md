# ViLok Official Website & Developer Portal

A lightweight, static, zero-dependency developer portal built directly from the ViLok repository (`docs/*.md` and `playground/`).

## Architecture

- **Zero external npm dependencies** and **zero analytics/tracking**.
- `website/build.mjs` generates static HTML for all routes, renders repository markdown via `website/src/markdown.mjs`, builds a local `search-index.json`, `sitemap.xml`, `robots.txt`, and `404.html`, and bundles the real Rust/WASM playground under `/playground-app/` (WASM is **only** loaded on `/playground/`).
- Original provisional SVG brand assets live under `website/assets/` (`logo.svg`, `logo-mono.svg`, `wordmark.svg`, `favicon.svg`, `og-card.svg`).

## Routes

- `/` — Homepage
- `/learn/` — 10-step beginner learning path
- `/docs/` and `/docs/<slug>/` — Documentation portal generated from `docs/*.md`
- `/playground/` — Embedded real Rust/WASM Playground
- `/examples/` — Searchable Example Gallery
- `/download/` — Windows, Linux, macOS installation center
- `/security/` — Current protections and planned permission model
- `/community/` — Real GitHub links only
- `/contribute/` — Contribution guide & copyable AI prompt
- `/roadmap/` — 0.2.0 status, 0.3 approved wording, and open proposals
- `/faq/` — Frequently asked questions

## Build, Test, and Preview Locally

```sh
# 1. Build the WebAssembly interpreter (needed for /playground/)
cargo rustc --lib --crate-type cdylib --target wasm32-unknown-unknown --release --locked

# 2. Generate website/dist/
node website/build.mjs

# 3. Run automated QA tests (artifacts, internal links, tracker check, WASM isolation)
node website/tests/website.test.mjs

# 4. Preview locally at http://127.0.0.1:4174
node website/server.mjs
```

## Recommended Deployment Approach

**Cloudflare Pages** (free tier, static hosting, zero backend required):
- Fast global CDN with native `application/wasm` MIME type support.
- Easy custom domain & HTTPS later once Sajid selects a domain.
- Build command: `cargo rustc --lib --crate-type cdylib --target wasm32-unknown-unknown --release --locked && node website/build.mjs`
- Output directory: `website/dist`

**GitHub Pages** and **Vercel** also work cleanly because `website/dist/` is 100% static. Do not deploy publicly without Sajid's approval.

## Known Limitations

- Canonical URLs are omitted until an official domain is chosen.
- Provisional SVG logo/wordmark await Sajid's final branding approval.
- **Offline strategy:** Deliberately omits a persistent Service Worker cache for now so users never get stuck on a stale `vilok.wasm` interpreter without a versioned update mechanism. Once loaded, the playground executes entirely locally with zero network requests.
- **Multilingual opportunity:** English is currently the only documentation language. Future Bengali + English documentation is a strong high-impact follow-up once the 0.3 language syntax stabilizes.
