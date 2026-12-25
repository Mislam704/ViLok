# Release Checklist (ViLok)

Use this checklist before cutting any future ViLok release. **Do not create tags, change the official version, select a license, or publish public releases without Sajid's approval.**

---

## 1. Version & Scope
- [ ] Confirm `version` in `Cargo.toml`, `editors/vscode/package.json`, and `docs/state.md` match.
- [ ] Verify that the license text, Cargo metadata, README and release packages match [the recorded GPL-3.0-or-later choice](decisions.md#project-license).
- [ ] Confirm no unapproved syntax or permission changes were merged.

## 2. Code Quality & Tests
- [ ] `cargo fmt --check` passes.
- [ ] `cargo clippy --locked --all-targets -- -D warnings` passes.
- [ ] `cargo test --locked` passes (unit + CLI integration tests).
- [ ] `cargo build --release --locked` succeeds.
- [ ] `cargo run -- check examples/shopping.vilok` passes.
- [ ] All editor JSON files, regexes, and snippets validated.

## 3. Distribution Security Review
- [ ] Packaging uses an explicit file allowlist (no blind directory copies).
- [ ] No credentials, `.git/`, `target/`, caches, or private config inside archives.
- [ ] No unexpected network access, telemetry, or hidden downloads in scripts/launchers/extension.
- [ ] Launcher quotes all paths (`"%SCRIPT_DIR%..."`), needs no admin rights, and pauses on errors.
- [ ] No generated binaries, `.zip`, `.tar.gz`, `.sha256`, or `.vsix` files are committed to Git.

## 4. Packaging & Checksums
- [ ] Build Windows package with `scripts/package-windows.ps1 -Verify` (extracts and tests in an isolated spaced path).
- [ ] Build Linux and macOS packages with `scripts/package-unix.sh` on real target OS / CI runners.
- [ ] Verify executable permissions (`755`) inside `.tar.gz` archives.
- [ ] Verify every `.sha256` checksum matches its archive.

## 5. Documentation
- [ ] `packaging/START-HERE.txt`, `docs/README.md`, `docs/installation.md`, and `docs/troubleshooting.md` links checked.
- [ ] Tested vs untested platforms are clearly labeled.

## 6. Baseline Measurements (recorded 2026-12-26)
- **Host:** Windows x86-64 (`rustc 1.99.1`, `cargo 1.99.1`)
- **Profile:** `--release --locked`
- **External runtime dependencies:** 0 crates in `Cargo.toml`
- **Build time:** 1.46 s (incremental warm target on Windows x86-64)
- **Executable size (`vilok.exe`):** 226,816 bytes
- **Staged package size (`ViLok/`):** 244,056 bytes
- **Compressed archive size (`vilok-0.2.0-windows-x64.zip`):** 120,311 bytes
- **Editor extension size (`editors/vscode/`):** 10,299 bytes
- **Startup time (`--help`, PowerShell `Measure-Command`):** 109.19 ms

---

## Reusable Release Notes Template

```markdown
## ViLok X.Y.Z

Date: YYYY-MM-DD

### Highlights
- Short plain-English summary of what changed.

### Downloads
- `vilok-X.Y.Z-windows-x64.zip` (+ `.sha256`) — extract and double-click `Try-ViLok.cmd`
- `vilok-X.Y.Z-linux-x64.tar.gz` (+ `.sha256`) — untested until verified on Linux
- `vilok-X.Y.Z-macos-arm64.tar.gz` (+ `.sha256`) — untested until verified on macOS

### Verification
- `cargo fmt --check`, `cargo clippy --locked --all-targets -- -D warnings`, `cargo test --locked`
- Extracted package checks on: [list verified platforms]

### Known limitations
- List current limits and untested targets.
```
