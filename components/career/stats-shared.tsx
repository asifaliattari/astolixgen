"use client";

import { useMemo, type ReactNode } from "react";
import { btnGhost, CopyButton, Field, inputCls } from "./ui";
import { parseNumbers } from "@/lib/stats-basics";

/** One shared data-entry box for every basic-statistics tool: paste or type
 *  numbers separated by commas, spaces or new lines. Parses live and reports
 *  how many values were found and which tokens were not numbers. */
export function NumberDataInput({
  label,
  value,
  onChange,
  sample,
  sampleLabel = "Try sample data",
  rows = 6,
  placeholder = "Paste numbers separated by commas, spaces or new lines…",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  sample: string;
  sampleLabel?: string;
  rows?: number;
  placeholder?: string;
}) {
  const parsed = useMemo(() => parseNumbers(value), [value]);
  return (
    <div>
      <Field label={label}>
        <textarea
          className={inputCls}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </Field>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={btnGhost} onClick={() => onChange(sample)}>
          {sampleLabel}
        </button>
        <button type="button" className={btnGhost} onClick={() => onChange("")}>
          Clear
        </button>
        <span className="text-xs text-slate-400">
          {parsed.values.length
            ? `${parsed.values.length} value${parsed.values.length === 1 ? "" : "s"} found`
            : "No numbers yet"}
          {parsed.invalid.length
            ? ` — ${parsed.invalid.length} ignored (not numbers: ${parsed.invalid.slice(0, 5).join(", ")}${parsed.invalid.length > 5 ? "…" : ""})`
            : ""}
        </span>
      </div>
    </div>
  );
}

/** Step-by-step working, in plain words, with the formula substitution shown. */
export function Steps({ title, items }: { title?: string; items: ReactNode[] }) {
  if (!items.length) return null;
  return (
    <div className="mt-5">
      {title ? <h4 className="mb-2 font-display text-sm font-semibold text-white">{title}</h4> : null}
      <ol className="space-y-2 text-sm leading-relaxed text-slate-300">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">
              {i + 1}
            </span>
            <span>{it}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Label/value result rows. */
export function StatGrid({ rows }: { rows: { label: string; value: string; note?: string }[] }) {
  return (
    <dl className="divide-y divide-white/5">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
          <dt className="text-sm text-slate-400">
            {r.label}
            {r.note ? <span className="ml-2 text-xs text-slate-500">{r.note}</span> : null}
          </dt>
          <dd className="font-display text-base font-semibold text-white">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Decimal precision picker shared by the tools. */
export function DecimalsControl({
  decimals,
  onChange,
}: {
  decimals: number;
  onChange: (d: number) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-xs text-slate-400">
      Decimal places
      <select
        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-accent/60"
        value={decimals}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {[0, 1, 2, 3, 4].map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Copy a plain-text summary of the results. */
export function CopyResults({ text, label = "Copy results" }: { text: string; label?: string }) {
  return <CopyButton text={text} label={label} />;
}
