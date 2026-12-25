use std::collections::{HashMap, HashSet};

type Values<'a> = HashMap<&'a str, i64>;

enum Operand<'a> {
    Number(i64),
    Name(&'a str),
}

impl Operand<'_> {
    fn value(&self, values: &Values) -> i64 {
        match self {
            Self::Number(n) => *n,
            // Checking guarantees every name was set by an earlier line.
            Self::Name(name) => values[name],
        }
    }
}

struct Assignment<'a> {
    line: usize,
    name: &'a str,
    first: Operand<'a>,
    added: Option<Operand<'a>>,
}

pub struct Program<'a>(Vec<Assignment<'a>>);

fn valid_name(word: &str) -> bool {
    !word.is_empty()
        && word.bytes().all(|b| b.is_ascii_alphabetic())
        && !matches!(word, "set" | "to" | "is")
}

fn operand<'a>(word: &'a str, known: &HashSet<&str>) -> Result<Operand<'a>, String> {
    if word.bytes().all(|b| b.is_ascii_digit()) {
        return word
            .parse()
            .map(Operand::Number)
            .map_err(|_| format!("That number is too large. Use at most {}.", i64::MAX));
    }
    if !valid_name(word) {
        return Err("Use a whole number like 20 or a name like price.".into());
    }
    if !known.contains(word) {
        return Err(format!(
            "'{word}' has no value yet. Set it first, like 'set {word} to 20'."
        ));
    }
    Ok(Operand::Name(word))
}

fn assignment<'a>(
    line: usize,
    text: &'a str,
    known: &HashSet<&str>,
) -> Result<Assignment<'a>, String> {
    let words: Vec<_> = text.split_whitespace().collect();
    let ["set", name, "to", rest @ ..] = words.as_slice() else {
        return Err("Use 'set price to 20'. Only 'set' is supported so far.".into());
    };
    if !valid_name(name) {
        return Err("Choose a name like 'price' using letters a to z or A to Z. Avoid 'set', 'to' and 'is'.".into());
    }
    let (first, added) = match rest {
        [first] => (operand(first, known)?, None),
        [first, "+", second] => (operand(first, known)?, Some(operand(second, known)?)),
        _ => return Err("Try 'set price to 20' or 'set price to price + 5'.".into()),
    };
    Ok(Assignment {
        line,
        name,
        first,
        added,
    })
}

// The engine receives only text. It has no file, network or shell commands.
pub fn check(source: &str) -> Result<Program<'_>, String> {
    let mut known = HashSet::new();
    let mut steps = Vec::new();
    for (index, text) in source.trim_start_matches('\u{feff}').lines().enumerate() {
        if text.trim().is_empty() {
            continue;
        }
        let line = index + 1;
        let step = assignment(line, text, &known)
            .map_err(|why| format!("Line {line}: {why} No steps ran."))?;
        known.insert(step.name);
        steps.push(step);
    }
    Ok(Program(steps))
}

impl<'a> Program<'a> {
    pub fn run(&self) -> Result<Values<'a>, String> {
        let mut values = Values::new();
        for (done, step) in self.0.iter().enumerate() {
            let mut value = step.first.value(&values);
            if let Some(other) = &step.added {
                value = value.checked_add(other.value(&values)).ok_or_else(|| format!(
                    "Line {}: The sum is too large. Use smaller numbers. Steps completed: {done}. This line did not change '{}'.",
                    step.line, step.name
                ))?;
            }
            values.insert(step.name, value);
        }
        Ok(values)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn price_example() {
        let program = check(include_str!("../examples/price.vilok")).unwrap();
        assert_eq!(program.run().unwrap()["price"], 25);
    }

    #[test]
    fn uses_previous_values_and_handles_windows_text() {
        let source = "\u{feff}set a to 1 + 2\r\n\r\n set b to a\r\nset a to a + b";
        let values = check(source).unwrap().run().unwrap();
        assert_eq!((values["a"], values["b"]), (6, 3));
    }

    #[test]
    fn rejects_invalid_lines_before_running() {
        for bad in [
            "set a is 1",
            "set 1 to 2",
            "set b to b + 1",
            "set a to 1 +",
            "set a to 1 + 2 + 3",
            "set a to 9223372036854775808",
            "set a to \"hi\"",
            "allow reading files",
            "show a",
            "set a to 2 extra",
        ] {
            let source = format!("set a to 1\n\n{bad}");
            let error = check(&source).err().expect(bad);
            assert!(
                error.contains("Line 3") && error.contains("No steps ran"),
                "{bad}"
            );
        }
    }

    #[test]
    fn check_does_not_execute_addition() {
        let program = check("set a to 9223372036854775807\nset a to a + 1").unwrap();
        let error = program.run().unwrap_err();
        assert!(error.contains("Line 2") && error.contains("Steps completed: 1"));
    }
}
