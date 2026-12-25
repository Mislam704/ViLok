# ViLok in one page

Save your program as plain UTF-8 text with a name like `hello.vilok`. Write one command per line. Use lowercase commands and straight double quotes. Blank lines are fine.

```text
show "What is your name?"
ask for text as name
show "Hello!"
show name
```

Quotes tell ViLok to show the exact words inside them. Without quotes, `name` means the answer you stored. The prompt uses the name you choose, so choose something clear.

## Keep a running total

```text
set total to 0
repeat 3 times
    ask for a number as price
    set total to total + price
end repeat
show total
```

`set` stores a value or replaces it. The right side uses the previous value. You can also store text with `set color to "blue"`. Keep each name either text or a number. A number prompt asks again until it gets a whole number.

Use a number or a stored count after `repeat`. ViLok reads the count once. A zero count skips the block, so set any running total before the repeat starts.

## Make a choice

```text
if total is 0
    show "Nothing to pay."
otherwise
    show "Please pay at the counter."
end if
```

`is` compares two numbers or two pieces of text. Capitalization matters. Leave out `otherwise` and its lines if you only need the first choice. Indent to help readers. Always write the closing words.

## Change the quiz

Open `examples/quiz.vilok`. Change the question to `What is 6 + 6?`, the expected answer to `12`, and the hint to `The answer is 12.` Save the file. From the repository folder, run `cargo run -- run examples/quiz.vilok`.

Type `12` to see `Correct!`. Run it again and type `10` to see the hint.

## Check your work

Run `vilok check hello.vilok`, then `vilok run hello.vilok`. From source, use `cargo run --` in place of `vilok`.

This preview supports only the commands above. Names use English letters, except the reserved words `set`, `to` and `is`. Use numbers from 0 to 9223372036854775807. You can add two numbers in a `set` or `show` line with spaces around `+`. Text fits on one line without double quotes inside it. A program can nest 32 blocks and run up to one million steps.
