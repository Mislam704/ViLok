# Installing ViLok

This guide covers how to get ViLok running on **Windows**, **macOS**, and **Linux**. It clearly separates methods that are **tested and supported today** from **proposed distribution methods** planned for future releases.

---

## Supported today

### Windows (Portable ZIP — no Rust required)

If you have a Windows preview ZIP package (for example `vilok-0.2.0-windows-x64.zip`):

1. **(Optional) Verify the download** using the matching `.sha256` file in PowerShell:
   ```powershell
   Get-FileHash .\vilok-0.2.0-windows-x64.zip -Algorithm SHA256
   ```
   Compare the hash with the contents of `vilok-0.2.0-windows-x64.zip.sha256`.
2. **Extract the ZIP** to any folder you like (for example, `Documents\ViLok`).
3. **Run the built-in quiz** by double-clicking `Try-ViLok.cmd`.
4. **Check and run your own programs** by opening PowerShell in the extracted folder:
   ```powershell
   .\vilok.exe demo
   .\vilok.exe check examples\shopping.vilok
   .\vilok.exe run examples\shopping.vilok
   ```
5. Read `START-HERE.txt` and `guide.md` inside the extracted folder for a quick walkthrough.

#### Building the Windows ZIP package from source

Contributors on Windows can generate the portable ZIP and SHA-256 checksum with:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package-windows.ps1
```

This builds `target\release\vilok.exe` with `cargo build --release --locked` and writes the ZIP and `.sha256` file to `dist\`.

---

### Windows, macOS, and Linux (From source with Rust)

Building from source is currently the tested way to run ViLok on **macOS** and **Linux**, and also works on **Windows**.

#### Prerequisites

- [Git](https://git-scm.com/)
- [Rust](https://rustup.rs/) (stable toolchain)

#### Steps

```sh
git clone https://github.com/sazid63/ViLok.git
cd ViLok
cargo build --release --locked
```

This produces the `vilok` executable at `target/release/vilok` (`target\release\vilok.exe` on Windows).

Run ViLok without installing globally:

```sh
./target/release/vilok demo
./target/release/vilok check examples/shopping.vilok
./target/release/vilok run examples/shopping.vilok
```

Or run directly through Cargo during development:

```sh
cargo run -- demo
cargo run -- check examples/shopping.vilok
cargo run -- run examples/shopping.vilok
```

*(Optional)* Copy `target/release/vilok` into a folder on your `PATH` (such as `/usr/local/bin` on macOS/Linux) so you can run `vilok` from any directory.

---

## Proposed distribution methods (not yet shipped)

The items below are planned to reduce setup friction further, especially for beginners who do not use the terminal or Rust:

- **GitHub Releases with prebuilt archives** for Windows (`.zip`), macOS (`.tar.gz` for Apple Silicon and Intel), and Linux (`.tar.gz` for x86_64 and ARM64), each with SHA-256 checksums.
- **macOS & Linux portable tarballs** bundling `vilok`, `examples/`, `guide.md`, and `START-HERE.txt`, matching the Windows package layout.
- **Package managers** once releases stabilize:
  - Windows: `winget` or `scoop`
  - macOS / Linux: Homebrew (`brew install vilok`)
  - Rust users: `cargo install vilok`
- **Windows installer / file association** so double-clicking a `.vilok` file can check and run it without manually opening PowerShell.
