# Language roadmap

Advisory until Sajid approves it. Version 1 scope is **decided**: chore scripts plus very simple windows, run from the terminal. Web apps and games are out for now.

## Scoring

H = high, M = medium, L = low. "Build" is implementation cost, "Risk" is security impact. Lower is better for both.

| Feature | Beginner value | Readable | AI-reliable | Build | Risk | Stage |
| --- | --- | --- | --- | --- | --- | --- |
| Comparison words (`is more than`...) | H | H | H | L | L | 1 |
| `and` / `or` (no mixing) | H | H | M | L | L | 1 |
| `- * /`, negative numbers | H | H | H | L | L | 1 |
| `with` to join label and value | H | H | H | L | L | 1 |
| `note` | M | H | H | L | L | 1 |
| Name rules (lowercase, `_`, reserved words) | M | H | H | L | L | 1 |
| Lists and `for each` | H | H | M | M | L | 1 |
| `try` / `otherwise` | M | H | M | M | L | 1 |
| File permissions and file commands | H | H | M | H | H | 1 |
| Simple windows | H | M | M | H | L | 1 |
| Decimals and `round` | H | H | H | M | L | 1 if the dependency is approved, else soon after |
| Tasks with `using` and `give back` | M | M | M | M | L | Soon after 1 |
| `yes` / `no` values | M | H | M | L | L | Soon after 1 |
| Step-by-step run (`vilok run --steps`) | H | n/a | n/a | L | L | Soon after 1 |
| Records | M | M | M | M | L | Later |
| `use tasks from` other files | M | M | M | M | M | Later |
| Website reading and secrets | M | M | M | H | H | Later |
| Add-ons | M | M | M | H | H | Later |
| Asking an AI model from a script | M | M | L | M | H | Experimental |
| Web apps, games | L for v1 | M | L | H | M | Excluded for now (decided) |
| Concurrency, threads | L | L | L | H | M | Excluded |
| Classes, inheritance, macros, generics | L | L | L | H | L | Excluded |
| Running shell commands or code text | L | L | L | L | H | Excluded |
| `while` loops, symbol comparisons, `null` | L | M | L | L | L | Excluded (second way to say something, or a source of confusion) |

## Version 1, in build order

1. **Small language fixes (0.3).** Comparison words, `and`/`or`, `-` and `*` with the bracket rule (`/` waits for decimals), negative numbers, `with`, `note`, name rules. All are parser and engine changes with no new dependencies, and they unblock most beginner programs.
2. **Lists (0.4).** `an empty list`, `add`, `remove`, `for each`, `count of`.
3. **Failures (0.4).** `try` / `otherwise` and the four-line run-time messages.
4. **Permissions, then files (0.5).** The checker and approval screen first, with file commands switched on only after their tests pass (issue #7).
5. **Windows (0.6).** One window, `row`, text, boxes, buttons, `when`.
6. **Decimals** wherever the dependency decision lands. Money is a common first program, so earlier is better.

## Disproportionate value

These cost little and help beginners most:

- `vilok check` printing the permission list in plain English. It turns "can I trust what AI wrote?" into a list a person can read.
- A step-by-step run that shows each line and the values it changed. It's cheap to build because the engine already counts steps, and it replaces a debugger.
- Error hints that name the right word (started in 0.2).
- `with`, which removes a third of the lines in today's examples.

## Backward compatibility

Every proposal adds lines that are errors today, so 0.2 programs keep working. Two exceptions need care: lowercase-only names would break a program that uses `Price`, and reserving command words would break `set show to 5`. Both are rare. The checker should explain the new rule when it rejects them.

## Upkeep

The guide must stay one page (**decided**). Stage 1 fits if the guide moves the grammar to [specification.md](../specification.md) and keeps only examples. Anything that can't be explained in two lines of the guide is a sign to wait or cut it.
