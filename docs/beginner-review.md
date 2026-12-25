# Beginner review

Reviewed on 2026-12-25 against ViLok 0.2.0 (main at 2a0afd7). I read the guide, the README and the three examples, then wrote small programs the way a first-timer would and ran `vilok check` on them. The quoted errors below are what the checker printed.

Everything here is a suggestion. Wording and features are Sajid's call, and nothing in this file changes docs/decisions.md. Arithmetic wording has its own open issue (#6), so the ideas about it are input for that issue only.

## What already works

The examples read out loud almost as plain English. `ask for a number as age` asks again on bad input instead of crashing, and the checker reports the line before anything runs. That is a good start for someone who has never coded.

## Five biggest obstacles

### 1. You can't show a label and a value together

Most first programs want to print something like "Total: 25". In ViLok that takes two lines (`show "Total in dollars"` then `show total`), as the shopping example does. A beginner who tries the obvious join gets an error that sounds unrelated:

```text
set total to 5
show "Total is " + total
```

> Line 2: Only numbers can be added. Try 2 + 3 without quotes.

### 2. Comparisons stop at "is"

`if` only checks whether two things are equal. "Is the age over 17?" and "is the answer wrong?" are the next questions people ask, and both fail with the same hint:

> Line 2: Try 'if age is 18'.

That hint shows what works but not that `>`, `not` or "more than" are missing on purpose. A beginner will keep rewording the line.

### 3. Maths is one plus sign

You can add two values and nothing else. `set x to 10 - 2` and `set c to a + b + 1` both give:

> Line 1: Use one value or two numbers joined by '+', like 2 + 3.

Numbers can't go below 0 either, so a game that loses points or a budget that goes negative can't be written yet. The number prompt also says "Enter a whole number from 0 to 9223372036854775807", which looks scary to a newcomer.

### 4. Habits from other languages get a generic error

These are the mistakes I'd expect most, and the checker gives the same catch-all line for most of them:

| What a beginner types | What the checker says |
| --- | --- |
| `Show "hi"` | Start with 'set', 'show', 'ask', 'if' or 'repeat'. |
| `else` | Start with 'set', 'show', 'ask', 'if' or 'repeat'. |
| `# add prices` | Start with 'set', 'show', 'ask', 'if' or 'repeat'. |
| `end` on its own | Check the matching 'if' or 'repeat' above this line. |
| `set my name to "Sam"` | Try 'set price to 20'. Use 'is' only for comparisons. |
| `show total` before setting it | 'total' might have no value here. Set it first on every path... |

The decisions say errors should suggest the right wording. Here the right wording is known (`show`, `otherwise`, `end if`, `myname`), but the message doesn't name it. "Might have no value" also reads oddly when the name was never set at all.

### 5. Getting started still assumes a terminal and Rust

Outside the Windows preview zip, the first step is installing Rust and typing `cargo run -- run examples/quiz.vilok`. The guide then says to use `cargo run --` in place of `vilok`, which is a lot to hold for someone on day one. The guide's last paragraph also uses terms like UTF-8, reserved words and the 19-digit number limit, which mean nothing to a beginner. This matches the "terminal may put off beginners" weak spot already noted in docs/decisions.md.

## Simpler English-like wording to consider

All of these keep one exact way to say each thing.

- Show text and a value on one line: `show "Total in dollars:" and total`. "and" reads naturally and avoids reusing `+` for text, which the decisions keep separate from numbers.
- Ask with the question built in: `ask "What is your name?" for text as name`. It saves the extra `show` line that every example has before an `ask`.
- More comparisons, in words: `if age is not 18`, `if age is more than 17`, `if age is less than 13`. Words fit the rest of the language better than `>` and `<`.
- Subtraction for issue #6: `set lives to lives - 1`, plus a clear answer on what happens below 0.
- Error hints for near misses: "Commands are lowercase. Try 'show'.", "Use 'otherwise' in place of 'else'.", "Write 'end if' or 'end repeat'.", "Names can't have spaces. Try 'my_name'." (only if Sajid allows underscores) and "'total' has no value yet. Set it before this line."

## Three small features

1. **Notes in a program.** A line like `note add up the prices` that ViLok skips. AI-written code is easier to read with a few plain notes, which fits "you can read what AI wrote". Right now there is no way to write one.
2. **Show with a label.** The `show ... and ...` form above. It would remove about a third of the lines in the shopping example.
3. **A starter file.** `vilok new hello.vilok` writes a tiny working program with a note on each line, so the first run never starts from an empty file.

## Not covered

I left the interpreter, tests and tutorials alone, since Copilot is working there. I didn't test with real first-time users. The obstacles above are my guess at what they'd hit, based on running these mistakes through the checker.
