"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FileInput, Options, ToolDefinition, ToolOutput } from "@flick/core";
import { useApp } from "../app";
import { readFiles, takePending } from "@/lib/files";
import { isCancel, runTool, type Run } from "@/lib/runner";
import { pushRecent } from "@/lib/store";
import { RAN_EVENT } from "@/lib/support";

const textual = (n: string, ty: string) => ty.startsWith("text/") || /json|csv|xml|yaml/.test(ty) || /\.(txt|md|json|csv|tsv|yml|yaml|xml|html|css|js|ts|log|svg)$/i.test(n);
/** A run this quick is repeated by itself when an option changes, so nobody has to press the button again. */
const QUICK_MS = 1500, LIVE_MS = 140, DRAW_MS = 450;
export interface RunError { message: string; /** The tool explained itself. Anything else is a fault of ours. */ known: boolean }

/** Everything a tool page knows and does, without any markup: input, options, running, cancelling, pasting, dropping, the example. */
export function useToolSession(tool: ToolDefinition, preset?: Options) {
  const { toast } = useApp(), ui = tool.ui!;
  const first = useMemo<Options>(() => ({ ...Object.fromEntries(tool.options.map((f) => [f.key, f.default])), ...ui.start, ...preset }), [tool, ui, preset]);
  const [text, setTextState] = useState(""), [files, setFiles] = useState<FileInput[]>([]), [opts, setOpts] = useState<Options>(first);
  const [out, setOut] = useState<ToolOutput | null>(null), [err, setErr] = useState<RunError | null>(null), [note, setNote] = useState<string | null>(null);
  const [running, setRunning] = useState(false), [prog, setProg] = useState(0), [progMsg, setProgMsg] = useState("");
  const [ranWith, setRanWith] = useState<{ text: string; files: FileInput[]; opts: Options; ms: number; sample: boolean } | null>(null);
  const [touched, setTouched] = useState(false), [pageOver, setPageOver] = useState(false);
  const run = useRef<Run | null>(null), seq = useRef(0), filesRef = useRef(files); filesRef.current = files;
  const takesText = tool.accepts.text === true, takesFiles = (tool.accepts.mime?.length ?? 0) > 0, live = ui.live === true;
  const min = tool.accepts.min ?? 1, max = tool.accepts.max ?? 50;

  const reset = useCallback(() => { run.current?.cancel(); seq.current++; setRunning(false); setOut(null); setErr(null); }, []);
  /** Required options that are still empty, by label. */
  const missing = useMemo(() => tool.options.filter((f) => f.ui?.required && !String(opts[f.key] ?? "").trim()).map((f) => f.label), [tool, opts]);
  /** A document nobody has started shows a finished sample instead of an empty page. */
  const sample = ui.layout === "document" && missing.length > 0 && !touched;
  const enough = files.length >= min || (takesText && text.trim() !== "");
  const canRun = sample || (missing.length === 0 && ((!takesText && !takesFiles) || (takesFiles && !takesText ? files.length >= min : enough)));

  const execute = useCallback(async (t: string, f: FileInput[], o: Options, isSample = false) => {
    run.current?.cancel(); const mine = ++seq.current, at = performance.now();
    setRunning(true); setErr(null); setProg(0); setProgMsg("");
    // An emptied number means "use the default", not NaN.
    const clean = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" && !Number.isFinite(v) ? tool.options.find((x) => x.key === k)!.default : v]));
    const r = (run.current = runTool(tool.id, { text: takesText ? t : undefined, files: takesFiles ? f.map((x) => ({ ...x })) : undefined }, clean, (p, m) => { if (mine === seq.current) { setProg(p); setProgMsg(m ?? ""); } }));
    try {
      const res = await r.promise; if (mine !== seq.current) return;
      setOut(res); setRanWith({ text: t, files: f, opts: o, ms: performance.now() - at, sample: isSample }); setRunning(false); window.dispatchEvent(new Event(RAN_EVENT));
    } catch (e) {
      if (mine !== seq.current) return; setRunning(false); if (isCancel(e)) return;
      setErr({ message: (e as Error).message, known: (e as Error).name === "ToolError" }); setOut(null);
    }
  }, [tool, takesText, takesFiles]);

  const fresh = !!ranWith && ranWith.opts === opts && ranWith.files === files && (!takesText || ranWith.text === text);
  /** Live tools: something changed and the new result is not here yet, so the one on screen must not be copied. */
  const behind = live && !!out && !fresh && !ranWith?.sample;
  const stale = !!out && !running && !fresh && !live;
  const auto = live || (!!ranWith && ranWith.ms < QUICK_MS && (!!out || !!err));
  useEffect(() => {
    if (!auto) return;
    if (!canRun) { if (live && ui.layout !== "document") reset(); return; }
    if (sample ? !!out && !touched : fresh) return;
    const h = setTimeout(() => void execute(text, files, sample ? { ...opts, ...tool.example?.options } : opts, sample), !out && !text ? 0 : ui.layout === "document" ? DRAW_MS : live ? LIVE_MS : 300);
    return () => clearTimeout(h);
    // `out` and `fresh` follow from the values below; listing them would start the same run twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, canRun, sample, text, files, opts, execute, reset, live]);

  const setText = (t: string) => { setTextState(t); if (!t) setNote(null); };
  const addFiles = useCallback(async (list: File[]) => {
    // Reading comes first, so a wrong type never costs the files that are already there.
    const { files: fs, rejected } = await readFiles(list, tool), notes = [...rejected], one = fs[0]; if (!one) { setNote(notes.length ? `${notes.join(". ")}.` : null); return; }
    if (takesText && (!takesFiles || textual(one.name, one.type))) {
      if (one.size > 5_000_000) notes.push(`${one.name} is large, so only its first 5 MB was loaded`);
      setNote(notes.length ? `${notes.join(". ")}.` : null); setTextState(one.blob ? await one.blob.slice(0, 5_000_000).text() : new TextDecoder().decode(one.bytes.slice(0, 5_000_000))); return;
    }
    const good = fs.filter((f) => fits(f, tool)), bad = fs.filter((f) => !good.includes(f));
    if (bad.length) notes.push(`${listNames(bad.map((f) => f.name))} can’t be used here. This tool takes ${typeNames(tool)}`);
    const room = max === 1 ? 1 : max - filesRef.current.length; if (good.length > room) notes.push(max === 1 ? `One file at a time, so only ${good[0]!.name} was added` : `Up to ${max} files at a time, so ${good.length - room} ${good.length - room === 1 ? "was" : "were"} left out`);
    setNote(notes.length ? `${notes.join(". ")}.` : null); if (!good.length) return;
    setErr(null); setFiles((cur) => (max === 1 ? good.slice(0, 1) : [...cur, ...good].slice(0, max)));
  }, [takesText, takesFiles, tool, max]);

  const removeFile = (i: number) => { setNote(null); setErr(null); const n = files.filter((_, j) => j !== i); if (n.length < min) reset(); setFiles(n); };
  const moveFile = (from: number, to: number) => { if (from === to || to < 0 || to >= files.length) return; setFiles((cur) => { const n = [...cur], [m] = n.splice(from, 1); n.splice(to, 0, m!); return n; }); };
  /** Back to an empty page, with the settings kept. */
  const again = () => { reset(); setNote(null); setFiles([]); setTextState(""); setRanWith(null); };
  const setOpt = (k: string, v: string | number | boolean) => { setTouched(true); setOpts((o) => ({ ...o, [k]: v })); };

  const tryExample = async () => {
    const ex = tool.example; if (!ex) return; setNote(null);
    try {
      const list = ex.file && takesFiles ? await import("@flick/tools/src/example-files").then((m) => Promise.all([ex.file!].flat().map(m.exampleFile))) : null;
      if (ex.options) { setTouched(true); setOpts((o) => ({ ...o, ...ex.options })); }
      if (ex.text !== undefined && takesText) setTextState(ex.text);
      if (list) { reset(); const fs = list.slice(0, max).map((f, i) => (list.length > 1 ? { ...f, name: f.name.replace(/(\.\w+)$/, ` ${i + 1}$1`) } : f)); setFiles(fs); }
    } catch (e) { toast(`Could not load the example: ${(e as Error).message}`); }
  };

  const go = () => { if (canRun && !running) void execute(text, files, sample ? { ...opts, ...tool.example?.options } : opts, sample); };
  const goRef = useRef(go); goRef.current = go;
  const addRef = useRef(addFiles); addRef.current = addFiles;

  useEffect(() => {
    pushRecent(tool.id); const p = takePending(), f = p[0];
    if (f) { if (takesText && textual(f.name, f.type)) setTextState(new TextDecoder().decode(f.bytes.slice(0, 5_000_000))); else setFiles(p.slice(0, max)); }
    return () => run.current?.cancel();
  }, [tool, takesText, max]);

  // Cmd/Ctrl+Enter, and files dropped or pasted anywhere on the page. Anything that handles the event itself calls preventDefault first.
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (!(e.metaKey || e.ctrlKey) || e.key !== "Enter" || e.defaultPrevented || (e.target as Element | null)?.closest?.('[role="dialog"]')) return; e.preventDefault(); if (!e.repeat) goRef.current(); };
    window.addEventListener("keydown", key); if (!takesFiles && !takesText) return () => window.removeEventListener("keydown", key);
    const ext = (e: DragEvent) => !!e.dataTransfer && [...e.dataTransfer.types].includes("Files"); let depth = 0;
    const enter = (e: DragEvent) => { if (ext(e)) { depth++; setPageOver(true); } }, leave = (e: DragEvent) => { if (ext(e)) { depth = Math.max(0, depth - 1); if (!depth) setPageOver(false); } }, over = (e: DragEvent) => { if (ext(e)) e.preventDefault(); };
    const drop = (e: DragEvent) => { depth = 0; setPageOver(false); if (e.defaultPrevented || !ext(e)) return; e.preventDefault(); const f = [...(e.dataTransfer?.files ?? [])]; if (f.length) void addRef.current(f); };
    const paste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])], el = e.target as Element | null; if (e.defaultPrevented || !f.length || el?.closest?.('[role="dialog"]')) return;
      if (el?.closest?.("input, textarea, [contenteditable]") && e.clipboardData?.getData("text/plain")) return; e.preventDefault(); void addRef.current(f);
    };
    window.addEventListener("dragenter", enter); window.addEventListener("dragleave", leave); window.addEventListener("dragover", over); window.addEventListener("drop", drop); window.addEventListener("paste", paste);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("dragenter", enter); window.removeEventListener("dragleave", leave); window.removeEventListener("dragover", over); window.removeEventListener("drop", drop); window.removeEventListener("paste", paste); };
  }, [takesFiles, takesText]);

  return { tool, ui, text, setText, files, addFiles, removeFile, moveFile, opts, setOpt, out, err, note, setNote, running, prog, progMsg, stale, behind, sample, sampleShown: !!ranWith?.sample, missing, touched, min, max, takesText, takesFiles, live, canRun, go, cancel: () => run.current?.cancel(), again, tryExample, pageOver };
}
export type Session = ReturnType<typeof useToolSession>;

