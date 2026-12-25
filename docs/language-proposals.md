# Language proposals

Written 2026-12-26 by Claude as a design reviewer. **Nothing here is decided.** Each section waits for Sajid's approval, and docs/decisions.md stays the only record of what is settled. The maths section is input for issue #6.

The rules these proposals keep:

- Every line starts with a verb, `set` stores a value and `is` only checks.
- Blocks end with closing words, like `end if`.
- Each thing has one way to say it. Where two forms appear below, they do different jobs.
- Code that AI writes should read out loud as plain English.

## 1. Arithmetic

### Subtraction, multiplication and division

Recommended: `-`, `*` and `/`, with spaces around them, next to the `+` that ViLok already has.

```text
set change to paid - price
set total to price * 3
set share to bill / 4
```

Why beginners get it: these are the keys on a phone calculator and the signs used in spreadsheets. Words like "times" would clash with `repeat 3 times`, and `x` looks like a name.

Confusion: `*` is new to some people. The checker should answer `x` or `×` with "Use * to multiply." Mixing signs is the bigger risk, because few people remember that `2 + 3 * 4` is 14. So a line may use only one kind of sign unless brackets show the order:

```text
set total to price + (price * tax)
```

`set total to price + price * tax` would fail with "Add brackets to show which part comes first."

### Negative numbers

Recommended: a minus sign stuck to the number, like `-5`. A minus with spaces on both sides subtracts.

```text
set temperature to -3
set lives to lives - 1
```

`ask for a number` would accept negative answers too.

Why: this matches how people write a temperature or a bank balance.

Confusion: `5 - -2` is legal but hard to read. The guide should show it once and say it means 5 + 2.

### Decimals

Recommended: one kind of number that can have a decimal point, like `3.50`, stored exactly the way it was typed. Behind the scenes it should be an exact decimal type, not floating point, so `0.1 + 0.2` shows `0.3` and money adds up.

```text
set price to 2.50
set total to price * 3
show total
```

This shows `7.50`.

Why: beginners shouldn't need to learn that whole numbers and decimals are two kinds of number. One kind keeps the "text or number" rule simple.

Confusion and safety:

- Division can go on forever (`10 / 3`). I suggest keeping 10 places and saying so in the guide.
- Dividing by zero stops the program with "You can't divide by zero. Line 6 divided by count, which was 0." This follows the decided "stop and explain" rule.
- Very long numbers need a size limit so one line can't eat memory, the same way the step limit works now.

### Rounding

Recommended: `round price to 2 places`. It changes the stored value, like `set` does.

```text
set each to 10 / 3
round each to 2 places
show each
```

This shows `3.33`.

Why: "round to 2 places" is how people talk about money.

Confusion: people may expect `show` to round for them. It shouldn't, so what you see is always what's stored.

## 2. Comparisons

### Greater than, less than and equality

Recommended: words after `is`, one phrase per meaning.

| Meaning | ViLok |
| --- | --- |
| equal | `if age is 18` (already decided) |
| not equal | `if age is not 18` |
| greater than | `if age is more than 17` |
| less than | `if age is less than 13` |
| greater than or equal | `if age is at least 18` |
| less than or equal | `if age is at most 12` |

```text
if score is at least 50
    show "You passed."
otherwise
    show "Try again."
end if
```

Why: "at least 18" is what a sign at a ride says. Nobody has to remember which way `>` points.

Confusion: `is more than` and `is less than` only work on numbers. Comparing text that way should be an error, because alphabetical order and capital letters surprise people. `>`, `>=` and `==` should get a hint pointing to the words.

### Logical conditions

Recommended: `and` and `or` between full comparisons. A line can use one of them but not both.

```text
if age is at least 13 and age is at most 19
    show "You're a teenager."
end if
```

Why: it reads like a sentence, and each side is a full comparison, so nothing is left implied.

Confusion: "if age is 13 or 14" sounds natural but would be wrong, so the checker should ask for the full comparison on both sides: "Write 'age is 13 or age is 14'." Mixing `and` with `or` is banned because English doesn't say which part comes first. A nested `if` does the job and shows the order. There is no separate `not` word apart from `is not`.

One knock-on effect: my beginner review suggested `show "Total:" and total`. Since `and` would mean logic here, that idea should use another word or stay out.

## 3. Lists

Recommended commands:

| Job | ViLok |
| --- | --- |
| make a list | `set basket to an empty list` |
| add an item | `add "milk" to basket` |
| remove an item | `remove "milk" from basket` |
| loop through it | `for each item in basket` ... `end for` |
| count items | `count of basket`, used as a value |

```text
set basket to an empty list
add "milk" to basket
add "bread" to basket
for each item in basket
    show item
end for
show count of basket
```

Why: it's how you'd talk about a shopping list. `for each ... end for` matches the sketch program in docs/decisions.md. Every list starts empty and grows with `add`, so there's one way to build one and no commas or brackets to learn.

Confusion and safety:

- `add 5 to total` will look like maths to some people. `add` should only work on lists, with the hint "To add numbers, write 'set total to total + 5'."
- `remove` takes away the first matching item. If the item isn't there, ViLok stops and explains, like any other failed step.
- A list holds only text or only numbers, the same rule as names.
- Changing a list inside its own `for each` loop should be an error, because the result is hard to predict.
- Keep `remove` for lists and use a different word such as `delete` for files later, so a list command never reads like a risky file step.
- Lists need a size limit so a loop can't fill memory.
- I'd leave out positions like "item 2 of basket" for now. If they're added later, counting should start at 1.

## 4. Reusable instructions

Recommended: a `task` block. It takes inputs with `using`, joined by `and`, and returns a result with `give back`.

```text
task addtax using price and rate
    set tax to price * rate
    give back price + tax
end task

set total to addtax using 20 and 0.15
show total
```

A task with no result runs with `do`:

```text
task greet using name
    show "Hello"
    show name
end task

do greet using "Sam"
```

Why: "task" is an everyday word, and "using" says what the task needs. `do greet` and `set total to addtax` read as plain instructions. `give back` is clearer than "return", which sounds like going somewhere.

Rules that keep it readable:

- Tasks are written at the top level, never inside an `if` or a loop.
- Inside a task you can only use its inputs and its own names. It can't change names outside it. Everything a task changes shows up where it's used.
- `give back` must be the last line of a task, so there's no hidden early exit.
- A task with `give back` is used in `set`. A task without one is used with `do`. The checker catches a mix-up.
- Using a task inside `if` isn't allowed. Store the result with `set` first.

Confusion and safety:

- Names are one word, so `addtax` looks cramped. That's a reason to decide on name rules (for example allowing `add_tax`) before tasks.
- Inputs go in by position, so `addtax using 0.15 and 20` is a silent mistake. The guide should keep tasks to one or two inputs.
- A task that calls itself could run forever. The existing step limit covers this, with a message that names the task.
- When file and web permissions arrive, a task must not get access the program didn't list at the top. Permissions belong to the whole program, so a reader can see all of them in one place.
- The guide has to stay one page. Tasks would probably be the last thing on it.

## Suggested order

1. Comparisons: small, and the most asked for.
2. Subtraction, negative numbers and `*` and `/`, then decimals and rounding once issue #6 is settled.
3. Lists.
4. Tasks, after the name rules.
