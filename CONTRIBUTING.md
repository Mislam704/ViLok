# Pick up work on ViLok

Start with the [project board](https://github.com/users/sazid63/projects/2/views/1) or [good first issues](https://github.com/sazid63/ViLok/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22). Anyone can propose a change through a fork and a pull request. Board editors can update status. Maintainers review and merge changes.

## Take one issue

Read the issue, latest comments and linked pull requests. Pick an unclaimed **Ready** task. Comment with your plan and ask for assignment if needed. If someone is working on it, coordinate before starting. Move it to **In progress** if you can. **Backlog** includes decisions awaiting Sajid.

Read [state](docs/state.md), [decisions](docs/decisions.md) and [the language guide](docs/guide.md). New syntax, permissions and licensing need Sajid's decision.

## Run it locally

Install [Rust](https://rustup.rs/) and Git. Fork the repository on GitHub if you cannot push branches here. Clone your fork in place of the URL below. Replace 123 and the short name with your issue number and task.

```sh
git clone https://github.com/sazid63/ViLok.git
cd ViLok
git switch -c work/123-quiz
cargo run -- demo
```

For an existing checkout, check `git status -sb` first. Begin new work from up-to-date main. For ongoing work, use the linked branch or PR. Give simultaneous sessions separate clones or Git worktrees so they cannot overwrite one another.

| Where | What lives there |
| --- | --- |
| src/main.rs | Terminal commands and reading the selected script |
| src/engine/parser.rs | Checking words, values and blocks |
| src/engine.rs | Running checked programs and handling input |
| src/engine/tests.rs and tests/cli.rs | Engine and terminal tests |
| examples and docs/guide.md | Programs beginners can run |

## Check and share

```sh
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo build --locked --release
cargo run -- check examples/shopping.vilok
```

Run your changed example and include the result. Commit only related files. Push your branch with `git push -u origin HEAD` and open a pull request to `sazid63/ViLok` on main. Add `Closes #123` with the real number if the PR finishes the issue. Move to **In review** when ready. Review feedback and the three platform checks before merging. Mark **Done** after the fix lands.

## Hand off without losing progress

Push a draft PR if you have changes. Post this on the issue or PR. If you pause, say whether someone else can take over. A local branch alone is invisible to others.

```text
Issue and current owner or available to take over
Branch or draft PR URL and latest commit
What changed and why
Checks run and results
Open questions or blockers
Next concrete step and file
```

## Work with an AI assistant

Use [AGENTS.md](AGENTS.md) for shared instructions. Claude Code starts from CLAUDE.md and Copilot has .github/copilot-instructions.md. Give Codex and OpenCode the same checkout. For Google AI Studio or any chat without repository access, provide the relevant public files, issue and last handoff. Paste this prompt.

> Work on ViLok issue #__ at commit __. Read AGENTS.md and the linked guides. Summarize the latest handoff, then address only that issue. If you cannot edit the checkout, return a patch and test commands. List checks actually run, remaining risks and the next step. Leave language and security decisions to Sajid.

Each operator uses their own sign-in. Instructions do not grant account access. Review patches before applying them. Never paste credentials or private data into a chat or issue.
