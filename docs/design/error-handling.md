# Error handling and recovery

Proposal, not decided. Keeps the **decided** rule: when a step fails, ViLok stops and explains what failed, what was already done and how to fix it, and a program can opt in to skipping failures.

## What works today

- Mistakes in the program are caught before anything runs: `Line 4: <fix> No steps ran.`
- A failed step stops the run: `Line 6: <what failed> Steps completed: 12.`
- Bad number answers are asked again. Closed input and number overflow stop the run.

Two gaps: "Steps completed: 12" doesn't say what those steps changed, and once files exist, "what already happened" matters more than a count.

## Message shape

Check-time messages stay one line. Run-time messages get up to four short lines, leaving out any that don't apply:

```text
Line 6: Could not move "cat.jpg" to Pictures.
Why: A file called "cat.jpg" is already there.
Done: Moved 3 of 10 files. Nothing else changed.
Fix: Rename the file, or add 'allow changing files in "Pictures"'.
```

Rules for every message:

- Name the line and the exact thing (file, name, value), never internal words like "token", "parse" or "panic".
- Say what changed outside the program. Only risky steps (files, sending) are listed under "Done". Showing and asking aren't.
- Give one fix, worded as something to type or do.
- Never hide a failure. No step fails silently, even inside `try`.

## Proposed messages

| Situation | Message |
| --- | --- |
| Bad number answer | `Enter a number, like 5 or 2.50.` (asked again) |
| Answer ended | `Line 3: The answer box closed before you answered. Run the program again.` |
| Name not set on every path | `Line 8: 'total' has no value if the 'otherwise' path runs. Set it before line 4.` |
| Name never set | `Line 8: 'totl' has no value yet. Did you mean 'total'?` |
| Division by zero | `Line 6: You can't divide by zero. 'people' was 0. Check it with 'if people is 0' first.` |
| Number too large | `Line 9: The result is too large. Use smaller numbers.` |
| List item missing | `Line 5: "milk" isn't in basket, so nothing was removed.` |
| List position (if added later) | `Line 7: basket has 3 items, so there is no item 5.` |
| File missing | `Line 4: Could not find "report.txt" in Documents.` |
| Permission not listed | `Line 4: This program didn't ask to delete files. Add 'allow deleting files in "Downloads"' at the top.` (check time) |
| Permission refused | `Line 4: You chose not to delete "old.txt". Nothing was deleted.` |
| Website failed | `Line 5: Could not reach weather.example.com. Check your internet connection.` |
| Program structure | `Line 9: Close the 'repeat' from line 3 with 'end repeat'.` |

Several of these already exist in some form; the table shows the target wording.

## Handling a failure on purpose

```text
for each file in "Downloads"
    try
        move file to "Pictures"
    otherwise
        show "Skipped" with file
    end try
end for
```

- `try` runs its block. If a step in it fails, the rest of the block is skipped, the `otherwise` block runs, and the program carries on after `end try`.
- `otherwise` already means "the other path" in `if`, so beginners read it the same way here.
- `otherwise` is required. A `try` with nothing to do on failure would be a silent failure, so the checker refuses it.
- Steps in `try` that completed before the failure stay done. ViLok doesn't undo them, and the guide says so plainly.
- Mistakes in the program itself (a misspelled name) are never caught by `try`. They fail at check time.
- Running out of steps and refused permissions on the first-run screen also can't be caught. They stop the run.
- A refused risky-step confirmation counts as a failure, so `try` can skip that one file and go on.

Later, if needed: a name holding the reason, such as `show problem` inside `otherwise`. Version 1 doesn't need it.

## When to retry

Retrying is safe only when doing the step twice can't change anything twice.

| Step | Retry? |
| --- | --- |
| Asking for input | Yes, automatic. Already works |
| Reading a file or a web page | Safe to retry |
| Creating, changing, moving or deleting a file | No automatic retry. A half-finished move could run twice |
| Sending to a website | Never automatic. It might already have arrived |

So version 1 has no `retry` command. A person can run the program again, and "Done" tells them what already happened. A later `try 3 times` could be limited to reads only, and the checker would refuse it around a risky step.

## Program structure errors

The checker should name both ends of a broken block, as in "Close the 'repeat' from line 3". Today it points to the opening line only.
