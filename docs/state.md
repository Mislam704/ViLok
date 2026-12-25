# Current state

Last updated: 2026-12-26

Replace old facts when the project changes.

## Shared work

Use the [ViLok board](https://github.com/users/sazid63/projects/2/views/1) and linked issues for current assignments and handoffs. Follow [CONTRIBUTING.md](../CONTRIBUTING.md) and [AGENTS.md](../AGENTS.md). The latest issue comment and pull request track ongoing work.

## Working now

- ViLok 0.2.0 is a terminal preview written in Rust. The source and project harness are on GitHub on main.
- Programs store text and whole numbers, add two numbers, show results, ask questions, choose between two paths and repeat steps.
- The checker examines all paths before a program runs. Wrong number answers get another try. The runner stops on overflow or closed input.
- See [the current guide](guide.md), [the quiz](../examples/quiz.vilok) and [the shopping total](../examples/shopping.vilok). These examples run. The older Claude draft covers more features.
- The 17 tests cover the engine and terminal. GitHub Actions runs the checks on Windows, macOS and Linux.
- Scripts cannot access files, websites, secrets or the shell. Only the runner reads the program selected by the user.

## Waiting on Sajid

- The remaining version 1 wording, including permissions, file types and windows. The original [command draft](https://claude.ai/artifact/8jsLoR9ZGT3yhFmfWFFcMq) and four proposed programs are separate from this preview. The original draft files were stored in the Claude project under vilok-v1.
- Whether file permissions should separate reading, adding and removing, and whether the wording should be `if kind of photo is "picture"`.
- Which GPL version to use.

## Next

- Try the quiz and shopping program with first-time users. Check whether they can change the question and fix a mistake using the error message.
- Confirm the next commands with Sajid. More arithmetic and lists would help build useful scripts.
- Build and test permission checks before enabling any script access to files or the internet. Simple windows are still planned.

## Current limits

The number range, name rules, depth of 32 blocks and one million steps are temporary implementation limits. There are no decimals, lists, reusable functions, file commands or windows yet.
