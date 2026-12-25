# ViLok

## What ViLok is

ViLok is Sajid's own lightweight, security-first programming language for vibe coders and beginners. It has an intuitive, English-like syntax and is meant to run on Windows, macOS and Linux.

Its main promise is that you can read what AI wrote. A powerful but hard-to-read feature stays out.

GitHub repository: https://github.com/sazid63/ViLok

## Current state

`docs/state.md` says what is done, what is waiting on Sajid and what comes next. `docs/decisions.md` has the decisions, the open questions and the weak spots to watch.

@AGENTS.md
@docs/state.md

- Read `docs/decisions.md` before any design or build work.
- Never treat an open question as settled. Ask Sajid.
- Once Sajid makes a decision, record it in `docs/decisions.md`.
- When the state changes, update `docs/state.md`.

## Which model does the work

This is Sajid's standing rule, and it always applies: use Sonnet and Haiku subagents for any work that does not need Opus.

- Haiku: finding files, lookups, and simple mechanical edits.
- Sonnet: routine coding, tests and docs, working from a clear spec.
- Opus: language design, security decisions, hard bugs, and final review of delegated work.

Use these two subagents when they exist in `.claude/agents/`:

- `scout` (Haiku): read-only search and lookup.
- `builder` (Sonnet): routine implementation, tests and docs.

If they are not there, start a general subagent with its model set to Haiku or Sonnet instead. Do the same with Haiku for a simple mechanical edit, because `scout` cannot edit files.

## Working rules

- Write docs and ViLok's error messages in words a beginner can understand.
- Sajid is new to how languages are built, so explain technical terms plainly.
- Write the engine (the program that runs ViLok code) in Rust.
- Every file or internet request goes through the permission check.
- Keep one exact way to say each thing.
- Keep the language small enough for a one-page guide.
- If something would weaken security, tell Sajid before doing it.
- Keep Windows, macOS and Linux in mind. The local project folder is on Windows, but ViLok is meant for all three.
- Never commit secrets such as passwords, tokens or keys.
- Once there are tests, run them before saying that work is done.

## Commands

- Read `docs/guide.md` for the working syntax.
- Try the built-in quiz with `cargo run -- demo`.
- Run an interactive example with `cargo run -- run examples/shopping.vilok`.

- Build with `cargo build --release`.
- Check a script with `cargo run -- check examples/price.vilok`.
- Run a script with `cargo run -- run examples/price.vilok`.
- Test with `cargo test`. Also run `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings`.
