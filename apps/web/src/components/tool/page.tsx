"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { OptionField, Options, ToolDefinition } from "@flick/core";
import { PixelIcon, Progress, Sprite } from "../pixel";
import { DropZone } from "../dropzone";
import { useApp } from "../app";
import { PdfPages, Thumb } from "../preview";
import { CATEGORY_META, toolIcon } from "@/lib/catalog";
import { favoritesStore, toggleFavorite } from "@/lib/store";
import { formatBytes } from "@/lib/format";
import { typeList, useToolSession, type Session } from "./use-session";
import { Fields, visible } from "./fields";
import { Answer, AnswerTable, CopyButton, FileResult, TextOut, useSave, Verdict } from "./results";
import { DidItWork, ErrorNote, NextSteps } from "./after";
import { WheelToggle } from "./wheel-toggle";

/** Every tool page: one heading, the layout its `ui.layout` names, then what to do next. */
export function ToolPage({ tool, preset, heading, blurb }: { tool: ToolDefinition; preset?: Options; heading?: string; blurb?: string }) {
  const s = useToolSession(tool, preset), Body = LAYOUT[tool.ui!.layout], done = !!s.out && !s.err && !s.sampleShown;
  return (
    <div className="page tk" data-layout={tool.ui!.layout} data-done={done}>
      {s.pageOver && <div className="page-drop" role="status"><div><PixelIcon name="upload" size={28} /><strong>{s.max === 1 && s.files.length ? "Drop to use this file instead" : "Drop to add"}</strong></div></div>}
      <Head tool={tool} heading={heading ?? tool.name} blurb={blurb ?? tool.description} />
      <Body s={s} />
      <p className="sr-only" role="status">{s.running && !s.live ? tool.ui!.working : done && !s.live && !s.stale ? "Your result is ready" : ""}</p>
      {done && <div className="tk-after">{(!s.live || s.touched || s.text !== "") && <DidItWork tool={tool} />}<NextSteps s={s} /></div>}
    </div>
  );
}

function Head({ tool, heading, blurb }: { tool: ToolDefinition; heading: string; blurb: string }) {
  const { toast } = useApp(), fav = favoritesStore.use().includes(tool.id);
  return (
    <header className="tk-head">
      <nav aria-label="Breadcrumb"><Link href={`/c/${tool.category}/`}><PixelIcon name={toolIcon(tool)} size={16} />{CATEGORY_META[tool.category].name}</Link></nav>
      <div className="tk-head-row"><div><h1 className="page-title">{heading}</h1><p>{blurb}</p></div>
        <div className="tk-head-act"><WheelToggle tool={tool} />
          <Link className="btn btn-ghost btn-sm" href={`/workflows/?add=${tool.id}`} title="Chain this with other tools"><PixelIcon name="flow" size={16} />Add to workflow</Link>
          <button type="button" className="icon-btn" aria-pressed={fav} aria-label={fav ? "Remove from favorites" : "Add to favorites"} title={fav ? "Remove from favorites" : "Add to favorites"} onClick={() => { toggleFavorite(tool.id); toast(fav ? "Removed from favorites" : "Added to favorites"); }}><PixelIcon name="star" size={20} /></button></div></div>
    </header>
  );
}

const Example = ({ s, children = "Try an example" }: { s: Session; children?: ReactNode }) => (s.tool.example ? <button type="button" className="btn btn-ghost btn-sm tk-example" onClick={() => void s.tryExample()}><PixelIcon name="bolt" size={16} />{children}</button> : null);
const Note = ({ s }: { s: Session }) => (s.note ? <div className="tk-warn" role="alert"><PixelIcon name="alert" size={18} /><span>{s.note}</span><button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => s.setNote(null)}><PixelIcon name="x" size={16} /></button></div> : null);
const Empty = ({ s }: { s: Session }) => <div className="tk-empty"><PixelIcon name={toolIcon(s.tool)} size={28} /><h2>What you’ll get</h2><p>{s.ui.empty}</p></div>;

/** The one to three choices that matter, then the rest behind a button that names them. */
function Settings({ s, title }: { s: Session; title?: string }) {
  const all = s.tool.options, main = all.filter((f) => !f.ui?.more), more = all.filter((f) => f.ui?.more); if (!all.length) return null;
  const set = (k: string, v: string | number | boolean) => s.setOpt(k, v);
  return (
    <section className="tk-set" aria-label={title ?? "Settings"}>
      {main.length > 0 && <Fields fields={main} all={all} opts={s.opts} set={set} />}
      {more.length > 0 && <MoreSettings names={more.map((f) => f.label)}><Fields fields={more} all={all} opts={s.opts} set={set} /></MoreSettings>}
    </section>
  );
}
function MoreSettings({ names, children }: { names: string[]; children: ReactNode }) {
  return <details className="tk-more"><summary><PixelIcon name="chevron" size={16} /><span>More settings<small>{names.join(", ")}</small></span></summary>{children}</details>;
}

