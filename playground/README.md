# ViLok Playground

A lightweight, static, browser-based playground powered by the **real ViLok Rust interpreter compiled to WebAssembly**.

## Architecture

- **Zero separate JS interpreter:** `src/lib.rs` exports the existing `engine` module and a minimal `#[cfg(target_arch = "wasm32")]` C-ABI wrapper (`src/wasm.rs`) with zero new Rust dependencies.
- **Isolated execution:** Programs run inside a Web Worker (`src/worker.js`) so clicking **Stop** terminates the worker immediately and keeps the UI responsive.
- **Zero runtime npm dependencies:** Vanilla ES modules, CSS custom properties, and safe `textContent` rendering (no `eval`, no `innerHTML` for user output, no CDN requests, no telemetry).
- **Transparent input model:** Because browser workers cannot block synchronously on live terminal stdin without `SharedArrayBuffer`/COOP/COEP headers, `ask` reads from the **Input lines** box upfront.

## Build & Run Locally

Requires Rust with the `wasm32-unknown-unknown` target and Node.js.

```sh
# 1. Build the WebAssembly interpreter
cargo rustc --lib --crate-type cdylib --target wasm32-unknown-unknown --release --locked

# 2. Assemble playground/dist/
node playground/build.mjs

# 3. Run automated tests against vilok.wasm
node playground/tests/playground.test.mjs

# 4. Start the local dev server (http://127.0.0.1:4173)
node playground/server.mjs
```

## Features

- Syntax-highlighted editor matching `editors/vscode/syntaxes/vilok.tmLanguage.json` (line numbers, active/error line highlighting, auto-indent, `Tab`/`Shift+Tab`, Find bar, adjustable font size, light/dark themes, copy, clear, reset, download `.vilok`).
- Keyboard shortcuts: `Ctrl/Cmd+Enter` (Run), `F8` (Check), `Esc` (Stop).
- Output terminal with clickable **Jump to line N** error links.
- 10 interactive beginner lessons with optional browser-only progress saving (`localStorage`, never terminal input).
- Example gallery (including `price.vilok`, `quiz.vilok`, and `shopping.vilok`).
- Copyable AI prompt guide for ChatGPT, Claude, Gemini, and Copilot.

## Security Boundaries

- Programs cannot access browser credentials, arbitrary local files, network APIs, or JavaScript execution.
- Output is capped at 256 KB per run inside `src/wasm.rs` (playground safeguard; official CLI limits are unchanged).
- All user output and error messages are rendered as plain text via `textContent`.
- `playground/server.mjs` sends a strict Content-Security-Policy allowing only `'self'` and `'wasm-unsafe-eval'`.

## Static Hosting

`playground/dist/` is completely static and ready for **GitHub Pages**, **Cloudflare Pages**, or **Vercel** (ensure `.wasm` files are served as `application/wasm`). Do not commit `playground/dist/` or generated `.wasm` binaries.

## Known Limitations

- Live interactive prompt-by-prompt stdin is not yet implemented (uses predefined **Input lines**).
- No live browser-automation screenshot verification was performed in headless Chrome; tests ran directly against `vilok.wasm` in Node.js.
