// Declarative tokenizer matching editors/vscode/syntaxes/vilok.tmLanguage.json.
// Never uses eval or executes code; outputs structured tokens for safe DOM rendering.

const BLOCK_WORDS = new Set(["if", "otherwise", "repeat", "times"]);
const CMD_WORDS = new Set(["set", "show", "ask"]);
const OP_WORDS = new Set(["to", "is"]);
const KW_WORDS = new Set(["for", "text", "a", "number", "as"]);

export function tokenizeLine(line) {
  const tokens = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /\s/.test(line[j])) j++;
      tokens.push({ type: "plain", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Double-quoted strings (closes at matching quote or end of line)
    if (ch === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') j++;
      if (j < line.length) j++;
      tokens.push({ type: "string", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Arithmetic '+' when surrounded by spaces
    if (ch === "+") {
      const prevSpace = i === 0 || /\s/.test(line[i - 1]);
      const nextSpace = i + 1 === line.length || /\s/.test(line[i + 1]);
      tokens.push({
        type: prevSpace && nextSpace ? "op" : "plain",
        text: "+"
      });
      i++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9]/.test(line[j])) j++;
      tokens.push({ type: "num", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Words (ASCII letters)
    if (/[A-Za-z]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z]/.test(line[j])) j++;
      const word = line.slice(i, j);

      // Highlight two-word closing keywords: "end if" and "end repeat"
      if (word === "end") {
        const rest = line.slice(j).match(/^(\s+)(if|repeat)\b/);
        if (rest) {
          tokens.push({ type: "block", text: word + rest[1] + rest[2] });
          i = j + rest[0].length;
          continue;
        }
      }

      let type = "var";
      if (BLOCK_WORDS.has(word)) type = "block";
      else if (CMD_WORDS.has(word)) type = "cmd";
      else if (OP_WORDS.has(word)) type = "op";
      else if (KW_WORDS.has(word)) type = "kw";

      tokens.push({ type, text: word });
      i = j;
      continue;
    }

    // Any other punctuation / Unicode outside quotes
    tokens.push({ type: "plain", text: ch });
    i++;
  }

  return tokens;
}
