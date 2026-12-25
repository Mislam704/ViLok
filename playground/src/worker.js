// Isolated Web Worker running the real ViLok Rust interpreter compiled to WebAssembly.
// No eval, no network calls other than loading the local vilok.wasm module.

const encoder = new TextEncoder();
const decoder = new TextDecoder();

let wasmPromise = null;

async function loadWasm() {
  if (!wasmPromise) {
    wasmPromise = (async () => {
      const response = await fetch(new URL("../vilok.wasm", import.meta.url));
      if (!response.ok) {
        throw new Error(`Could not load vilok.wasm (HTTP ${response.status}).`);
      }
      const bytes = await response.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      return instance.exports;
    })();
  }
  return wasmPromise;
}

function writeUtf8(exports, text) {
  const encoded = encoder.encode(text);
  const ptr = exports.vilok_alloc(encoded.length);
  if (encoded.length > 0) {
    new Uint8Array(exports.memory.buffer, ptr, encoded.length).set(encoded);
  }
  return { ptr, len: encoded.length };
}

function readUtf8(exports, ptr, len) {
  if (len === 0) return "";
  const view = new Uint8Array(exports.memory.buffer, ptr, len);
  return decoder.decode(view);
}

self.addEventListener("message", async (event) => {
  const { id, action, source = "", input = "" } = event.data || {};
  try {
    const exports = await loadWasm();

    if (action === "init") {
      self.postMessage({ id, ok: true, action: "init" });
      return;
    }

    const srcBuf = writeUtf8(exports, source);
    let code = 1;
    try {
      if (action === "check") {
        code = exports.vilok_check(srcBuf.ptr, srcBuf.len);
      } else if (action === "run") {
        const inBuf = writeUtf8(exports, input);
        try {
          code = exports.vilok_run(srcBuf.ptr, srcBuf.len, inBuf.ptr, inBuf.len);
        } finally {
          exports.vilok_dealloc(inBuf.ptr, inBuf.len);
        }
      } else {
        throw new Error(`Unknown worker action: ${String(action)}`);
      }
    } finally {
      exports.vilok_dealloc(srcBuf.ptr, srcBuf.len);
    }

    const output = readUtf8(exports, exports.vilok_output_ptr(), exports.vilok_output_len());
    const message = readUtf8(exports, exports.vilok_message_ptr(), exports.vilok_message_len());

    self.postMessage({
      id,
      action,
      ok: code === 0,
      output,
      message
    });
  } catch (err) {
    self.postMessage({
      id,
      action,
      ok: false,
      output: "",
      message: err instanceof Error ? err.message : String(err)
    });
  }
});
