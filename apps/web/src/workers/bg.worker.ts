/// <reference lib="webworker" />
import type * as Ort from "onnxruntime-web";
import type { BgModel } from "@flick/tools/src/bgremove/bg-lib";

/** Runs a background-removal model off the main thread. Pictures never leave this worker's page; only model files are fetched, once, and kept on the device. */
const post = (m: unknown, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
let ort: typeof Ort, session: Ort.InferenceSession | null = null, half = false;

/* ---- the models already downloaded: IndexedDB, because the desktop app's address has no Cache API ---- */
const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open("flick-models", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error("blocked")); });
const store = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await db(); try { return await new Promise<T>((ok, no) => { const t = d.transaction("files", mode), r = fn(t.objectStore("files")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function download(m: BgModel, origin: string): Promise<Uint8Array<ArrayBuffer>> {
  const out = new Uint8Array(m.bytes); let at = 0;
  for (const u of m.urls) {
    const url = u.startsWith("/") ? origin + u : u, from = at;
    for (let tries = 0; ;) {
      const seen = at, ac = new AbortController(); let idle = setTimeout(() => ac.abort(), 30_000);
      try {
        const r = await fetch(url, { signal: ac.signal, headers: at > from ? { Range: `bytes=${at - from}-` } : {} }); if (!r.ok || !r.body) throw new Error(`The model file is missing (${r.status}).`);
        if (at > from && r.status !== 206) at = from;   // the server sent the whole file again
        const rd = r.body.getReader();
        for (;;) { const { done, value } = await rd.read(); clearTimeout(idle); if (done) break; idle = setTimeout(() => ac.abort(), 30_000); if (at + value.length > m.bytes) throw new Error("The model file is the wrong size."); out.set(value, at); at += value.length; post({ type: "download", fraction: at / m.bytes }); }
        break;
      } catch (e) { clearTimeout(idle); if (at > seen) tries = 0; if (++tries > 2) throw e instanceof TypeError || ac.signal.aborted ? new Error("The model could not be downloaded. Check your connection.") : e; await new Promise((r) => setTimeout(r, 800 * tries)); }
    }
  }
  if (at !== m.bytes) throw new Error("The model download was cut short.");
  if (crypto.subtle && hex(await crypto.subtle.digest("SHA-256", out)) !== m.sha256) throw new Error("The model file arrived damaged.");
  return out;
}
async function getModel(m: BgModel, origin: string): Promise<Uint8Array> {
  if (m.urls[0]!.startsWith("/")) return download(m, origin);   // the browser's own cache keeps files from this site
  try { const b = await store<Blob | undefined>("readonly", (s) => s.get(m.sha256)); if (b?.size === m.bytes) return new Uint8Array(await b.arrayBuffer()); } catch { /* no storage: download */ }
  const bytes = await download(m, origin);
  try { await store("readwrite", (s) => s.put(new Blob([bytes]), m.sha256)); } catch { /* full or blocked: it is downloaded again next time */ }
  return bytes;
}

/* ---- half-precision numbers, for models that take them ---- */
const f = new Float32Array(1), u = new Uint32Array(f.buffer);
const toHalf = (a: Float32Array) => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) { f[0] = a[i]!; const x = u[0]!, s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; o[i] = e <= 0 ? (e < -10 ? s : s | ((m | 0x800000) >> (14 - e))) : e >= 31 ? s | 0x7c00 : s | (e << 10) | (m >> 13); } return o; };
const fromHalf = (a: ArrayLike<number>) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const h = a[i]!, s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; o[i] = s * (e === 0 ? m * 2 ** -24 : e === 31 ? (m ? NaN : Infinity) : (1 + m / 1024) * 2 ** (e - 15)); } return o; };

self.onmessage = async (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.type === "load") {
      const model = m.model as BgModel, gpu = m.provider === "webgpu"; let bytes: Uint8Array | null = await getModel(model, m.origin);
      post({ type: "status", text: "Starting the model" });
      ort = (gpu ? await import("onnxruntime-web/jspi") : await import("onnxruntime-web/wasm")) as unknown as typeof Ort;
      ort.env.wasm.wasmPaths = `${m.origin}/bg/ort/`; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(8, Math.max(1, navigator.hardwareConcurrency >> 1)) : 1; ort.env.logLevel = "error";
      session = await ort.InferenceSession.create(bytes, { executionProviders: [m.provider], graphOptimizationLevel: "all", logSeverityLevel: 3 }); bytes = null;
      const meta = session.inputMetadata?.[0]; half = !!meta?.isTensor && meta.type === "float16";
      post({ type: "ready" });
    } else if (m.type === "run") {
      if (!session) throw new Error("The model is not loaded.");
      const dims = [1, 3, m.size, m.size], input = half ? new ort.Tensor("float16", toHalf(m.tensor), dims) : new ort.Tensor("float32", m.tensor as Float32Array, dims);
      const res = await session.run({ [session.inputNames[0]!]: input }), t = res[session.outputNames[0]!]!, raw = await t.getData();
      const data = t.type === "float16" && raw instanceof Uint16Array ? fromHalf(raw) : Float32Array.from(raw as Float32Array); t.dispose(); input.dispose();
      post({ type: "mask", id: m.id, data }, [data.buffer]);
    }
  } catch (err) { post({ type: "error", id: m.id, message: typeof err === "number" ? "There is not enough memory for this model." : (err as Error).message || "The model failed." }); }
};
