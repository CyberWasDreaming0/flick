import type { Tone } from "@flick/core";

/** Many tools answer in aligned plain text, because Copy, workflows and the command wheel need text. This reads that text back into parts a page can lay out. It never changes or drops a word: what it cannot place stays a plain line. */
export type Block = { title?: string } & (
  | { kind: "rows"; rows: [label: string, value: string][] }
  | { kind: "marks"; marks: { tone: Tone; word: string; text: string; detail?: string }[] }
  | { kind: "table"; head?: string[]; rows: string[][] }
  | { kind: "lines"; lines: string[] }
);

const MARK = /^(OK|PASS|YES|VALID|FAIL|INVALID|NO|BAD|WARN|OVER)\s+(?=\S)/;
const GOOD = new Set(["OK", "PASS", "YES", "VALID"]);
const cells = (l: string) => l.trim().split(/\t+| {2,}/).map((c) => c.trim()).filter(Boolean);
/** "Label: value", but not a time, a URL or a sentence that happens to contain a colon. */
const colon = (l: string): [string, string] | null => { const m = /^\s*([^:]{1,72}?)\s*:\s+(\S.*)$/.exec(l) ?? /^\s*([^:]{1,72}?)\s+:\s*(\S.*)$/.exec(l); return m && !/[.!?]\s/.test(m[1]!) ? [m[1]!, m[2]!] : null; };
const equals = (l: string): [string, string] | null => { const i = l.indexOf(" = "); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 3).trim()] : null; };
const every = <T>(ls: string[], f: (l: string) => T | null) => { const r = ls.map(f); return r.every((x) => x !== null) ? (r as T[]) : null; };

/** Code, not a report: show it as it is. */
export const looksLikeCode = (t: string) => /[{};]\s*$/m.test(t) || /^\s*[<[{]/.test(t) || /[█│─┌]/.test(t) || /^[+-] {1}/m.test(t);

function block(ls: string[]): Block {
  const marks = every(ls, (l) => { const m = MARK.exec(l.trim()); if (!m) return null; const [text = "", ...rest] = cells(l.trim().slice(m[0].length)); return { tone: (GOOD.has(m[1]!) ? "good" : "bad") as Tone, word: m[1]!, text, detail: rest.join("  ") || undefined }; });
  if (marks) return { kind: "marks", marks };
  const cs = ls.map(cells), wide = cs.filter((c) => c.length >= 3).length;
  if (ls.length > 1 && wide >= ls.length - 1 && wide > 0) {
    const n = Math.max(...cs.map((c) => c.length));
    if (cs.every((c) => c.length === n)) { const head = !/\d/.test(cs[0]!.join("")) && cs.slice(1).some((r) => /\d/.test(r.join(""))); return head ? { kind: "table", head: cs[0], rows: cs.slice(1) } : { kind: "table", rows: cs }; }
  }
  const byColon = every(ls, colon); if (byColon) return { kind: "rows", rows: byColon };
  const spaced = every(ls, (l) => { const c = cells(l); return c.length >= 2 && c[0]!.length <= 48 ? ([c[0]!, c.slice(1).join("  ")] as [string, string]) : colon(l); }); if (spaced) return { kind: "rows", rows: spaced };
  const eq = every(ls, equals); if (eq) return { kind: "rows", rows: eq };
  return { kind: "lines", lines: ls.map((l) => l.trimEnd()) };
}

export function readReport(text: string): Block[] {
  const paras = text.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.split("\n").filter((l) => l.trim())).filter((p) => p.length), out: Block[] = [];
  const indent = (l: string) => /^\s*/.exec(l)![0].length;
  for (const p of paras) {
    // A line followed by deeper ones is their heading. Several in one paragraph make several parts.
    const parts: { title?: string; ls: string[] }[] = [], base = indent(p[0]!);
    p.forEach((l, i) => {
      const next = p[i + 1], heads = indent(l) === base && next !== undefined && indent(next) > base;
      if (heads) parts.push({ title: l.trim().replace(/:$/, ""), ls: [] });
      else if (parts.length && (parts.at(-1)!.title === undefined || indent(l) > base)) parts.at(-1)!.ls.push(l);
      else parts.push({ ls: [l] });
    });
    // "Next 5 runs:" over lines at the same depth.
    for (const x of parts) {
      if (x.title === undefined && x.ls.length > 1 && /:$/.test(x.ls[0]!.trim()) && !MARK.test(x.ls[0]!)) { x.title = x.ls[0]!.trim().slice(0, -1); x.ls = x.ls.slice(1); }
      out.push({ ...(x.title !== undefined ? { title: x.title } : {}), ...block(x.ls) });
    }
  }
  return out;
}

export interface Lead { label?: string; value: string; tone?: Tone }
/** The one line to show large: the row named by `key`, else the first row, else a first line short enough to be an answer. Returned together with everything that is left. */
export function leadOf(blocks: Block[], key?: string): { lead: Lead | null; rest: Block[] } {
  const same = (l: string) => l.toLowerCase().startsWith(key!.toLowerCase());
  let at = 0, row = 0;
  if (key) { at = blocks.findIndex((b) => b.kind === "rows" && b.rows.some(([l]) => same(l))); if (at < 0) return { lead: null, rest: blocks }; row = (blocks[at] as { rows: [string, string][] }).rows.findIndex(([l]) => same(l)); }
  const b = blocks[at]; if (!b) return { lead: null, rest: blocks };
  const without = (n: Block | null) => [...blocks.slice(0, at), ...(n ? [n] : []), ...blocks.slice(at + 1)];
  if (b.kind === "rows" && !b.title) { const [label, value] = b.rows[row]!; if (value.length > 90) return { lead: null, rest: blocks }; const rows = b.rows.filter((_, i) => i !== row); return { lead: { label, value }, rest: without(rows.length ? { ...b, rows } : null) }; }
  if (b.kind === "lines" && !b.title && b.lines[0]!.length <= 160) {
    const [first, ...lines] = b.lines, t = first!.trim();
    const tone = /^(valid|identical|no (missing|repeated|duplicate|problems)|very easy)\b/i.test(t) ? "good" : /^(invalid|not valid)\b/i.test(t) ? "bad" : undefined;
    return { lead: { value: t, tone }, rest: without(lines.length ? { ...b, lines } : null) };
  }
  return { lead: null, rest: blocks };
}
