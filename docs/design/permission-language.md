# Permission language

Proposal, not decided. Nothing here is built, and file and network commands stay disabled until Sajid approves the wording and the checks are tested (issue #7).

## Decided rules this builds on

- A program lists the files, sites and secrets it needs in plain English. ViLok blocks everything else.
- One approval screen before the first run, plus a second check before risky steps (deleting, overwriting, sending files out).
- At a risky step the person can answer yes, no, or yes to all for this run.
- "Everywhere" is allowed with a loud red warning, and the person must type yes.
- Add-ons are ViLok only, from Sajid's reviewed list.

## Declarations

Every `allow` line goes at the top of the program, before any other command, so the whole request is on screen at once. The checker refuses `allow` anywhere else.

| Need | Line |
| --- | --- |
| Read files | `allow reading files in "Downloads"` |
| Create new files | `allow creating files in "Reports"` |
| Change or replace existing files | `allow changing files in "Reports"` |
| Move files | `allow moving files from "Downloads" to "Pictures"` |
| Delete files | `allow deleting files in "Downloads"` |
| Read a website | `allow visiting "weather.example.com"` |
| Send data to a website | `allow sending to "forms.example.com"` |
| Use a secret | `allow using secret "weather_key" with "weather.example.com"` |

Why five file verbs: each answers a different "what could go wrong" question, and the approval screen can show the scary ones in red. Moving names both folders, because it removes from one and adds to another. Whether to merge some of these (the open question "reading, adding and removing") is in [decisions needed](decisions-needed.md).

Folder rules:

- A folder name like `"Downloads"` means that folder in the person's home folder, on every platform.
- A folder includes everything inside it. `"Downloads/old"` narrows it.
- `..`, `~` and links that lead outside the folder are refused. ViLok checks the real location of every file before touching it.
- `everywhere` is the only broad form: `allow reading files everywhere`.

Secrets:

- A secret is read from the person's system keychain, never written in the program.
- It's tied to one site. ViLok only sends it there, and `show` refuses to print it.

## Approval screen (first run)

```text
tidy.vilok wants to:

  Read files in Downloads
  Move files from Downloads to Pictures
  DELETE files in Downloads/old     (can't be undone)

Nothing else: no other files, no websites, no secrets.

Allow this? [yes / no]
```

- Shown by `vilok run` before any step runs. `vilok check` prints the same list without asking, so a person can review an AI-written program first.
- Approval is remembered for that exact program. If the file changes, ViLok asks again and marks new lines as new.
- `no` means nothing runs.
- `vilok forget tidy.vilok` removes a saved approval. `vilok approvals` lists them.

## Broad access

```text
WARNING: tidy.vilok wants to read every file you can open,
including documents, photos and saved passwords in browsers.

Type yes to allow it:
```

The warning says what could be read or lost, not "are you sure". A one-letter `y` isn't accepted here.

## Before a risky step

Deleting, replacing an existing file and sending data out each get a second check while running:

```text
Line 9 wants to delete "old-invoice.pdf" from Downloads/old.
It won't go to the bin. It can't be undone.

[yes] [no] [yes to all deletes this run]
```

- The message names the exact file or site and says plainly whether it can be undone.
- "Yes to all" covers only the same kind of step in the same folder, and only until the run ends.
- `no` fails that step. Without `try`, the program stops and reports what was done. With `try`, it skips that file.
- If the program is run with no person to answer (for example from a schedule), risky steps fail rather than going ahead.

## Add-ons

- An add-on gets no permissions of its own. It can only use what the main program's `allow` lines grant.
- If an add-on needs access, the approval screen names it: `The "dates" add-on wants to read files in Documents.`
- An add-on can't reach secrets unless the program passes them in for that call.

## Readability checks

Each line reads aloud as a sentence, starts with a verb like every command, and names a place a person can find. The words for steps in the program will match: `delete file`, `move file to "Pictures"`, `send ... to "forms.example.com"`.

## Open for Sajid

- Whether the five file verbs stay separate.
- Whether deleting goes to the bin by default.
- What a folder name means when it isn't in the home folder (full paths, other drives).
- Whether a schedule or other unattended run can ever pre-approve risky steps.
