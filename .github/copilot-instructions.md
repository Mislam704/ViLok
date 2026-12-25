# ViLok engine work

Read [AGENTS.md](../AGENTS.md), [project state](../docs/state.md), [decisions](../docs/decisions.md) and the latest task handoff. Compare the current branch with main before applying earlier session patches. Skip changes already merged.

- Follow the [current specification](../docs/specification.md) unless implementing an assigned part of the [approved 0.3 plan](../docs/design/build-0.3.md). Keep undecided syntax out of runnable examples.
- The terminal and playground share the Rust interpreter. Preserve side-effect-free checking, plain-English errors and the boundary between scripts and host access. Include a regression test for each behavior change.
- Run the [contributor checks](../CONTRIBUTING.md#check-and-share), including WebAssembly checks for shared engine changes. Report exact results by checkout and platform.
- If a push is denied, preserve commits and provide a [verified patch](../CONTRIBUTING.md#hand-off-without-losing-progress) with its base and head. Make sure new examples, tests and guides survive a fresh checkout. A local commit alone is invisible to other sessions.
