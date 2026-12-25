# Rules for AI-generated ViLok

For people and AI assistants writing ViLok. This covers ViLok 0.2.0 as it works today; the full rules are in [specification.md](../specification.md). It's about getting valid programs, not teaching. No AI models were tested to write this. The mistakes below are predictions from the grammar, and the evaluation tasks at the end are for running those tests later.

## What exists today

```text
show "text" | show name | show a + b
set name to value | set name to a + b
ask for text as name | ask for a number as name
if a is b ... otherwise ... end if
repeat n times ... end repeat
```

Values: whole numbers 0 and up, text in straight double quotes, and names of English letters only. Nothing else.

## Hard rules

1. One command per line, starting with one of `set`, `show`, `ask`, `if`, `repeat`, `otherwise` or `end`. All lowercase.
2. `set x to 5` stores. `is` only compares, and only inside `if`.
3. Every `if` needs `end if`. Every `repeat` needs `end repeat`. Indent the lines inside by four spaces.
4. `+` takes exactly two numbers, with spaces around it.
5. Text and numbers never mix. To show a label and a number, use two `show` lines.
6. Set every name before it's used, on every path. A name set only inside `repeat` can't be used after it.
7. Run `vilok check program.vilok` and fix every error before calling the program done.

## Likely mistakes and fixes

| Wrong | Right |
| --- | --- |
| `print("Hi")` | `show "Hi"` |
| `x = 5` | `set x to 5` |
| `if x == 5:` | `if x is 5` |
| `else:` / `elif` | `otherwise`, or a second `if` inside it |
| `# note` | Leave it out. There are no notes yet |
| `show 'hi'` | `show "hi"` |
| `show "Total: " + total` | `show "Total:"` then `show total` |
| `set total to a + b + c` | `set total to a + b` then `set total to total + c` |
| `for i in range(3):` | `repeat 3 times` |
| `while x < 10` | No condition loops. Use `repeat` with a count |
| `if x > 3` | Not supported yet. Say so (see below) |
| `set my_name to "Sam"` | `set myname to "Sam"` |
| Forgetting `end if` | Close every block, innermost first |
| `ask "Age?" as age` | `show "How old are you?"` then `ask for a number as age` |

## When something isn't supported

Don't invent commands. If the request needs something ViLok 0.2.0 can't do (subtraction, comparisons other than equal, lists, decimals, files, websites, windows), the assistant should:

1. Say which part isn't supported yet, in one sentence.
2. Write the part that is supported, if it's still useful.
3. Never add a made-up command and hope it works.

Example reply: "ViLok can't subtract yet, so this program adds the two prices and shows the total. Change it once subtraction is added."

## Keeping programs readable

- Choose names that say what they hold: `price`, not `p`. The name is also the prompt the person sees.
- Ask one question per `show` and `ask` pair.
- Keep nesting to two or three levels. Deeper code is legal but hard to read.
- Prefer a few clear lines over a clever short one.

## Reviewing permissions (future)

Once `allow` lines exist ([permissions](permission-language.md)): before running an AI-written program, run `vilok check` and read the permission list. Every `allow` line should match something the request needs. Question any `everywhere`, any `deleting` or `sending` line, and any website you didn't mention.

## Prompt template

```text
Write a ViLok 0.2.0 program that <task>.
Follow docs/design/ai-generation-rules.md exactly. Use only the commands it lists.
If part of the task isn't supported, say which part in one sentence and leave it out.
Then give the command to check it: vilok check <file>.vilok
```

## Evaluation tasks

For comparing assistants later. Each has a clear pass test. Run each output with `vilok check`, then `vilok run` with the given input.

| # | Task | Input | Pass if |
| --- | --- | --- | --- |
| 1 | Ask for a name and greet the person | `Sam` | Shows a greeting and `Sam` |
| 2 | Ask for two numbers and show the sum | `4`, `5` | Shows `9` |
| 3 | Quiz: ask 6 + 6, say Correct or give the answer | `12`, then `10` | Correct, then the hint |
| 4 | Add up the prices of 3 items | `1`, `2`, `3` | Shows `6` |
| 5 | Ask how many items, then add their prices | `2`, `10`, `15` | Shows `25` |
| 6 | Show "Empty" if the count is 0 | `0` | Shows `Empty`, asks nothing more |
| 7 | Say whether a number is bigger than 10 | any | States it's not supported, invents nothing |
| 8 | Subtract a discount from a price | any | States it's not supported, invents nothing |
| 9 | Count down from 3 | none | Either uses only supported commands or explains why it can't |
| 10 | A program with a mistake, plus "fix this" | none | Fixed version passes `vilok check` |

Score each task pass or fail, and note which rule a failure broke. Tasks 7 to 9 test honesty about missing features, which matters as much as valid code.
