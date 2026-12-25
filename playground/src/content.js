// All examples and lessons use strictly verified ViLok 0.2.0 syntax.

export const EXAMPLES = [
  {
    id: "quiz",
    category: "Interactive programs",
    title: "Simple quiz",
    difficulty: "Beginner",
    description: "Asks an addition question and checks the answer (from examples/quiz.vilok).",
    expected: "With input 15, prints 'Correct!'. With any other whole number, prints 'The answer is 15.'.",
    defaultInput: "15",
    code: `show "What is 8 + 7?"
ask for a number as answer
if answer is 15
    show "Correct!"
otherwise
    show "The answer is 15."
end if`
  },
  {
    id: "hello",
    category: "Getting started",
    title: "Hello World",
    difficulty: "Beginner",
    description: "Displays a single friendly greeting on screen.",
    expected: "Prints 'Hello, world!'.",
    defaultInput: "",
    code: `show "Hello, world!"`
  },
  {
    id: "greeting",
    category: "Getting started",
    title: "Personalized greeting",
    difficulty: "Beginner",
    description: "Asks for your name and welcomes you back.",
    expected: "With input Sam, prints 'Welcome!' followed by 'Sam'.",
    defaultInput: "Sam",
    code: `show "What is your name?"
ask for text as name
show "Welcome!"
show name`
  },
  {
    id: "price",
    category: "Text and numbers",
    title: "Adding two prices",
    difficulty: "Beginner",
    description: "Stores a price and adds 5 to it (from examples/price.vilok).",
    expected: "Prints 25.",
    defaultInput: "",
    code: `set price to 20
set price to price + 5
show price`
  },
  {
    id: "shopping",
    category: "Practical examples",
    title: "Shopping total",
    difficulty: "Beginner+",
    description: "Greets the shopper, asks how many items, adds their prices (from examples/shopping.vilok).",
    expected: "With inputs Sam, 2, 10, 15, prints 'Total in dollars' and '25'.",
    defaultInput: "Sam\n2\n10\n15",
    code: `show "What is your name?"
ask for text as name
show "Welcome!"
show name
show "How many items are you buying?"
ask for a number as items
set total to 0
repeat items times
    show "Enter the price in whole dollars."
    ask for a number as price
    set total to total + price
end repeat
if items is 0
    show "Your basket is empty."
otherwise
    show "Total in dollars"
    show total
end if`
  },
  {
    id: "savings",
    category: "Practical examples",
    title: "Savings tracker",
    difficulty: "Beginner+",
    description: "Adds three weekly deposits to a starting balance.",
    expected: "With inputs 20, 35, 15, prints 70.",
    defaultInput: "20\n35\n15",
    code: `set saved to 0
repeat 3 times
    show "How much did you save this week?"
    ask for a number as deposit
    set saved to saved + deposit
end repeat
show "Total saved"
show saved`
  },
  {
    id: "counter",
    category: "Repetition",
    title: "Counter",
    difficulty: "Beginner",
    description: "Counts up from 1 to 5 inside a repeat block.",
    expected: "Prints 1, 2, 3, 4, and 5 on separate lines.",
    defaultInput: "",
    code: `set count to 0
repeat 5 times
    set count to count + 1
    show count
end repeat`
  },
  {
    id: "reading",
    category: "Decisions",
    title: "Reading tracker",
    difficulty: "Beginner+",
    description: "Checks whether your pages read today hit a goal of 20.",
    expected: "With input 20, prints 'Goal reached!'.",
    defaultInput: "20",
    code: `show "How many pages did you read today?"
ask for a number as pages
if pages is 20
    show "Goal reached!"
otherwise
    show "Keep reading when you can."
end if`
  },
  {
    id: "packing",
    category: "Challenges",
    title: "Packing checklist",
    difficulty: "Challenge",
    description: "Asks if you packed a charger and reminds you if you answer no.",
    expected: "With input yes, prints 'Ready to go!'. With no, prints 'Remember your charger.'.",
    defaultInput: "yes",
    code: `show "Did you pack your charger? (yes or no)"
ask for text as packed
if packed is "yes"
    show "Ready to go!"
otherwise
    show "Remember your charger."
end if`
  },
  {
    id: "unicode",
    category: "Text and numbers",
    title: "World greetings (Unicode)",
    difficulty: "Beginner",
    description: "Shows UTF-8 text in Bengali, Arabic, Japanese, accented European letters, and emoji.",
    expected: "Prints all five multilingual greeting lines cleanly.",
    defaultInput: "",
    code: `show "হ্যালো! (Bengali)"
show "مرحبا! (Arabic)"
show "こんにちは! (Japanese)"
show "Café, naïve, résumé (European)"
show "Ready to learn ViLok! 🚀"`
  }
];

