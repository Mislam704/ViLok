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
- [PR #9](https://github.com/sazid63/ViLok/pull/9) added guidance for curly quotes. [PR #10](https://github.com/sazid63/ViLok/pull/10) improved command help, added a quiz exercise and tested nested blocks.
- [PR #14](https://github.com/sazid63/ViLok/pull/14) made errors name the right word for common slips such as `Show`, `else` and a bare `end`.
- The merged suite has 26 tests (20 engine and 6 terminal). GitHub Actions runs the checks on Windows, macOS and Linux.
- [specification.md](specification.md) describes exactly what 0.2.0 does. Proposals for the rest of the language are in [design/](design/README.md).
- Scripts cannot access files, websites, secrets or the shell. Only the runner reads the program selected by the user.

## Waiting on Sajid

- The remaining version 1 wording, including site and secret permissions, file types and windows. The original [command draft](https://claude.ai/artifact/8jsLoR9ZGT3yhFmfWFFcMq) and four proposed programs are separate from this preview. The original draft files were stored in the Claude project under vilok-v1.
- Whether the file type check should be `if kind of photo is "picture"`.
- Which GPL version to use.
- Language questions 10, 11 and 13 to 15 in [decisions-needed.md](design/decisions-needed.md). Questions 1 to 7 are for 0.3. Questions 8 and 9 are [decided for later](design/arithmetic.md).

## Work outside main

- Copilot reported a starter kit on its session-local branch `work/starter-kit` at `3505722`, based on `0a3ac56`. Recover the patch, review it and retest against current main before counting those examples or tests as shipped.
- Copilot also received a follow-up on diagnostics, reliability, integration tests and an AI quickstart. Check its latest handoff before editing those areas. A session-local commit is not a GitHub branch.

## Next

- Measure the [input budget test profile](design/input-limits.md) before choosing runner defaults. No fixed language-wide input size was adopted.

- Build 0.3 from [build-0.3.md](design/build-0.3.md), in its four suggested pull requests. The wording is approved.
- Try the quiz and shopping program with first-time users. Check whether they can change the question and fix a mistake using the error message.
- Settle decimal storage and formatting before implementing division after 0.3. Lists are still a proposal.
- Build and test the [five file permissions](design/permission-language.md) from question 12 before enabling file commands. Internet access also needs separate checks. Simple windows are still planned.

## Current limits

The number range, name rules, depth of 32 blocks and one million steps are temporary implementation limits. There are no decimals, lists, reusable functions, file commands or windows yet.
