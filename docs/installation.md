# Installing ViLok

This guide covers **Windows (x86-64 and ARM64)**, **Linux (x86-64 and ARM64)**, and **macOS (Intel and Apple Silicon)**. It clearly separates **tested** instructions from **untested / proposed** instructions.

---

## Tested today

### Windows x86-64 (Portable ZIP — no Rust required)

If you have a Windows preview ZIP package (for example `vilok-0.2.0-windows-x64.zip`):

1. **(Optional) Verify the SHA-256 checksum** in PowerShell:
   ```powershell
   Get-FileHash .\vilok-0.2.0-windows-x64.zip -Algorithm SHA256
   ```
   Compare the hash with `vilok-0.2.0-windows-x64.zip.sha256`.
2. **Extract the entire ZIP** to a folder such as `Documents\ViLok`. (Do not run `Try-ViLok.cmd` from inside the ZIP preview window.)
3. **Double-click `Try-ViLok.cmd`** inside `ViLok\` to run the built-in quiz.
4. **Check and run examples** by opening PowerShell in the extracted `ViLok\` folder:
   ```powershell
   .\vilok.exe --help
   .\vilok.exe check examples\shopping.vilok
   .\vilok.exe run examples\shopping.vilok
   ```

#### Building the Windows x86-64 package from source

Requires [Git](https://git-scm.com/) and [Rust](https://rustup.rs/):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package-windows.ps1 -Verify
```

This builds `target\release\vilok.exe` with `cargo build --release --locked`, stages the allowlisted `ViLok\` layout, creates `dist\vilok-0.2.0-windows-x64.zip` and `.sha256`, and verifies the extracted package inside an isolated temporary directory containing spaces.

---

### Windows x86-64 (From source with Rust)

```sh
git clone https://github.com/sazid63/ViLok.git
cd ViLok
cargo build --release --locked
```

Run `./target/release/vilok` (`.\target\release\vilok.exe` on Windows) or use `cargo run -- demo`.

---

## Untested platform targets (scripts prepared)

The targets below have packaging commands prepared using standard platform tools, but **have not been executed on physical hardware during this Windows x86-64 DX pass**. Verify them on each target OS or CI runner before publishing.

### Windows ARM64

Requires Rust target `aarch64-pc-windows-msvc` (or building natively on Windows ARM64):

```powershell
rustup target add aarch64-pc-windows-msvc
powershell -ExecutionPolicy Bypass -File .\scripts\package-windows.ps1 -Target aarch64-pc-windows-msvc
```

### Linux (x86-64 and ARM64)

Build from source or create a `.tar.gz` archive (preserves `chmod 755` executable permissions on `ViLok/vilok`):

```sh
git clone https://github.com/sazid63/ViLok.git
cd ViLok
./scripts/package-unix.sh
# Or for cross-compilation with the target toolchain installed:
./scripts/package-unix.sh --target aarch64-unknown-linux-gnu
```

Extract and run:

```sh
tar -xzf dist/vilok-0.2.0-linux-x64.tar.gz
cd ViLok
./vilok demo
./vilok check examples/shopping.vilok
./vilok run examples/shopping.vilok
```

### macOS (Intel x86-64 and Apple Silicon ARM64)

Requires Xcode Command Line Tools and Rust:

```sh
git clone https://github.com/sazid63/ViLok.git
cd ViLok
./scripts/package-unix.sh
# Or specify target:
./scripts/package-unix.sh --target aarch64-apple-darwin
./scripts/package-unix.sh --target x86_64-apple-darwin
```

Verify checksum with `shasum -a 256 -c dist/vilok-0.2.0-macos-*.tar.gz.sha256`, extract with `tar -xzf`, and run `./ViLok/vilok demo`.

*(Note: GitHub Actions runs `cargo fmt --check`, `cargo clippy`, `cargo test --locked`, and `cargo build --release --locked` on `ubuntu-latest`, `macos-latest`, and `windows-latest`, though `scripts/package-unix.sh` is not yet wired into CI.)*

---

## Proposed future distribution methods (not yet shipped)

- **GitHub Releases** with signed, checksummed archives for Windows, Linux, and macOS.
- **Package managers:** `winget` / `scoop` (Windows), Homebrew (macOS/Linux), and `cargo install vilok`.
- **Optional `.vilok` file associations** so beginners can check and run scripts without opening a terminal.
