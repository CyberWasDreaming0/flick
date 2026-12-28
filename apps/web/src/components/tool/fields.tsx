"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { OptionField, Options } from "@flick/core";
import { PixelIcon } from "../pixel";

type Value = string | number | boolean;
type Set = (k: string, v: Value) => void;
type Num = Extract<OptionField, { kind: "number" }>;
type Pick = Extract<OptionField, { kind: "select" }>;

export const visible = (f: OptionField, o: Options) => !f.ui?.showIf || f.ui.showIf.is.includes(o[f.ui.showIf.key]!);
/** Units drawn inside another control are not drawn again on their own. */
const nested = (all: OptionField[]) => new Set(all.map((f) => f.ui?.unitFrom?.key).filter(Boolean));

/** A set of options: runs of chips share one line, everything else is a labelled control. */
export function Fields({ fields, all, opts, set }: { fields: OptionField[]; all: OptionField[]; opts: Options; set: Set }) {
  const skip = nested(all), shown = fields.filter((f) => !skip.has(f.key) && visible(f, opts)), out: ReactNode[] = [];
  for (let i = 0; i < shown.length; i++) {
    const f = shown[i]!;
    if (f.ui?.control === "chip") {
      const run = [f]; while (shown[i + 1]?.ui?.control === "chip" && shown[i + 1]!.ui!.group === f.ui.group) run.push(shown[++i]!);
      out.push(<div key={f.key} className="tk-field wide"><span className="tk-label" id={`g-${f.key}`}>{f.ui.group}</span><div className="tk-chips" role="group" aria-labelledby={`g-${f.key}`}>{run.map((c) => <button key={c.key} type="button" aria-pressed={opts[c.key] === true} onClick={() => set(c.key, opts[c.key] !== true)}>{opts[c.key] === true && <PixelIcon name="check" size={16} />}{c.label}</button>)}</div></div>);
    } else out.push(<Control key={f.key} f={f} all={all} opts={opts} set={set} />);
  }
  return <div className="tk-fields">{out}</div>;
}

