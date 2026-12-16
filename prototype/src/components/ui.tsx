"use client";

/* Building blocks from the wireframes (screens-common.js), as React components on the design system's cx-* classes. */

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, useId } from "react";
import { placePopover } from "@/lib/popover.ts";
import { QUESTIONS, Q_STATUS_LABEL } from "@/lib/questions.ts";
import { askForDecision } from "./feedback.tsx";

const PATHS: Record<string, string> = {
  back: '<path d="m15 18-6-6 6-6"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  wifi: '<path d="M5 12.55a11 11 0 0 1 14 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>',
  wifioff: '<path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M12 20h.01"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  swap: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ ...(size ? { width: size, height: size } : {}), ...style }} dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
  );
}

/** Container codes are plates (prefix + boxed number). References like FOF-CT-2027 are outlined labels. */
export function Code({ code, xl }: { code: string; xl?: boolean }) {
  const m = /^([A-Z]+)-(\d+)$/.exec(code);
  if (!m) return <span className="cx-ref">{code}</span>;
  return <span className={`cx-code${xl ? " cx-code--xl" : ""}`}>{m[1]}<b>{m[2]}</b></span>;
}

export function Chip({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={`cx-chip${tone ? ` cx-chip--${tone}` : ""}`}>{children}</span>;
}

export function Tag({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={`cx-tag${tone ? ` cx-tag--${tone}` : ""}`}>{children}</span>;
}

export function Banner({ tone, title, children, icon = "info" }: { tone?: "warning" | "danger" | "success" | ""; title: ReactNode; children?: ReactNode; icon?: IconName }) {
  return (
    <div className={`cx-banner${tone ? ` cx-banner--${tone}` : ""}`} role={tone === "danger" ? "alert" : undefined}>
      <Icon name={icon} />
      <div><b>{title}</b>{children ? <span> {children}</span> : null}</div>
    </div>
  );
}

interface BtnProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "secondary" | "ghost" | "danger";
  block?: boolean;
  big?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  type?: "button" | "submit";
}

export function Btn({ children, href, onClick, variant, block, big, disabled, style, type = "button" }: BtnProps) {
  const cls = `cx-btn${variant ? ` cx-btn--${variant}` : ""}${block ? " cx-btn--block" : ""}${big ? " cx-btn--big" : ""}`;
  if (href && !disabled) return <Link className={cls} href={href} onClick={onClick} style={style}>{children}</Link>;
  return <button type={type} className={cls} onClick={onClick} disabled={disabled} style={style}>{children}</button>;
}

export function TextLink({ children, href, onClick }: { children: ReactNode; href?: string; onClick?: () => void }) {
  if (href) return <Link className="cx-link" href={href} onClick={onClick}>{children}</Link>;
  return <button type="button" className="cx-link link-btn" onClick={onClick}>{children}</button>;
}

/** A tick box or radio as a big tappable row. `tag` sits beside it (for a question tag), never inside the button. */
export function Choice({ label, sub, end, selected, locked, onToggle, radio, style, tag }: {
  label: ReactNode; sub?: ReactNode; end?: ReactNode; selected?: boolean; locked?: boolean; onToggle?: () => void; radio?: boolean; style?: CSSProperties; tag?: ReactNode;
}) {
  const cls = `cx-choice${selected ? " selected" : ""}${locked ? " locked" : ""}`;
  const inner = (
    <>
      {locked ? <Icon name="lock" size={20} /> : <span className="cx-box" style={radio ? { borderRadius: "50%" } : undefined} />}
      <span style={{ display: "block", flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontWeight: 600 }}>{label}</span>
        {sub ? <span className="cx-hint" style={{ display: "block" }}>{sub}</span> : null}
      </span>
      {end ? <span className="end">{end}</span> : null}
    </>
  );
  const el = locked || !onToggle
    ? <div className={cls} style={style} aria-disabled={locked || undefined}>{inner}</div>
    : (
      <button type="button" className={`${cls} choice-btn`} role={radio ? "radio" : "checkbox"} aria-checked={!!selected} onClick={onToggle} style={style}>
        {inner}
      </button>
    );
  if (!tag) return el;
  return <div className="choice-wrap">{el}<span className="choice-tag">{tag}</span></div>;
}

/** Groups radios for screen readers without changing the layout around them. */
export function RadioGroup({ label, children }: { label: string; children: ReactNode }) {
  return <div role="radiogroup" aria-label={label} style={{ display: "contents" }}>{children}</div>;
}

export function Radio(props: Omit<Parameters<typeof Choice>[0], "radio">) {
  return <Choice {...props} radio />;
}

export function Field({ label, value, onChange, hint, error, readOnly, placeholder, multiline, type = "text", end, upper, inputMode }: {
  label: ReactNode; value: string; onChange?: (v: string) => void; hint?: ReactNode; error?: ReactNode; readOnly?: boolean;
  placeholder?: string; multiline?: boolean; type?: string; end?: ReactNode; upper?: boolean; inputMode?: "text" | "email" | "tel" | "numeric" | "decimal";
}) {
  const id = useId();
  const set = (v: string) => onChange?.(upper ? v.toUpperCase() : v);
  return (
    <div className={`cx-field${error ? " invalid" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field-wrap">
        {multiline ? (
          <textarea id={id} className="cx-input" value={value} readOnly={readOnly || !onChange} placeholder={placeholder} rows={3} onChange={(e) => set(e.target.value)} />
        ) : (
          <input id={id} className="cx-input" type={type} value={value} readOnly={readOnly || !onChange} placeholder={placeholder} inputMode={inputMode}
            onChange={(e) => set(e.target.value)} style={readOnly ? { background: "var(--surface-muted)" } : undefined} />
        )}
        {end ? <span className="field-end">{end}</span> : null}
      </div>
      {error ? <span className="cx-error">{error}</span> : hint ? <span className="cx-hint">{hint}</span> : null}
    </div>
  );
}

export function Select({ label, value, options, onChange, hint }: { label: ReactNode; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="cx-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="cx-input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint ? <span className="cx-hint">{hint}</span> : null}
    </div>
  );
}

export function Steps({ n, of, label }: { n: number; of: number; label: string }) {
  return (
    <div>
      <ol className="cx-steps">{Array.from({ length: of }, (_, i) => <li key={i} className={i < n - 1 ? "done" : i === n - 1 ? "now" : ""} />)}</ol>
      <div className="cx-steps-label">Step {n} of {of} · {label}</div>
    </div>
  );
}

export function Stat({ v, k, tone }: { v: ReactNode; k: ReactNode; tone?: "warn" | "bad" | "" }) {
  return <div className={`cx-stat${tone ? ` ${tone}` : ""}`}><span className="v">{v}</span><span className="k">{k}</span></div>;
}

export function Cap({ used, total, label }: { used: number; total: number; label?: ReactNode }) {
  const p = used / total;
  const c = p > 1 ? "red" : p >= 0.8 ? "amber" : "";
  return (
    <div className={`cx-cap ${c}`}>
      <div className="cx-spread"><span>{label}</span><span className="n">{used}/{total}</span></div>
      <div className="bar"><div className="fill" style={{ width: `${Math.min(100, p * 100)}%` }} /></div>
    </div>
  );
}

export function KV({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="kv">
      {rows.map(([k, v], i) => (
        <div key={i} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

/** A photo slot. Tapping an empty one "takes" a photo; this demo never uploads anything. */
export function Photo({ label, has, req, onToggle }: { label: string; has?: boolean; req?: boolean; onToggle?: () => void }) {
  const inner = (
    <>
      <Icon name={has ? "check" : "camera"} size={18} /><br />{label}
      {req && !has ? <><br /><b>Required</b></> : null}
    </>
  );
  const cls = `cx-photo${has ? " has" : ""}${req && !has ? " req" : ""}`;
  if (!onToggle) return <div className={cls}>{inner}</div>;
  return <button type="button" className={`${cls} photo-btn`} onClick={onToggle} aria-pressed={!!has} aria-label={`${label}${has ? ", added" : ", add photo"}`}>{inner}</button>;
}

export function RouteStrip({ stops, label }: { stops: [ReactNode, string?, ReactNode?][]; label: string }) {
  return (
    <ol className="cx-route" aria-label={label}>
      {stops.map(([t, cls, sm], i) => <li key={i} className={cls || ""}>{t}{sm ? <small>{sm}</small> : null}</li>)}
    </ol>
  );
}

export function Timeline({ items }: { items: { state: "done" | "now" | "todo"; title: ReactNode; small?: ReactNode }[] }) {
  return (
    <ol className="cx-tl">
      {items.map((it, i) => <li key={i} className={it.state}>{it.state === "now" ? <b>{it.title}</b> : it.title}{it.small ? <small>{it.small}</small> : null}</li>)}
    </ol>
  );
}

export function Lite({ children, icon = "down" }: { children: ReactNode; icon?: IconName }) {
  return <p className="cx-lite"><Icon name={icon} /><span>{children}</span></p>;
}

const mark = (code: string) => {
  const st = QUESTIONS[code]?.status;
  return st === "answered" ? "✓ " : st === "partly" ? "◐ " : "⚠ ";
};

/** A tag for an open product question. Opens the question's answer in a small popover. */
export function Q({ code, text }: { code: string; text?: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const q = QUESTIONS[code];
  const st = q?.status;

  useLayoutEffect(() => {
    if (!open || !btn.current || !pop.current) return;
    const b = btn.current.getBoundingClientRect();
    const p = pop.current.getBoundingClientRect();
    setPos(placePopover(b, p, { width: window.innerWidth, height: window.innerHeight }));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => { setOpen(false); setPos(null); };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!btn.current?.contains(t) && !pop.current?.contains(t)) close();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); btn.current?.focus(); } };
    const onScroll = (e: Event) => { if (!pop.current?.contains(e.target as Node)) close(); };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className="q-wrap">
      <button ref={btn} type="button" className={`cx-q${st ? ` cx-q--${st}` : ""}`} onClick={() => { setOpen(!open); setPos(null); }} aria-expanded={open}>
        {code === "P" ? "Proposed" : mark(code) + code}{text ? ` · ${text}` : ""}
      </button>
      {open && q ? (
        <span ref={pop} className="q-pop" role="note" style={pos ? { left: pos.left, top: pos.top } : { left: 0, top: 0, visibility: "hidden" }}>
          <b>{code === "P" ? "Proposed" : `${code} · ${q.title}`}</b>
          {st ? <em> {Q_STATUS_LABEL[st]}</em> : null}
          <span className="q-q">{q.question}</span>
          {q.answer ? <span className="q-a">{q.answer}</span> : null}
          {q.decision ? <span className="q-d">{q.decision}</span> : null}
          {code === "P" ? (
            // Product owner feedback (ENG-004): answer the proposal; it becomes a needs-decision issue.
            <button type="button" className="q-decide" onClick={(e) => { setOpen(false); askForDecision(e.currentTarget); }}>Decide on this proposal</button>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}

export function QBox({ code, children }: { code: string; children: ReactNode }) {
  return <div className="cx-qbox"><Q code={code} text={QUESTIONS[code]?.title} /><div>{children}</div></div>;
}

export function Alt<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="cx-alt" role="group">
      {options.map(([v, l]) => <button type="button" key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

export function Dialog({ title, children, actions, onClose }: { title: ReactNode; children: ReactNode; actions: ReactNode; onClose: () => void }) {
  return (
    <div className="cx-dialog" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      <div className="box">
        <h2>{title}</h2>
        {children}
        <div className="cx-row" style={{ justifyContent: "flex-end", flexWrap: "wrap" }}>{actions}</div>
      </div>
    </div>
  );
}

export function Table({ head, rows, className }: { head: ReactNode[]; rows: (ReactNode[] | { cells: ReactNode[]; className?: string; key?: string })[]; className?: string }) {
  return (
    <div className="table-scroll">
      <table className={`cx-table ${className ?? ""}`}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const row = Array.isArray(r) ? { cells: r } : r;
            return <tr key={("key" in row && row.key) || i} className={row.className}>{row.cells.map((c, j) => <td key={j}>{c}</td>)}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Card({ children, style, onClick, className }: { children: ReactNode; style?: CSSProperties; onClick?: () => void; className?: string }) {
  if (onClick) return <button type="button" className={`cx-card card-btn ${className ?? ""}`} style={style} onClick={onClick}>{children}</button>;
  return <div className={`cx-card ${className ?? ""}`} style={style}>{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="muted" style={{ textAlign: "center", padding: "24px 8px" }}>{children}</p>;
}
