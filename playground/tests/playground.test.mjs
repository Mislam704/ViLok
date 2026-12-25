import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { EXAMPLES, LESSONS } from "../src/content.js";
import { tokenizeLine } from "../src/highlighter.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const wasmPath = path.resolve(here, "..", "dist", "vilok.wasm");
const wasmBytes = fs.readFileSync(wasmPath);
const { instance } = await WebAssembly.instantiate(wasmBytes, {});
const exports = instance.exports;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function runWasm(action, source, input = "") {
  const srcBytes = encoder.encode(source);
  const srcPtr = exports.vilok_alloc(srcBytes.length);
  if (srcBytes.length > 0) new Uint8Array(exports.memory.buffer, srcPtr, srcBytes.length).set(srcBytes);

  let code;
  try {
    if (action === "check") {
      code = exports.vilok_check(srcPtr, srcBytes.length);
    } else {
      const inBytes = encoder.encode(input);
      const inPtr = exports.vilok_alloc(inBytes.length);
      if (inBytes.length > 0) new Uint8Array(exports.memory.buffer, inPtr, inBytes.length).set(inBytes);
      try {
        code = exports.vilok_run(srcPtr, srcBytes.length, inPtr, inBytes.length);
      } finally {
        exports.vilok_dealloc(inPtr, inBytes.length);
      }
    }
  } finally {
    exports.vilok_dealloc(srcPtr, srcBytes.length);
  }

  const outLen = exports.vilok_output_len();
  const msgLen = exports.vilok_message_len();
  const output = outLen ? decoder.decode(new Uint8Array(exports.memory.buffer, exports.vilok_output_ptr(), outLen)) : "";
  const message = msgLen ? decoder.decode(new Uint8Array(exports.memory.buffer, exports.vilok_message_ptr(), msgLen)) : "";
  return { ok: code === 0, output, message };
}

// 1. All gallery examples pass check and run with defaultInput
for (const ex of EXAMPLES) {
  const check = runWasm("check", ex.code);
  assert.equal(check.ok, true, `Example '${ex.id}' failed check: ${check.message}`);
  const run = runWasm("run", ex.code, ex.defaultInput);
  assert.equal(run.ok, true, `Example '${ex.id}' failed run: ${run.message}`);
}
console.log(`All ${EXAMPLES.length} gallery examples passed check & run in WASM.`);

// 2. Lessons 1-8 and 10 pass; Lesson 9 is intentionally broken (missing end if)
for (const lesson of LESSONS) {
  const check = runWasm("check", lesson.code);
  if (lesson.id === 9) {
    assert.equal(check.ok, false, "Lesson 9 should start with an intentional error");
    assert.match(check.message, /end if/);
  } else {
    assert.equal(check.ok, true, `Lesson ${lesson.id} failed check: ${check.message}`);
    const run = runWasm("run", lesson.code, lesson.defaultInput);
    assert.equal(run.ok, true, `Lesson ${lesson.id} failed run: ${run.message}`);
  }
}
console.log(`All ${LESSONS.length} lessons verified in WASM.`);

// 3. Invalid numeric input retries inside WASM
const retry = runWasm("run", EXAMPLES.find((e) => e.id === "quiz").code, "abc\n15\n");
assert.equal(retry.ok, true);
assert.match(retry.output, /Enter a whole number/);
assert.match(retry.output, /Correct!/);
console.log("Invalid numeric input retry verified.");

// 4. Unicode output & HTML-like text stays literal plain text
const uni = runWasm("run", 'show "Hello — বাংলা <script>alert(1)</script>"');
assert.equal(uni.ok, true);
assert.equal(uni.output.trim(), "Hello — বাংলা <script>alert(1)</script>");
console.log("Unicode & literal HTML output verified.");

// 5. Smart quotes error
const sq = runWasm("check", 'show “hi”');
assert.equal(sq.ok, false);
assert.match(sq.message, /straight double quotes/);
console.log("Smart quote diagnostic verified.");

// 6. Highlighter keeps keywords inside strings as strings
const toks = tokenizeLine('show "if repeat end if otherwise"');
assert.equal(toks[0].type, "cmd");
assert.equal(toks[2].type, "string");
assert.equal(toks[2].text, '"if repeat end if otherwise"');
console.log("Highlighter string isolation verified.");

// 7. Empty program check & run
const emptyCheck = runWasm("check", "");
assert.equal(emptyCheck.ok, true);
const emptyRun = runWasm("run", "");
assert.equal(emptyRun.ok, true);
assert.equal(emptyRun.output, "");
console.log("Empty program verified.");

// 8. Undefined variable diagnostic
const undef = runWasm("check", "show missingvar");
assert.equal(undef.ok, false);
assert.match(undef.message, /missingvar/);
console.log("Undefined variable diagnostic verified.");

// 9. Nested conditions and repeat 0 times
const nested = runWasm("run", `set a to 1
set b to 2
if a is 1
    if b is 2
        show "nested ok"
    end if
end if
repeat 0 times
    show "never"
end repeat`);
assert.equal(nested.ok, true);
assert.equal(nested.output.trim(), "nested ok");
console.log("Nested conditions & zero-repeat loop verified.");

// 10. Unexpected end of input
const eof = runWasm("run", "ask for text as name", "");
assert.equal(eof.ok, false);
assert.match(eof.message, /Input ended/);
console.log("Unexpected EOF diagnostic verified.");

// 11. Runtime arithmetic overflow does not corrupt subsequent runs
const overflow = runWasm("run", "set big to 9223372036854775807\nset boom to big + 1");
assert.equal(overflow.ok, false);
assert.match(overflow.message, /too large/);
const afterOverflow = runWasm("run", 'show "recovered"');
assert.equal(afterOverflow.ok, true);
assert.equal(afterOverflow.output.trim(), "recovered");
console.log("Arithmetic overflow & post-error recovery verified.");

// 12. Output cap safeguard (256 KB)
const bigOut = runWasm("run", `repeat 30000 times
    show "0123456789"
end repeat`);
assert.equal(bigOut.ok, false);
assert.match(bigOut.message, /256 KB/);
const afterBig = runWasm("run", 'show "clean"');
assert.equal(afterBig.ok, true);
assert.equal(afterBig.output.trim(), "clean");
console.log("256 KB output cap & recovery verified.");

// 13. CRLF line endings
const crlf = runWasm("run", 'set x to 10\r\nset x to x + 5\r\nshow x\r\n');
assert.equal(crlf.ok, true);
assert.equal(crlf.output.trim(), "15");
console.log("CRLF line endings verified.");

console.log("All playground tests passed.");
