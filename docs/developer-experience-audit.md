# Developer Experience Audit (ViLok 0.2.0)

This audit evaluates the journey from discovering ViLok to installing, editing, running, and troubleshooting a first program. Language-syntax obstacles are already covered in [beginner-review.md](beginner-review.md) and are not duplicated here.

## Evaluation by user group

| User group | What works well | Remaining friction |
| --- | --- | --- |
| Complete beginner | Portable Windows ZIP runs without Rust; `Try-ViLok.cmd` launches the quiz immediately with no admin access; plain-English errors point to line numbers. | Must still extract a ZIP and open PowerShell (`.\vilok.exe`) to run custom `.vilok` files; unsigned binaries can trigger Windows SmartScreen warnings. |
| Vibe coder using AI | One-page [guide.md](guide.md) fits easily in an AI prompt; `vilok check` lets AI validate generated code without running it; VS Code snippets produce valid starter code. | No editor-integrated diagnostics yet (must run `vilok check` in a terminal); no `vilok new` starter generator. |
| Professional developer | Zero external Rust dependencies; fast locked builds; deterministic CI on Windows, macOS, and Linux; declarative editor extension. | No published GitHub Releases, package-manager formulas (`winget`, `scoop`, Homebrew), or `cargo install` release crate yet. |
| Limited-English user | Short, predictable command vocabulary (`set`, `show`, `ask`, `if`, `otherwise`, `repeat`); concrete examples in `examples/`. | Error messages, docs, and `START-HERE.txt` are English-only; some terminology (`UTF-8`, `extract`, `PowerShell`) can be intimidating without visuals. |
| Older computer user | Tiny native Rust binary (~211 KB release EXE on Windows x64), zero runtime dependencies, instant startup, minimal disk and memory footprint. | Building from source with Rust/Cargo uses significantly more disk and CPU than downloading a portable archive. |

## Improvements completed in this pass

- Standardized portable Windows archive layout (`ViLok/vilok.exe`, `START-HERE.txt`, `Try-ViLok.cmd`, `examples/`, `docs/`) with an explicit file allowlist and optional `-Verify` self-test.
- Added `scripts/package-unix.sh` for repeatable Linux/macOS `.tar.gz` packaging with executable permissions preserved.
- Hardened `Try-ViLok.cmd` for paths with spaces, missing files, missing Cargo fallback, and visible error reporting.
- Expanded `editors/vscode` with tighter indentation rules, 12 validated snippets, and Antigravity/Cursor compatibility notes.
- Added [docs/README.md](README.md), [docs/troubleshooting.md](troubleshooting.md), and [docs/release-checklist.md](release-checklist.md).

## Important remaining problems

1. **No automated public downloads:** Contributors must build locally until a release workflow publishes signed/checksummed archives on GitHub Releases.
2. **Terminal requirement for custom scripts:** There is no `.vilok` file association or double-click runner for arbitrary scripts yet.
3. **No live Unix packaging verification:** `scripts/package-unix.sh` needs testing on real Linux and macOS machines/CI runners.
4. **No live GUI verification of the editor extension:** VS Code, Cursor, and Antigravity desktop theme rendering and snippet tab-stops should be checked interactively before wider promotion.
5. **Code signing & SmartScreen:** Distributing unsigned Windows executables or macOS binaries causes OS trust prompts.
