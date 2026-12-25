# Language consistency review

Proposal, not decided. Written 2026-12-26 against ViLok 0.2.0 on main and [language-proposals.md](../language-proposals.md). Decided wording is marked **decided**; everything else waits for Sajid.

## The pattern a beginner learns

After the quiz and the shopping example, a beginner knows four rules:

1. A line starts with a lowercase verb: `set`, `show`, `ask`, `if`, `repeat`.
2. `set ... to ...` stores. `is` only checks. **decided**
3. A block opens with a word and closes with `end` plus that word. **decided**
4. Quotes mean "these exact words". No quotes means a stored name.

These four rules predict almost every proposal well. The test below asks: given only the rules, would a beginner guess the right line?

| Feature | Proposed line | Predictable? |
| --- | --- | --- |
| Subtract | `set lives to lives - 1` | Yes, follows `+` |
| Compare | `if age is at least 18` | Yes, follows `is` |
| Loop a list | `for each item in basket` ... `end for` | Yes, follows rule 3 |
| Add to list | `add "milk" to basket` | Mostly. Looks like maths (see 3 below) |
| Round | `round price to 2 places` | Yes, verb first |
| Task result | `set total to addtax using 20 and 0.15` | Partly. `using` is new |
| Failure | `try` ... `otherwise` ... `end try` | Yes, reuses `otherwise` |
| Window | `button "Add"`, `when "Add" is pressed` | Partly. Events are new |

## Inconsistencies found

1. **Command words can be names.** Only `set`, `to` and `is` are reserved, so `set show to 5` then `show show` runs today. Recommend reserving every command and joining word: `set to is show ask for text number as if otherwise end repeat times`, plus each new one as it's approved. `a` can stay a name, since it only appears inside `ask` lines and is common in examples.
2. **Capitals split names.** `set Price to 5` then `show price` fails with "might have no value". Commands must be lowercase but names need not be. Recommend lowercase-only names, so there's one spelling of every name.
3. **`add` means two things.** `+` adds numbers and `add` would add list items. Keep `add` for lists only, and have the checker answer `add 5 to total` with the `set` form. The alternative, `put "milk" in basket`, avoids the clash but reads less naturally.
4. **`and` would mean two things.** Conditions use `and` (`age is at least 13 and age is at most 19`) and task inputs use it too (`using price and rate`). This is safe only because a task can't be used inside `if`. Keep that rule, or switch task inputs to commas.
5. **No way to show a label with a value.** Every example spends two `show` lines on "Total" and the number. `+` can't join them because mixing text and numbers is an error (**decided**). Recommend `with`, which joins values into text with one space: `show "Total:" with total`, and also in `set`. It's explicit, so it doesn't break the no-mixing rule. `and` was suggested in the beginner review but now clashes with logic.
6. **Articles in the sketch.** The decided sketch says `move the file to "Pictures"` and `if the file is a picture`, but `for each file` names it `file`. AI assistants will mix `file` and `the file`. Recommend never using "the" before a name: `move file to "Pictures"`. The sketch is marked "not final wording", so this doesn't change a decision.
7. **`is a picture` is a new kind of check.** It needs type words (`picture`, `document`). `if kind of file is "picture"` reuses the existing `is` with text and needs only one new value phrase, `kind of`. This matches the open question in state.md.
8. **`of` should be the only way to reach a part of a value.** `count of basket`, `kind of file`, `name of person` (records, later). One joining word for "part of" keeps AI output predictable.

## Two ways to say one thing

None of the current or proposed commands overlap, as long as these stay out:

- `while` or `until` loops next to `repeat`. Use `repeat` with a count, or `for each`.
- `else` or `else if`. `otherwise` is the only alternative path. A second choice nests an `if`.
- `print`, `say` or `display` next to `show`.
- Symbol comparisons (`>`, `==`) next to the words.
- A `return` word next to `give back`.

## Keywords that can go

- `times` is required in `repeat 3 times`. Keep it. It's what makes the line English.
- `a` in `ask for a number` is required. Keep it, but list it in the guide so AI copies it.
- `places` in `round price to 2 places`. Keep it; "round to 2" alone is unclear.
- `do` in `do greet using "Sam"` is the one word with no meaning of its own. It's still needed so the line starts with a verb. Keep it.

## What confuses AI assistants most

From the grammar alone (no model tests were run): Python habits (`=`, `print`, `else:`, `#`), forgetting `end if`, writing `if x == 5`, single quotes, joining text with `+`, and inventing `while`. [ai-generation-rules.md](ai-generation-rules.md) covers each.

## Recommended simplifications

1. Reserve all command and joining words.
2. Lowercase-only names, with `_` allowed between letters (`add_tax`).
3. `with` to join a label and a value into text.
4. Drop "the" from the sketch wording.
5. `kind of file is "picture"` for file types.
6. Keep `of` as the only "part of" word.
