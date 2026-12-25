# ViLok 0.2.0 specification

This describes what the interpreter on main actually does today (checked against `src/engine.rs` and `src/engine/parser.rs` on 2026-12-26). It does not describe proposed features. For those, see [design/README.md](design/README.md).

Each section starts with the plain version. "Exact rules" are for people building or testing the interpreter.

## Programs and lines

A program is a UTF-8 text file ending in `.vilok`. It has one command per line, read from top to bottom. Blank lines are skipped. Spaces and tabs at the start of a line (indentation) don't change anything; they only help people read blocks.

Exact rules:

- A byte order mark at the start is ignored. Windows (CRLF) and Unix (LF) line endings both work.
- A line is split into words at spaces and tabs. Text in double quotes counts as one word and must be followed by a space or the end of the line.
- Commands must be lowercase and spelled exactly. `Show` is an error.
- There are no notes (comments). A line starting with `#` is an error.

## Statements

There are five commands.

| Command | Form | What it does |
| --- | --- | --- |
| set | `set price to 20` | Stores a value under a name, replacing any old value |
| show | `show price` | Prints the value on its own line |
| ask | `ask for text as name` or `ask for a number as age` | Asks the person and stores the answer |
| if | `if age is 18` ... `otherwise` ... `end if` | Runs one of two blocks |
| repeat | `repeat 3 times` ... `end repeat` | Runs a block a number of times |

## Grammar

EBNF is a compact way to write grammar rules. `{ x }` means "zero or more x", `[ x ]` means "x is optional", and `|` means "or".

```ebnf
program    = { line } ;
line       = blank | statement ;
statement  = set | show | ask | if | repeat ;
set        = "set" name "to" expression ;
show       = "show" expression ;
ask        = "ask" "for" "text" "as" name
           | "ask" "for" "a" "number" "as" name ;
if         = "if" value "is" value NEWLINE block
             [ "otherwise" NEWLINE block ] "end" "if" ;
repeat     = "repeat" value "times" NEWLINE block "end" "repeat" ;
block      = { line } ;
expression = value [ "+" value ] ;
value      = number | text | name ;
number     = digit { digit } ;
text       = '"' { character except '"' and control characters } '"' ;
name       = letter { letter } ;
letter     = "A" .. "Z" | "a" .. "z" ;
digit      = "0" .. "9" ;
```

## Values

There are two kinds of value.

- **Whole numbers** from 0 to 9223372036854775807. There are no negative numbers or decimals. `007` is read as 7.
- **Text**: any characters between straight double quotes, on one line, with no double quote or control character (such as a tab) inside. `""` is empty text.

Text and numbers never mix. `+` works only on two numbers. `if` compares only two values of the same kind.

## Names

A name is one or more English letters, A to Z, with no spaces, digits or `_`. Names are case-sensitive: `Price` and `price` are different names. Only `set`, `to` and `is` are refused as names. Other command words such as `show` are currently accepted (an accidental gap, see [the consistency review](design/language-consistency.md)).

Each name holds one kind for the whole program: once a number, always a number.

## Expressions

An expression is one value, or two numbers joined by `+` with a space on each side: `price + 5`. `2+3` and `1 + 2 + 3` are errors. If the sum is larger than the biggest number, the run stops.

## Input

`ask` prints the name followed by a colon, like `age: `, and waits for a line.

- **Text:** the whole line is kept, including spaces at either end. A line with control characters is refused and asked again.
- **A number:** spaces at either end are ignored. Anything that isn't a whole number in range gets "Enter a whole number from 0 to 9223372036854775807. Try 5." and is asked again.
- If input ends (the person closes it), the run stops.

There is no separate prompt text, so programs `show` a question first.

## Output

`show` prints the value and a new line. Text is printed without its quotes.

## Conditions

`if a is b` checks whether two values are exactly equal. Text comparison is exact, so `"A"` is not `"a"`. The first block runs when they're equal, the `otherwise` block (if any) runs when they're not.

## Repetition

`repeat n times` reads the count once, when the loop starts. Changing the name inside the loop doesn't change how many times it runs. A count of 0 skips the block.

## Blocks

`if` closes with `end if` and `repeat` with `end repeat`, each on its own line. `otherwise` belongs to the nearest open `if`. Blocks can nest up to 32 levels.

## When a name can be used

The checker makes sure every name has a value before it's used, on every possible path:

- After `set` or `ask`, the name can be used on later lines.
- A name first set inside an `if` can be used after `end if` only if both paths set it, to the same kind.
- A name first set inside `repeat` can't be used after `end repeat`, because the loop might run zero times.

## Errors

ViLok works in two stages.

1. **Check.** The whole program is checked before anything runs. The first problem stops it with `Line 4: <what to fix> No steps ran.` `vilok check` does only this stage.
2. **Run.** If a step fails while running, ViLok stops with `Line 6: <what went wrong> Steps completed: 12.`

Messages go to the error output and the program exits with code 1. Common slips get a specific hint, such as "Use 'otherwise' in place of 'else'."

## Limits

These are temporary implementation limits, not language rules (see docs/state.md):

| Limit | Value |
| --- | --- |
| Largest number | 9223372036854775807 |
| Nested blocks | 32 |
| Steps per run | 1,000,000. Each statement counts one, and each extra loop round counts one |
| Text | one line, no `"` inside |

## Terminal commands

`vilok demo` runs the built-in quiz. `vilok check file.vilok` checks without running. `vilok run file.vilok` checks, then runs. A program can't read files, reach the internet, read secrets or run other programs. Only the file named on the command line is read.

## Intended or accidental

| Behavior | Status |
| --- | --- |
| Check everything before running | Intended (decided) |
| Text and numbers never mix | Intended (decided) |
| Ask again on a bad number | Intended (decided) |
| Prompt shows the name | Intended for now (the guide says to choose clear names) |
| Command words like `show` allowed as names | Accidental |
| `Price` and `price` are different names | Accidental, likely to confuse |
| A name can be a number on one path and text on the other, then unusable after `end if` | Accidental, rare |
| No negative numbers, decimals or `-` | Not built yet |