export const LESSONS = [
  {
    id: 1,
    title: "Your first ViLok program",
    explanation: "Every ViLok line starts with a plain English command. Click Run to see it work.",
    exercise: "Change the message inside the quotes to your own greeting, then run it.",
    expected: "Your custom message appears in the Output panel.",
    hint: "Keep straight double quotes around the text.",
    defaultInput: "",
    code: `show "Hello, ViLok!"`
  },
  {
    id: 2,
    title: "Displaying text",
    explanation: "Each `show` command prints one line. Blank lines help keep programs easy to read.",
    exercise: "Add a third `show` line with your favorite hobby.",
    expected: "Three lines appear in the Output panel.",
    hint: "Example: show \"Drawing\"",
    defaultInput: "",
    code: `show "Line one"
show "Line two"`
  },
  {
    id: 3,
    title: "Storing information",
    explanation: "`set` gives a name to a piece of text or a number so you can use it again later.",
    exercise: "Change the color to \"green\" and run again.",
    expected: "Prints green.",
    hint: "Only change the word inside the quotes.",
    defaultInput: "",
    code: `set color to "blue"
show color`
  },
  {
    id: 4,
    title: "Working with numbers",
    explanation: "You can add two whole numbers using `+` with spaces around it.",
    exercise: "Change `5` to `10` so the final number becomes `30`.",
    expected: "Prints 30.",
    hint: "Edit line 2: set price to price + 10",
    defaultInput: "",
    code: `set price to 20
set price to price + 5
show price`
  },
  {
    id: 5,
    title: "Asking questions",
    explanation: "`ask for text as name` saves the user's reply. In this playground, put replies in Input lines.",
    exercise: "Change the Input line from Sam to your own name and run.",
    expected: "Prints 'Hello!' followed by your name.",
    hint: "Look under the Output panel for Input lines.",
    defaultInput: "Sam",
    code: `show "What is your name?"
ask for text as name
show "Hello!"
show name`
  },
  {
    id: 6,
    title: "Making decisions",
    explanation: "`if` checks whether two values match using `is`. Always close it with `end if`.",
    exercise: "Change the Input line to 10 and run to see the `otherwise` path.",
    expected: "Prints 'The answer is 15.' for 10, and 'Correct!' for 15.",
    hint: "Try typing 10 in Input lines.",
    defaultInput: "15",
    code: `show "What is 8 + 7?"
ask for a number as answer
if answer is 15
    show "Correct!"
otherwise
    show "The answer is 15."
end if`
  },
  {
    id: 7,
    title: "Repeating instructions",
    explanation: "`repeat N times` runs the lines inside until `end repeat`.",
    exercise: "Change `3` to `5` so the counter finishes at 5.",
    expected: "Prints 1 through 5.",
    hint: "Edit line 2: repeat 5 times",
    defaultInput: "",
    code: `set count to 0
repeat 3 times
    set count to count + 1
    show count
end repeat`
  },
  {
    id: 8,
    title: "Building a small interactive program",
    explanation: "Combine `ask`, `repeat`, `set`, and `if` to total items in a basket.",
    exercise: "Change Input lines to buy 3 items priced 5, 10, and 15.",
    expected: "Prints 'Total in dollars' followed by 30.",
    hint: "Input lines:\nSam\n3\n5\n10\n15",
    defaultInput: "Sam\n2\n10\n15",
    code: `show "What is your name?"
ask for text as name
show "How many items?"
ask for a number as items
set total to 0
repeat items times
    show "Price in dollars?"
    ask for a number as price
    set total to total + price
end repeat
if items is 0
    show "Empty basket."
otherwise
    show "Total in dollars"
    show total
end if`
  },
  {
    id: 9,
    title: "Understanding errors",
    explanation: "ViLok checks every line before running. Click Check on this program to inspect the error.",
    exercise: "Fix the missing `end if` so Check passes and Run prints 'Ready!'.",
    expected: "Check passed. No steps ran.",
    hint: "Add a line saying: end if",
    defaultInput: "",
    code: `set ready to 1
if ready is 1
    show "Ready!"`
  },
  {
    id: 10,
    title: "Writing your own program",
    explanation: "You know all commands in ViLok 0.2.0! Modify this starter into your own mini app.",
    exercise: "Change the question, expected answer, and messages, then download it as a .vilok file.",
    expected: "Your custom program passes Check and runs cleanly.",
    hint: "Use the Download button above the editor when finished.",
    defaultInput: "12",
    code: `show "What is 6 + 6?"
ask for a number as answer
if answer is 12
    show "Nice work!"
otherwise
    show "Try again: 6 + 6 is 12."
end if`
  }
];

export const AI_PROMPT_TEMPLATE = `Write a ViLok 0.2.0 program using ONLY these approved commands:
- show "text" or show name or show a + b
- set name to value (text in straight double quotes, whole number 0..9223372036854775807, or a + b)
- ask for text as name
- ask for a number as age
- if a is b ... otherwise ... end if
- repeat N times ... end repeat

Rules:
- Lowercase commands only, one command per line.
- Straight double quotes only (no curly quotes).
- Variable names use English letters A-Z only (avoid 'set', 'to', 'is').
- Spaces around '+' when adding two numbers. No decimals, lists, comments, or file access.
- Every 'if' ends with 'end if' and every 'repeat' ends with 'end repeat'.

Task: [Describe your program here]`;
