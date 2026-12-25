# ViLok

ViLok is a small programming language for beginners and people who use AI to write code. This first build can store whole numbers and add them.

## Try it

Install Rust with Cargo. Open a terminal in this folder and check [the price example](examples/price.vilok).

```sh
cargo run -- check examples/price.vilok
cargo run -- run examples/price.vilok
```

The first command checks every line without running the program. The second checks it and then runs it.

```text
set price to 20
set price to price + 5
```

The first line stores 20 under the name `price`. The second reads that value, adds 5 and stores 25 in its place. A successful run is silent. The values disappear when the program ends. Run `cargo test price_example` to verify the result.

Try changing `to` on line 2 to `is` and checking again. ViLok will point to line 2 and suggest the correct wording.

## Limits of this build

- Write one command per line. Leave spaces around `+`. Blank lines are fine.
- Use names made of letters A to Z or a to z. Capitalization matters. The words `set`, `to` and `is` are reserved.
- Use a whole number from 0 to 9223372036854775807 or a name you already set. You can add two such values per line. ViLok checks whether the sum fits when it runs.
- Save the program as a UTF-8 text file ending in `.vilok`. The terminal command reads the file you select. Scripts cannot open files, use the internet or start other programs.

These limits describe the prototype. The full command list and the GPL version are still open.

## Build and test

Run `cargo build --release` to create `target/release/vilok` (`vilok.exe` on Windows). Run `cargo test` to test the engine and terminal commands.
