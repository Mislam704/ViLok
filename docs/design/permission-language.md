# Permission language

The file permission flow for [issue #7](https://github.com/sazid63/ViLok/issues/7) is [decided](../decisions.md#file-access). File and network commands remain disabled. Examples show the design for a future runner. Website, secret, add-on and saved approval details beyond the recorded decisions remain proposals.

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
| Use a secret | `allow using secret "weather_key" for "weather.example.com"` |

Each verb grants one action. Creating cannot replace an existing file. Moving names both folders and grants no separate read or delete right. Replacing a destination also requires changing permission and an overwrite confirmation. A move that would overwrite a file must appear as such in the prompt. A move grant alone cannot replace the destination.

Folder rules:

- A name like `"Downloads"` defaults to a folder under the person's home. The user may explicitly choose another root, including an external drive, in the runner. Always show the resolved locations before approval. A script cannot choose a wider location on its own.
- Grants include descendants. `"Downloads/old"` narrows the scope. Check real path components, including the parent of a new file, for every operation. A matching name prefix is insufficient.
- Refuse parent traversal, home shortcuts and absolute paths supplied in place of a scoped name. Check both ends of a move. Use operating system handles anchored in the approved folders. If a link, mount or folder swap makes the target uncertain, stop before reading or writing. Recheck after user prompts. Never fall back to an unchecked path.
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
- For the first implementation, a grant lasts one run. If remembering approvals is added later, changing the program, permissions or resolved folders must require fresh approval.
- `no` means nothing runs.
- Possible future controls for saved approvals are `vilok forget tidy.vilok` and `vilok approvals`.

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

- For overwrite and deletion, the message names the exact file. For sending data, it names the site. It identifies the action and says plainly whether it can be undone.
- "Yes to all" covers only the same kind of step in the same folder, and only until the run ends.
- Refusal stops the step before any change. Report prior work. The proposed `try` syntax is separate work and cannot grant permission.
- Ask through a trusted runner prompt, separate from program input. Piped answers cannot grant permission. Refuse if the prompt is cancelled, input ends or the run is unattended. Never treat silence as approval.

## Checks before enabling any file command

| Case | Required outcome |
| --- | --- |
| Windows | Reject a different drive, UNC or device path, alternate data stream, or junction out of scope. A drive chosen as its own root needs its own grant. |
| macOS | Reject a link to an unapproved volume. Respect the actual volume's case and Unicode rules when identifying the folder. |
| Linux | Reject links and mount crossings outside the grant, including a directory swapped while a prompt is open. |
| All platforms | Reject an undeclared action, a sibling such as `Reports-old` for a `Reports` grant, and a move with only one end approved. Check that no file changed. |
| Refusal | Initial refusal runs nothing. A later refusal keeps completed work. A batch confirmation must not cross actions, roots, source/destination pairs or runs. |

Example messages for the future runner:

- “You declined file access. No steps ran.”
- “Line 6: This file is outside the approved Reports folder. Nothing was written.”
- “Line 9: You declined to replace April.txt. The original is unchanged. Two earlier files were created.”
- “Line 12: Deleting a file needs your confirmation. Run this program interactively.”

## Add-ons

- An add-on gets no permissions of its own. It can only use what the main program's `allow` lines grant.
- If an add-on needs access, the approval screen names it: `The "dates" add-on wants to read files in Documents.`
- An add-on can't reach secrets unless the program passes them in for that call.

## Readability checks

Each line reads aloud as a sentence, starts with a verb like every command, and names a place a person can find. The words for steps in the program will match: `delete file`, `move file to "Pictures"`, `send ... to "forms.example.com"`.

## Open for Sajid

- Whether deleting goes to the bin by default.
- Whether to support saved grants after the first implementation.
