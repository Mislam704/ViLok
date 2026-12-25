# Desktop apps

**Future proposal. None of this works today.** Version 1 scope (**decided**) is very simple windows with text, input boxes and buttons.

## The idea in one paragraph

A `window` block lists what's on screen, top to bottom, using words beginners already know: `show` puts text on the window and `ask` puts a box there. `button` adds a button. A `when` block says what happens when a button is pressed. Names hold the state, and the window always shows their current values. There are no callbacks or event loops to learn: "when this is pressed, do these steps."

## Vocabulary

| Line | Meaning |
| --- | --- |
| `window "Title"` ... `end window` | Open a window. The program waits here until it closes |
| `show value` | A line of text that always shows the current value |
| `ask for text as name` / `ask for a number as name` | A box. Typing in it changes the name |
| `button "Add"` | A button |
| `row` ... `end row` | Put the things inside side by side |
| `when "Add" is pressed` ... `end when` | Steps that run on a press. Written after `end window` |
| `close window` | Close it and end the program |

`with` joins values into text with one space, in `show` and `set` ([data model](data-model.md#text)). Lists use the [list proposal](../language-proposals.md#3-lists).

## 1. Greeting

```text
set greeting to ""
window "Greeter"
    show "What is your name?"
    ask for text as name
    button "Say hello"
    show greeting
end window

when "Say hello" is pressed
    set greeting to "Hello," with name
end when
```

## 2. Calculator

```text
set result to 0
window "Calculator"
    ask for a number as first
    ask for a number as second
    row
        button "Add"
        button "Subtract"
    end row
    show "Result:" with result
end window

when "Add" is pressed
    set result to first + second
end when

when "Subtract" is pressed
    set result to first - second
end when
```

## 3. Shopping list

```text
set basket to an empty list
window "Shopping list"
    ask for text as item
    button "Add"
    show basket
end window

when "Add" is pressed
    add item to basket
    set item to ""
end when
```

Setting `item` back to `""` empties the box.

## 4. Expense tracker

```text
set spent to an empty list
set total to 0
window "My expenses"
    ask for text as what
    ask for a number as amount
    button "Add expense"
    show spent
    show "Total:" with total
    button "Done"
end window

when "Add expense" is pressed
    add what with amount to spent
    set total to total + amount
    set what to ""
    set amount to 0
end when

when "Done" is pressed
    close window
end when
```

Saving the list to a file would need `allow creating files in "Documents"` ([permissions](permission-language.md)).

## How state works

- Names are set before `window`, so every `show` has a value. A text box starts as `""` and a number box as `0` unless the name was set earlier.
- Each `when` block runs to the end, then the window updates once. Only one runs at a time, and the step limit applies to each press.
- A number box with letters in it shows "Enter a number" under the box and the button does nothing until it's fixed. This matches the terminal rule of asking again.
- Each button label must be unique and each `when` must match a button, so a typo is a check-time error.
- No timers, no second window, no drag and drop in version 1.

## Keyboard and accessibility

- Tab moves through boxes and buttons in the order they're written. Enter presses the focused button. Escape does nothing, so nothing closes by accident.
- Each box is labelled for screen readers by the `show` line just above it, or by its name if there isn't one.
- Use the system's own buttons and boxes, font size and light or dark theme, so screen readers and zoom work without extra code.
- Colour is never the only signal. Error text is written out.

## Possible confusion

- `ask` waits in the terminal but is a box in a window. The checker could explain this the first time, but the same word for "the person answers here" seems worth it. The alternative is a new word such as `box for text as name`.
- Beginners may put steps after `end window` expecting them to run while the window is open. They run after it closes; the guide should show this.

## Keeping it small

One window, a vertical stack, `row`, text, boxes and buttons. Building it needs one GUI library, which is a dependency for Sajid to choose. A native toolkit with accessibility support fits better than a web view for screen readers.