function MainButton({ s, need }: { s: Session; need?: string }) {
  if (s.running) return <button type="button" className="btn btn-secondary tk-main" onClick={(e) => { if (e.detail < 2) s.cancel(); /* a double click must not start and cancel */ }}><PixelIcon name="x" size={18} />Cancel</button>;
  return <button type="button" className="btn btn-primary tk-main" data-main-action aria-describedby={need ? "tk-need" : undefined} disabled={!s.canRun} onClick={s.go}>{s.stale ? "Update the result" : s.ui.action}</button>;
}
function Working({ s }: { s: Session }) {
  return <div className="tk-working"><Sprite state="working" size={64} /><strong>{s.ui.working}{s.prog > 0 && <span> · {Math.round(s.prog * 100)}%</span>}</strong><Progress value={s.prog} /><p>{s.progMsg || "This happens on your device."}</p></div>;
}

/* ---------- files in, files out ---------- */
function FileLayout({ s }: { s: Session }) {
  const many = s.max > 1, types = typeList(s.tool), accept = s.tool.accepts.mime?.map((m) => (m.endsWith("/") ? `${m}*` : m)).join(","), side = useRef<HTMLDivElement>(null), left = s.min - s.files.length;
  // On one column the answer is below the fold: bring it into view once.
  useEffect(() => { if (s.out && !s.stale && window.matchMedia("(max-width: 1023px)").matches) side.current?.scrollIntoView({ block: "start", behavior: document.documentElement.dataset.reducedMotion === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [s.out, s.stale]);
  if (!s.files.length) return (
    <div className="tk-start"><Note s={s} />
      <DropZone multiple={many} accept={accept} title={s.ui.input?.label} hint={`${types.join(", ")}${many ? `, up to ${s.max} at once` : ""}`} onFiles={(f) => void s.addFiles(f)} />
      <p className="tk-safe"><span>{s.ui.empty}</span><span>Files stay on this device.</span><Example s={s} /></p></div>
  );
  return (
    <div className="tk-two">
      <div className="tk-in">
        <Note s={s} />
        <FileList s={s} />
        {s.files.length < s.max && many && <DropZone compact multiple accept={accept} title={left > 0 ? `Add ${left === 1 ? "one more" : `${left} more`} to start` : (s.ui.input?.more ?? "Add more files")} onFiles={(f) => void s.addFiles(f)} />}
        <Settings s={s} />
        {(!s.out || s.stale || s.running) && <div className="tk-act"><MainButton s={s} />{left > 0 && <span id="tk-need">Add at least {s.min} files</span>}</div>}
        <ErrorNote s={s} />
      </div>
      <div className="tk-side" ref={side}>{s.running ? <Working s={s} /> : s.out ? <section className="tk-result" aria-label="Result" data-stale={s.stale}>{s.stale && <p className="tk-old">You changed something, so this result is out of date.</p>}<FileResult s={s} /><button type="button" className="btn btn-ghost btn-sm tk-again" onClick={s.again}>Start again with new files</button></section> : <Empty s={s} />}</div>
    </div>
  );
}

function FileList({ s }: { s: Session }) {
  const order = s.ui.layout === "file" && s.min > 1, [drag, setDrag] = useState<number | null>(null), [over, setOver] = useState<number | null>(null), [said, setSaid] = useState("");
  const move = (from: number, to: number) => { if (to < 0 || to >= s.files.length) return; setSaid(`${s.files[from]!.name} is now number ${to + 1}`); s.moveFile(from, to); };
  return (
    <section className="tk-list" aria-label="Your files">
      <div className="tk-pane-top"><h2>{s.files.length === 1 ? "Your file" : `${s.files.length} files`}</h2>{order && s.files.length > 1 && <span className="tk-size">Joined from top to bottom</span>}{s.files.length > 1 && <button type="button" className="btn btn-ghost btn-sm" onClick={s.again}>Remove all</button>}</div>
      <ol>{s.files.map((f, i) => (
        <li key={`${f.name}-${f.size}-${s.files.slice(0, i).filter((x) => x.name === f.name && x.size === f.size).length}`} data-drag={drag === i} data-over={over === i && drag !== null && drag !== i} draggable={order}
          onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/x-flick-row", String(i)); }}
          onDragOver={(e) => { if (drag === null) return; e.preventDefault(); e.stopPropagation(); setOver(i); }}
          onDrop={(e) => { if (drag === null) return; e.preventDefault(); e.stopPropagation(); move(drag, i); setDrag(null); setOver(null); }}
          onDragEnd={() => { setDrag(null); setOver(null); }}>
          {order && <span className="tk-n" aria-hidden="true">{i + 1}</span>}
          <Thumb file={f} /><span className="tk-name" title={f.name}>{f.name}<small>{formatBytes(f.size)}</small></span>
          {order && s.files.length > 1 && <><button type="button" className="icon-btn tk-up" aria-label={`Move ${f.name} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><PixelIcon name="chevron" size={16} /></button><button type="button" className="icon-btn tk-down" aria-label={`Move ${f.name} down`} disabled={i === s.files.length - 1} onClick={() => move(i, i + 1)}><PixelIcon name="chevron" size={16} /></button></>}
          <button type="button" className="icon-btn" aria-label={`Remove ${f.name}`} onClick={() => s.removeFile(i)}><PixelIcon name="x" size={16} /></button>
        </li>))}</ol>
      <p className="sr-only" role="status">{said}</p>
    </section>
  );
}

/* ---------- text in, text out ---------- */
function TextLayout({ s }: { s: Session }) {
  const v = s.out?.view, pick = useRef<HTMLInputElement>(null), ext = s.tool.accepts.mime?.[0] === "application/json" ? "json" : "txt";
  return (
    <div className="tk-text">
      <Settings s={s} />
      <Note s={s} />
      <div className="tk-panes">
        <section className="tk-pane">
          <div className="tk-pane-top"><label htmlFor="tk-in">{s.ui.input?.label}</label>{s.text ? <button type="button" className="btn btn-ghost btn-sm" onClick={s.again}>Clear</button> : <Example s={s} />}</div>
          <textarea id="tk-in" className="textarea" value={s.text} placeholder={s.ui.input?.placeholder} spellCheck={false} onChange={(e) => s.setText(e.target.value)} />
          <div className="tk-pane-act"><button type="button" className="btn btn-secondary" onClick={() => pick.current?.click()}><PixelIcon name="file" size={18} />Open a file</button><input ref={pick} type="file" hidden onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) void s.addFiles(f); }} />{!s.live && <MainButton s={s} />}</div>
        </section>
        <section className="tk-pane" aria-label="Result" data-busy={s.behind}>{s.err ? <ErrorNote s={s} /> : !s.out ? <Empty s={s} /> : v?.kind === "verdict" ? <Verdict view={v} /> : <TextOut out={s.out} download={`${s.tool.id}.${ext}`} wait={s.behind} />}</section>
      </div>
    </div>
  );
}

/* ---------- a few numbers in, one answer out ---------- */
function CalculatorLayout({ s }: { s: Session }) {
  const v = s.out?.view;
  return (
    <>
      <div className="tk-two tk-calc">
        <div className="tk-in"><Settings s={s} title="Your numbers" />{!s.live && <div className="tk-act"><MainButton s={s} /></div>}</div>
        <section className="tk-side tk-result" aria-label="Result" data-busy={s.behind} aria-live="polite" aria-atomic="true">{s.err ? <ErrorNote s={s} /> : v?.kind === "answer" ? <Answer view={v} text={s.out!.text} wait={s.behind} /> : s.out?.text ? <TextOut out={s.out} download={`${s.tool.id}.txt`} wait={s.behind} /> : <Empty s={s} />}</section>
      </div>
      {!s.err && v?.kind === "answer" && v.table && <AnswerTable table={v.table} />}
    </>
  );
}

/* ---------- something new each time ---------- */
function GeneratorLayout({ s }: { s: Session }) {
  const v = s.out?.view, items = v?.kind === "list" ? v.items : s.out?.text ? [s.out.text] : [], one = items.length === 1;
  return (
    <div className="tk-gen">
      <section className="tk-result" aria-label="Result" data-busy={s.behind}>
        {s.err ? <ErrorNote s={s} /> : one ? <output className="tk-made" data-long={items[0]!.length > 32}>{items[0]}</output> : <ul className="tk-many">{items.slice(0, 200).map((x, i) => <li key={i}><code>{x}</code><CopyButton small wait={s.behind} text={x} name={`Copy number ${i + 1}`} /></li>)}</ul>}
        {v?.kind === "list" && v.note && !s.err && <p className="tk-tone" data-tone={v.tone}><i aria-hidden="true" />{v.note}</p>}
        <div className="tk-act">{items.length > 0 && !s.err && <CopyButton main wait={s.behind} text={items.join("\n")} label={one ? "Copy" : `Copy all ${items.length}`} />}<button type="button" className="btn btn-secondary tk-main" onClick={s.go}>{one ? s.ui.action : "Make new ones"}</button></div>
      </section>
      <Settings s={s} />
    </div>
  );
}

/* ---------- a document you fill in ---------- */
function DocumentLayout({ s }: { s: Session }) {
  const save = useSave(), all = s.tool.options, file = s.out?.files?.[0], head = s.out?.view?.kind === "headline" ? s.out.view : null, ready = !s.behind && !s.sampleShown && !s.missing.length && !!file && !s.err;
  const filled = (f: OptionField) => s.opts[f.key] !== (s.ui.start?.[f.key] ?? f.default);
  return (
    <div className="tk-two tk-doc">
      <div className="tk-in">{s.ui.groups?.map((g) => {
        const fields = all.filter((f) => f.ui?.group === g.name && (visible(f, s.opts) || f.ui?.showIf)); if (!fields.length) return null; const body = <Fields fields={fields} all={all} opts={s.opts} set={s.setOpt} />;
        return g.open ? <section key={g.name} className="tk-set"><h2>{g.name}</h2>{body}</section>
          : <details key={g.name} className="tk-more tk-set"><summary><PixelIcon name="chevron" size={16} /><span>{g.name}<small>{fields.some(filled) ? "Changed" : "Optional"} · {fields.map((f) => f.label).join(", ")}</small></span></summary>{body}</details>;
      })}</div>
      <section className="tk-side tk-result" aria-label="Preview" data-sample={s.sampleShown && !!file}>
        <div className="tk-doc-top"><div><strong>{ready || (s.behind && !s.missing.length && head) ? (head?.title ?? "Ready") : s.sampleShown ? "This is a sample" : "Almost there"}</strong><p>{s.missing.length ? `${s.sampleShown ? "To make yours, fill in" : "Still needed"}: ${s.missing.map((m) => m.toLowerCase()).join(" and ")}` : (head?.detail ?? "")}</p></div>
          <button type="button" className="btn btn-primary tk-main" data-main-action disabled={!ready} onClick={() => { if (file) void save.one(file); }}><PixelIcon name="download" size={18} />{s.ui.action}</button></div>
        {s.err ? <ErrorNote s={s} /> : file ? <div className="tk-paper"><PdfPages file={file} pages={2} />{s.sampleShown && <span className="tk-stamp">Sample</span>}</div> : s.touched ? <Empty s={s} /> : <Working s={s} />}
        {s.sampleShown && file && <Example s={s}>Fill the form with this sample</Example>}
      </section>
    </div>
  );
}

/* ---------- a verdict on something ---------- */
function CheckLayout({ s }: { s: Session }) {
  const v = s.out?.view, [show, setShow] = useState(false), secret = s.ui.input?.control === "secret";
  return (
    <div className="tk-check">
      <section className="tk-in">
        <div className="tk-pane-top"><label htmlFor="tk-in">{s.ui.input?.label}</label><Example s={s} /></div>
        {secret ? <div className="tk-secret"><input id="tk-in" className="input" type={show ? "text" : "password"} value={s.text} placeholder={s.ui.input?.placeholder} autoComplete="off" spellCheck={false} autoCapitalize="off" onChange={(e) => s.setText(e.target.value)} /><button type="button" className="btn btn-secondary" aria-pressed={show} aria-controls="tk-in" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>
          : <textarea id="tk-in" className="textarea" value={s.text} placeholder={s.ui.input?.placeholder} spellCheck={false} onChange={(e) => s.setText(e.target.value)} />}
        {secret && <p className="tk-help">Checked on this device. It is never sent or saved.</p>}
        <Settings s={s} />
        {!s.live && <div className="tk-act"><MainButton s={s} /></div>}
      </section>
      <section className="tk-result" aria-label="Result" data-busy={s.behind} aria-live="polite">{s.err ? <ErrorNote s={s} /> : v?.kind === "verdict" ? <Verdict view={v} /> : s.out ? <TextOut out={s.out} download={`${s.tool.id}.txt`} wait={s.behind} /> : <Empty s={s} />}</section>
    </div>
  );
}

const LAYOUT: Record<NonNullable<ToolDefinition["ui"]>["layout"], (p: { s: Session }) => ReactNode> = {
  file: FileLayout, visual: FileLayout, text: TextLayout, calculator: CalculatorLayout, generator: GeneratorLayout, document: DocumentLayout, check: CheckLayout, lookup: TextLayout,
};