const NAMES: Record<string, string> = { "image/jpeg": "JPG", "image/svg+xml": "SVG", "image/x-icon": "ICO", "application/pdf": "PDF", "application/json": "JSON", "text/csv": "CSV", "application/zip": "ZIP" };
export const typeList = (t: ToolDefinition) => (t.accepts.mime ?? []).map((m) => (m === "*/*" ? "any file" : m.endsWith("/") || m.endsWith("/*") ? `${m.split("/")[0]} files` : (NAMES[m] ?? m.split("/")[1]!.replace(/^x-/, "").toUpperCase())));
const typeNames = (t: ToolDefinition) => { const n = typeList(t); return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n.at(-1)}` : n[0] ?? "files"; };
const listNames = (n: string[]) => (n.length > 2 ? `${n[0]}, ${n[1]} and ${n.length - 2} more` : n.join(" and "));
/** Only a type we are sure is wrong is refused here; a file with no type goes to the tool, which looks at its first bytes. */
function fits(f: FileInput, t: ToolDefinition) {
  const m = t.accepts.mime ?? []; if (!f.type || !m.length || m.includes("*/*")) return true;
  return m.some((x) => (x.endsWith("/") ? f.type.startsWith(x) : x.endsWith("/*") ? f.type.startsWith(x.slice(0, -1)) : x === f.type)) || m.some((x) => f.name.toLowerCase().endsWith(`.${x.split("/")[1]!}`));
}