function Control({ f, all, opts, set }: { f: OptionField; all: OptionField[]; opts: Options; set: Set }) {
  const uid = useId(), id = `${uid}${f.key}`, help = f.ui?.help ? `${id}-h` : undefined, v = opts[f.key]!, put = (x: Value) => set(f.key, x);
  if (f.kind === "boolean") return (
    <div className="tk-field tk-switch"><label htmlFor={id}>{f.label}</label><button id={id} type="button" role="switch" className="switch" aria-checked={v === true} aria-describedby={help} onClick={() => put(v !== true)} />{help && <p className="tk-help" id={help}>{f.ui!.help}</p>}</div>
  );
  const seg = f.kind === "select" && f.ui?.control !== "select" && f.options.length <= 4 && f.options.every((o) => o.label.length <= 18);
  const rows = f.ui?.control === "rows", group = seg || rows;
  const body = f.kind === "number" ? <NumberControl f={f} id={id} v={v as number} set={put} help={help} unit={f.ui?.unitFrom ? (all.find((x) => x.key === f.ui!.unitFrom!.key) as Pick | undefined) : undefined} opts={opts} setAny={set} />
    : f.kind === "select" ? (seg ? <Segments f={f} v={String(v)} set={put} labelled={`${id}-l`} /> : <select id={id} className="select" value={String(v)} aria-describedby={help} onChange={(e) => put(e.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>)
    : rows ? <Rows f={f} v={String(v)} set={put} labelled={`${id}-l`} />
    : f.kind === "textarea" ? <textarea id={id} className="textarea tk-area" rows={3} value={String(v)} placeholder={f.ui?.placeholder ?? f.placeholder} aria-describedby={help} onChange={(e) => put(e.target.value)} />
    : <input id={id} className="input" type={f.ui?.control === "date" || f.ui?.control === "month" || f.ui?.control === "time" ? f.ui.control : "text"} value={String(v)} placeholder={f.ui?.placeholder ?? f.placeholder} aria-describedby={help} autoComplete="off" spellCheck={false} onChange={(e) => put(e.target.value)} />;
  return (
    <div className={`tk-field ${f.kind === "textarea" || group || f.kind === "number" && f.ui?.slider ? "wide" : ""}`}>
      {group ? <span className="tk-label" id={`${id}-l`}>{f.label}</span> : <label className="tk-label" htmlFor={id}>{f.label}</label>}
      {body}
      {help && <p className="tk-help" id={help}>{f.ui!.help}</p>}
    </div>
  );
}

export function Segments({ f, v, set, labelled }: { f: Pick; v: string; set: (v: string) => void; labelled: string }) {
  return <div className="tk-seg" role="radiogroup" aria-labelledby={labelled} onKeyDown={(e) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault();
    const n = (f.options.findIndex((o) => o.value === v) + d + f.options.length) % f.options.length; set(f.options[n]!.value); (e.currentTarget.children[n] as HTMLElement).focus();
  }}>{f.options.map((o) => <button key={o.value} type="button" role="radio" aria-checked={v === o.value} tabIndex={v === o.value ? 0 : -1} onClick={() => set(o.value)}>{o.label}</button>)}</div>;
}

const group = (n: number) => (Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: 10 }) : "");
/** Slider, stepper, money, percent or a plain number: always one box that can be typed in. */
function NumberControl({ f, id, v, set, help, unit, opts, setAny }: { f: Num; id: string; v: number; set: (v: number) => void; help?: string; unit?: Pick; opts: Options; setAny: Set }) {
  const u = f.ui ?? {}, sl = u.slider, blank = u.blank !== undefined && v === u.blank, [draft, setDraft] = useState<string | null>(null);
  const per = u.unitFrom?.per, cur = unit ? String(opts[unit.key]) : "", factor = per?.[cur] ?? 1, biggest = per ? Math.max(...Object.values(per)) : 1;
  // A slider written for months has to end at years when years are chosen.
  const lo = sl ? (per ? Math.max(f.min ?? 1, Math.ceil((sl.min * factor) / biggest)) : sl.min) : 0, hi = sl ? (per ? Math.round((sl.max * factor) / biggest) : sl.max) : 0;
  const text = draft ?? (blank || !Number.isFinite(v) ? "" : u.control === "money" ? group(v) : String(v));
  const clamp = (n: number) => Math.min(f.max ?? Infinity, Math.max(f.min ?? -Infinity, n)), step = f.step && f.step >= 1 ? f.step : 1;
  const type = (s: string) => { setDraft(s); const n = Number(s.replace(/[,\s]/g, "")); set(s.trim() === "" ? (u.blank ?? NaN) : Number.isFinite(n) ? n : NaN); };
  const sign = u.unit ?? (u.control === "percent" ? "%" : undefined), low = Number.isFinite(v) ? v : f.default;
  const box = (
    <span className="tk-num" data-control={u.control}>
      {u.control === "stepper" && <button type="button" aria-label={`Less: ${f.label}`} disabled={low <= (f.min ?? -Infinity)} onClick={() => { setDraft(null); set(clamp(low - step)); }}>−</button>}
      <input id={id} className="input num" type="text" inputMode="decimal" value={text} placeholder={u.placeholder} aria-describedby={help} autoComplete="off" onChange={(e) => type(e.target.value)}
        onBlur={() => { setDraft(null); if (Number.isFinite(v) && !blank && clamp(v) !== v) set(clamp(v)); }}
        onKeyDown={(e) => { const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); setDraft(null); set(clamp(Number((low + d * (sl?.step ?? f.step ?? 1)).toFixed(6)))); } }} />
      {u.control === "stepper" && <button type="button" aria-label={`More: ${f.label}`} disabled={low >= (f.max ?? Infinity)} onClick={() => { setDraft(null); set(clamp(low + step)); }}>+</button>}
      {sign && <i aria-hidden="true">{sign}</i>}
      {unit && <select className="tk-unit" aria-label={unit.label} value={cur} onChange={(e) => { setDraft(null); const to = per?.[e.target.value]; if (per && to && Number.isFinite(v)) set(Math.max(f.min ?? 0, Number(((v / factor) * to).toFixed(2)))); setAny(unit.key, e.target.value); }}>{unit.options.map((o) => <option key={o.value} value={o.value}>{o.label.toLowerCase()}</option>)}</select>}
    </span>
  );
  if (!sl) return box;
  const at = Math.min(hi, Math.max(lo, low)), fill = hi > lo ? ((at - lo) / (hi - lo)) * 100 : 0;
  return (
    <div className="tk-slide">
      {box}
      <input type="range" className="tk-range" min={lo} max={hi} step={sl.step ?? 1} value={at} aria-label={`${f.label}, slider`} style={{ ["--fill" as string]: `${fill}%` }} onChange={(e) => { setDraft(null); set(Number(e.target.value)); }} />
      {sl.ends && <span className="tk-ends" aria-hidden="true"><i>{sl.ends[0]}</i><i>{sl.ends[1]}</i></span>}
    </div>
  );
}

