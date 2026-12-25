# ViLok for VS Code, Antigravity, and Cursor (Experimental)

Optional, declarative editor support for `.vilok` files.

## What is included

- **Language recognition:** Registers `.vilok` files as `vilok` on Windows, macOS, and Linux.
- **Syntax highlighting:** TextMate grammar (`syntaxes/vilok.tmLanguage.json`) highlighting commands (`set`, `show`, `ask`), control flow (`if`, `otherwise`, `end if`, `repeat`, `times`, `end repeat`), operators (`to`, `is`, `+`), keywords (`for`, `text`, `a`, `number`, `as`), strings, whole numbers, and variables. Uses standard TextMate scopes compatible with light, dark, and high-contrast themes.
- **Keywords inside strings stay text:** String literals are tokenized first and close at `"` or end-of-line, so empty strings (`""`), Unicode text, and incomplete strings do not leak highlighting.
- **12 beginner snippets:** `hello`, `show`, `set`, `change`, `asktext`, `asknum`, `if`, `ifelse`, `repeat`, `counter`, `total`, and `program`.
- **Editing helpers:** Automatic indentation inside `if`/`otherwise`/`repeat` blocks, outdenting on `otherwise`/`end if`/`end repeat`, auto-closing double quotes, block folding, and ViLok-aware word selection.

## Manual installation

Copy (or symlink) `editors/vscode` into your editor's extensions directory:

- **VS Code — Windows (PowerShell):**
  ```powershell
  Copy-Item -Recurse -Force .\editors\vscode "$env:USERPROFILE\.vscode\extensions\vilok-language-support-0.2.0"
  ```
- **VS Code — macOS / Linux:**
  ```sh
  cp -R ./editors/vscode ~/.vscode/extensions/vilok-language-support-0.2.0
  ```
- **Antigravity / Cursor:** Both are VS Code-compatible forks that support declarative TextMate grammar and snippet extensions using the same layout. Copy into the editor's matching extensions folder (`~/.cursor/extensions/` or Antigravity's extensions folder), or launch with `--extensionDevelopmentPath=./editors/vscode`. Live GUI verification in Cursor/Antigravity desktop windows has not yet been performed.

Restart the editor, then open any `.vilok` file (such as `examples/quiz.vilok` or `examples/shopping.vilok`).

## Testing locally without installing

Launch a temporary VS Code window with the extension loaded:

```sh
code --extensionDevelopmentPath=./editors/vscode examples/shopping.vilok
```

Check:
1. Status bar shows **ViLok** in the bottom-right corner.
2. Commands, strings, numbers, operators, and variables highlight cleanly in light, dark, and high-contrast themes.
3. Typing `ifelse`, `counter`, or `total` + `Tab` expands valid ViLok code.
4. Pressing `Enter` after `if x is 1` indents, and typing `otherwise` or `end if` aligns with `if`.
5. Folding arrows appear next to `if` and `repeat` lines.
6. Strings like `show "if repeat end if"` stay entirely colored as strings and do not trigger indentation.

## Packaging a `.vsix` (optional)

If you have `@vscode/vsce` installed:

```sh
cd editors/vscode
npx @vscode/vsce package
```

This creates `vilok-language-support-0.2.0.vsix` locally (do not commit generated `.vsix` files).

## Scope and limitations

- Purely declarative: no runtime JavaScript, no language server, no telemetry, and no network requests.
- Does not replace `vilok check <file.vilok>` for verifying program correctness.
- Not yet tested live inside Cursor or Antigravity GUI windows, and `.vsix` packaging requires `@vscode/vsce` (not installed by default).
- Vim / Neovim support is deferred as a lightweight future option once this VS Code extension sees user feedback.
