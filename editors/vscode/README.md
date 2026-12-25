# ViLok for VS Code (Experimental)

Optional, declarative VS Code language support for `.vilok` files.

## What is included

- **Language recognition:** Registers `.vilok` files as `vilok` on Windows, macOS, and Linux.
- **Syntax highlighting:** TextMate grammar (`syntaxes/vilok.tmLanguage.json`) highlighting commands (`set`, `show`, `ask`), control flow (`if`, `otherwise`, `end if`, `repeat`, `times`, `end repeat`), operators (`to`, `is`, `+`), keywords (`for`, `text`, `a`, `number`, `as`), strings, whole numbers, and variables across light and dark themes.
- **Beginner snippets:** `hello`, `set`, `asktext`, `asknum`, `if`, `ifelse`, `repeat`, and `program`.
- **Editing helpers:** Automatic indentation inside `if`/`otherwise`/`repeat` blocks, outdenting on `otherwise`/`end if`/`end repeat`, auto-closing double quotes, block folding, and ViLok-aware word selection.

## Manual installation

Copy (or symlink) the `editors/vscode` folder into your VS Code extensions directory:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item -Recurse -Force .\editors\vscode "$env:USERPROFILE\.vscode\extensions\vilok-language-support-0.2.0"
  ```
- **macOS / Linux:**
  ```sh
  cp -R ./editors/vscode ~/.vscode/extensions/vilok-language-support-0.2.0
  ```

Restart VS Code, then open any `.vilok` file (such as `examples/quiz.vilok` or `examples/shopping.vilok`).

## Testing locally without installing

Launch a temporary VS Code window with the extension loaded:

```sh
code --extensionDevelopmentPath=./editors/vscode examples/shopping.vilok
```

Check:
1. Status bar shows **ViLok** in the bottom-right corner.
2. Commands, strings, numbers, operators, and variables are highlighted in both a light theme and a dark theme.
3. Typing `ifelse` or `repeat` + `Tab` expands valid ViLok code.
4. Pressing `Enter` after `if x is 1` indents, and typing `otherwise` or `end if` aligns with `if`.
5. Folding arrows appear next to `if` and `repeat` lines.

## Packaging a `.vsix` (optional)

If you have `@vscode/vsce` installed:

```sh
cd editors/vscode
npx @vscode/vsce package
```

This creates `vilok-language-support-0.2.0.vsix` locally (do not commit generated `.vsix` files).

## Scope and limitations

- Purely declarative: no runtime JavaScript, no language server, no telemetry, and no network requests.
- Does not modify or validate ViLok syntax beyond highlighting and snippets; run `vilok check <file.vilok>` to verify a program before running it.