/** A small table for "name | quantity | price" lists. The option keeps its text form; unfinished rows stay on screen and are left out of it. */
function Rows({ f, v, set, labelled }: { f: OptionField; v: string; set: (v: string) => void; labelled: string }) {
  const cols = f.ui!.columns!, empty = () => cols.map((c) => c.start ?? "");
  const parse = (s: string) => { const r = s.split(/\r?\n/).filter((l) => l.trim()).map((l) => { const c = l.split("|").map((x) => x.trim()); return cols.map((_, i) => c[i] ?? ""); }); return r.length ? r : [empty()]; };
  const [rows, setRows] = useState(() => parse(v)), sent = useRef(v), body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (v !== sent.current) { sent.current = v; setRows(parse(v)); } });   // the example or a link replaced it
  const used = (r: string[]) => r.some((c, i) => c.trim() !== "" && c !== cols[i]!.start), whole = (r: string[]) => r.every((c) => c.trim() !== "");
  const save = (next: string[][]) => { setRows(next); const s = next.filter(whole).map((r) => r.map((c) => c.replace(/\|/g, "/").trim()).join(" | ")).join("\n"); if (s !== sent.current) { sent.current = s; set(s); } };
  const add = () => { save([...rows, empty()]); requestAnimationFrame(() => body.current?.querySelector<HTMLInputElement>(".tk-row:last-child input")?.focus()); };
  return (
    <div className="tk-rows" role="group" aria-labelledby={labelled} style={{ ["--cols" as string]: cols.map((c) => (c.numeric ? "minmax(64px, 1fr)" : "minmax(0, 3fr)")).join(" ") }}>
      <div className="tk-row tk-row-head" aria-hidden="true">{cols.map((c) => <span key={c.label}>{c.label}</span>)}<span /></div>
      <div ref={body}>{rows.map((r, i) => (
        <div className="tk-row" key={i}>
          {cols.map((c, j) => <input key={c.label} className={`input ${c.numeric ? "num" : ""}`} aria-label={`${c.label}, line ${i + 1}`} inputMode={c.numeric ? "decimal" : undefined} placeholder={i === 0 ? c.placeholder : undefined} value={r[j]} autoComplete="off" data-need={used(r) && !r[j]!.trim() ? "" : undefined}
            onChange={(e) => save(rows.map((x, k) => (k === i ? x.map((y, m) => (m === j ? e.target.value : y)) : x)))} onKeyDown={(e) => { if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); add(); } }} />)}
          <button type="button" className="icon-btn" aria-label={`Remove line ${i + 1}`} disabled={rows.length === 1 && !used(r)} onClick={() => save(rows.length === 1 ? [empty()] : rows.filter((_, k) => k !== i))}><PixelIcon name="x" size={16} /></button>
        </div>))}</div>
      <button type="button" className="btn btn-secondary btn-sm" onClick={add}><PixelIcon name="plus" size={16} />Add a line</button>
      {rows.some((r) => used(r) && !whole(r)) && <p className="tk-help">A line counts once every box in it is filled in.</p>}
    </div>
  );
}
