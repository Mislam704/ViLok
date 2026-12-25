# ViLok

For Gemini and Antigravity, start with [AGENTS.md](AGENTS.md), [current work](docs/state.md), [decisions](docs/decisions.md) and [contribution checks](CONTRIBUTING.md).

- Follow the assigned task. Check current branches, issues and pull requests for conflicting work. Use a separate checkout or worktree when another agent is active.
- The [website](website/README.md) embeds the [playground](playground/README.md). Rebuild the Rust WebAssembly module before testing either. Follow the [browser checks](CONTRIBUTING.md#browser-checks) and verify changed journeys in a real browser. Report which checks were automated and what you observed interactively.
- Keep runnable examples consistent with the [current guide](docs/guide.md). The [0.3 build plan](docs/design/build-0.3.md) describes future behavior. Check the [editor](editors/vscode/README.md) and [packaging](docs/installation.md) instructions for work in those areas.
- Keep generated site files, binaries and personal browser data out of commits. A local preview does not authorize a deployment.
- Keep the session focused. Read only relevant files, reuse existing tools and stop after verifying the requested deliverable. Do not change billing or buy more usage.
- Keep scripts lightweight and permission checks intact. Leave syntax, security policy and licensing choices to Sajid.
- Report the branch, base commit, changed files, actual test results and next step. If you cannot push, provide a portable patch against the stated base. Never claim a local change is on GitHub without verifying it.
