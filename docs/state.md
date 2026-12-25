# Current state

Last updated: 2026-12-26

Claude, update this file whenever the state changes, by replacing old facts instead of adding a log.

## Done

- The design interview is finished, and the original 20 decisions are recorded in `docs/decisions.md`.
- The version 1 command list is drafted with four example programs (move pictures out of Downloads, shopping list, tip calculator window, save today's weather): https://claude.ai/artifact/8jsLoR9ZGT3yhFmfWFFcMq
- A guide to paste into AI chats is drafted. It was tested with Haiku and Sonnet. At first, 9 of 12 programs were worded correctly. After a fix, 5 of 5 from Haiku were. This checked wording only, and no program was run.
- Sajid approved starting with the confirmed `set` examples. The Rust engine checks and runs [the price example](../examples/price.vilok). Tests verify that it ends with 25. There is no display command yet.
- The terminal reads the selected source file. Scripts have no file or internet commands. The permission system is still to come.
- See [README.md](../README.md) for commands and temporary limits. The local Git repository points to GitHub. No changes have been pushed.

## Waiting on Sajid

- Whether the wording in the example programs is right.
- Two choices in the draft are unconfirmed:
  - three file permissions (reading, adding, removing) instead of "allow moving files"
  - `if kind of photo is "picture"` instead of "if the file is a picture"
- Which GPL version to use.
- The remaining draft wording can change.

## Next

- Bring the draft guide and examples into this folder for review. Confirm the next command with Sajid before adding it.
- Build and test permission checks before introducing any file or internet commands. The order of later features is still open.

## Known problem

- The guide is about 1,100 words, which is nearer two pages than the one-page goal.

## Where things are

- The draft guide (`guide.md`) and the four draft `.vilok` files are in the ViLok project's files on claude.ai under `vilok-v1`. They are not in this folder or on GitHub.
