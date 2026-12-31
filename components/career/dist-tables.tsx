"use client";

import { useMemo, useState } from "react";
import { fmt } from "@/lib/stats-basics";
import { normalCdf, normalQuantile, tQuantile } from "@/lib/distributions";
import { Card, btnGhost, inputCls, labelCls } from "./ui";
import { DecimalsControl, StatGrid, Steps } from "./stats-shared";

/* ------------------------------------------------------------------ Z table */

const Z_ROWS = Array.from({ length: 40 }, (_, i) => i / 10); // 0.0 … 3.9
const Z_COLS = Array.from({ length: 10 }, (_, i) => i / 100); // 0.00 … 0.09

export function ZTable() {
  const [zText, setZText] = useState("1.96");
  const [confText, setConfText] = useState("95");
  const [selected, setSelected] = useState<{ z: number; value: number } | null>(null);

  const z = Number(zText);
  const conf = Number(confText);
  const zValid = Number.isFinite(z);
  const confValid = Number.isFinite(conf) && conf > 0 && conf < 100;
  const crit = confValid ? normalQuantile(0.5 + conf / 200) : NaN;

  return (
    <div className="space-y-6">
      <Card title="Look up a value">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>z value</span>
            <input className={inputCls} type="number" step="0.01" value={zText} onChange={(e) => setZText(e.target.value)} />
          </label>
          <label className="block">
            <span className={labelCls}>Confidence level % (for a critical value)</span>
            <input className={inputCls} type="number" step="1" value={confText} onChange={(e) => setConfText(e.target.value)} />
          </label>
        </div>
        {zValid ? (
          <div className="mt-4">
            <StatGrid
              rows={[
                { label: "Φ(z) = P(Z ≤ z)", value: fmt(normalCdf(z), 4) },
                { label: "P(Z > z)", value: fmt(1 - normalCdf(z), 4) },
                { label: "P(|Z| > z)", value: fmt(2 * (1 - normalCdf(Math.abs(z))), 4) },
              ]}
            />
          </div>
        ) : null}
        {confValid ? (
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Critical z for a {fmt(conf, 0)}% confidence level: <strong className="text-white">z = {fmt(crit, 4)}</strong> — the middle {fmt(conf, 0)}%
            of the standard normal distribution lies between −{fmt(crit, 4)} and {fmt(crit, 4)}.
          </p>
        ) : null}
        <Steps
          title="How the table works"
          items={[
            <>The table shows Φ(z) = P(Z ≤ z) for the standard normal distribution — the area under the bell curve to the left of z.</>,
            <>Read it like a printed table: the row is the first decimal of z, the column is the second decimal. For z = 1.96, read row 1.9, column 0.06.</>,
            <>Every value here is computed live from the same normal CDF function the Normal Distribution calculator uses — one source of truth, not a copied table.</>,
          ]}
        />
      </Card>

      <Card title="Standard normal table — Φ(z)">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 border border-white/10 bg-slate-900 px-2 py-1.5 text-slate-300">z</th>
                {Z_COLS.map((c) => (
                  <th key={c} className="border border-white/10 px-2 py-1.5 font-semibold text-slate-300">
                    {c.toFixed(2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Z_ROWS.map((r) => (
                <tr key={r}>
                  <th className="sticky left-0 border border-white/10 bg-slate-900 px-2 py-1.5 font-semibold text-slate-300">
                    {r.toFixed(1)}
                  </th>
                  {Z_COLS.map((c) => {
                    const zv = r + c;
                    const v = normalCdf(zv);
                    const isSel = selected !== null && Math.abs(selected.z - zv) < 1e-9;
                    return (
                      <td
                        key={c}
                        className={`cursor-pointer border border-white/5 px-2 py-1.5 tabular-nums ${isSel ? "bg-accent/30 font-bold text-white" : "text-slate-300 hover:bg-white/10"}`}
                        onClick={() => setSelected({ z: zv, value: v })}
                      >
                        {v.toFixed(4)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {selected ? (
          <p className="mt-3 text-sm text-slate-200">
            Φ({fmt(selected.z, 2)}) = <strong className="text-white">{fmt(selected.value, 4)}</strong> — about{" "}
            {fmt(selected.value * 100, 2)}% of standard normal values fall below {fmt(selected.z, 2)}.
          </p>
        ) : (
          <p className="mt-3 text-xs text-slate-500">Click any cell to see its value in words.</p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Negative z: use symmetry — Φ(−z) = 1 − Φ(z). For example Φ(−1.96) = 1 − 0.9750 = 0.0250.
        </p>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ t table */

const T_ALPHAS = [0.1, 0.05, 0.025, 0.01, 0.005]; // one-tailed
const T_DFS = [...Array.from({ length: 30 }, (_, i) => i + 1), 40, 50, 60, 80, 100, 120, Infinity];

export function TTable() {
  const [dfText, setDfText] = useState("10");
  const [alphaText, setAlphaText] = useState("0.05");
  const [selected, setSelected] = useState<{ df: number; alpha: number; value: number } | null>(null);
  const [decimals, setDecimals] = useState(3);

  const df = Number(dfText);
  const alpha = Number(alphaText);
  const lookupValid = Number.isFinite(df) && df > 0 && Number.isFinite(alpha) && alpha > 0 && alpha < 1;
  const lookupValue = lookupValid
    ? df === Infinity
      ? normalQuantile(1 - alpha)
      : tQuantile(1 - alpha, df)
    : NaN;

  // Computed once: the table never changes (values come from the same
  // t-quantile function the calculator uses).
  const table = useMemo(() => {
    const rows: { df: number; values: number[] }[] = [];
    for (const d of T_DFS) {
      const values = T_ALPHAS.map((a) => (d === Infinity ? normalQuantile(1 - a) : tQuantile(1 - a, d)));
      rows.push({ df: d, values });
    }
    return rows;
  }, []);

  return (
    <div className="space-y-6">
      <Card title="Look up a critical value">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>Degrees of freedom</span>
            <input className={inputCls} type="number" step="1" value={dfText} onChange={(e) => setDfText(e.target.value)} />
          </label>
          <label className="block">
            <span className={labelCls}>One-tailed α (e.g. 0.05)</span>
            <input className={inputCls} type="number" step="0.01" value={alphaText} onChange={(e) => setAlphaText(e.target.value)} />
          </label>
        </div>
        {lookupValid ? (
          <div className="mt-4">
            <StatGrid
              rows={[
                { label: `Critical t (one-tailed α = ${fmt(alpha, 3)})`, value: fmt(lookupValue, 4) },
                { label: `Two-tailed α = ${fmt(2 * alpha, 3)}`, value: `Same value — ±${fmt(lookupValue, 4)}` },
              ]}
            />
            <p className="mt-2 text-sm text-slate-400">
              t({fmt(1 - alpha, 3)}, df = {fmt(df, 0)}) = {fmt(lookupValue, 4)}: {fmt((1 - alpha) * 100, 1)}% of the t
              distribution with {fmt(df, 0)} degrees of freedom lies below this value.
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-rose-300">Enter a positive degrees of freedom and an α between 0 and 1.</p>
        )}
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
        <Steps
          title="How the table works"
          items={[
            <>Each cell is the critical t value for its row's degrees of freedom and its column's one-tailed α — the value with that much area to its right.</>,
            <>The "∞" row is the standard normal row: with infinite degrees of freedom the t distribution is the normal distribution.</>,
            <>Every value here is computed live from the same t-quantile function the t Distribution calculator uses — one source of truth, not a copied table.</>,
          ]}
        />
      </Card>

      <Card title="t table — critical values">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 border border-white/10 bg-slate-900 px-2 py-1.5 text-slate-300" rowSpan={2}>
                  df
                </th>
                {T_ALPHAS.map((a) => (
                  <th key={a} className="border border-white/10 px-2 py-1.5 font-semibold text-slate-300">
                    {a}
                  </th>
                ))}
              </tr>
              <tr>
                {T_ALPHAS.map((a) => (
                  <th key={a} className="border border-white/10 px-2 py-1 font-normal text-slate-500">
                    two-tailed {fmt(2 * a, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((row) => (
                <tr key={String(row.df)}>
                  <th className="sticky left-0 border border-white/10 bg-slate-900 px-2 py-1.5 font-semibold text-slate-300">
                    {row.df === Infinity ? "∞" : row.df}
                  </th>
                  {row.values.map((v, i) => {
                    const isSel =
                      selected !== null && selected.df === row.df && Math.abs(selected.alpha - T_ALPHAS[i]) < 1e-9;
                    return (
                      <td
                        key={i}
                        className={`cursor-pointer border border-white/5 px-2 py-1.5 tabular-nums ${isSel ? "bg-accent/30 font-bold text-white" : "text-slate-300 hover:bg-white/10"}`}
                        onClick={() => setSelected({ df: row.df, alpha: T_ALPHAS[i], value: v })}
                      >
                        {v.toFixed(decimals)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {selected ? (
          <p className="mt-3 text-sm text-slate-200">
            t({fmt(1 - selected.alpha, 3)}, df = {selected.df === Infinity ? "∞" : selected.df}) ={" "}
            <strong className="text-white">{fmt(selected.value, decimals)}</strong> — the value with one-tailed α ={" "}
            {fmt(selected.alpha, 3)} (two-tailed α = {fmt(2 * selected.alpha, 3)}) to its right.
          </p>
        ) : (
          <p className="mt-3 text-xs text-slate-500">Click any cell to see its value in words.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => setSelected({ df: 10, alpha: 0.025, value: tQuantile(0.975, 10) })}>
            Show the classic: t(0.975, df = 10) = 2.228
          </button>
        </div>
      </Card>
    </div>
  );
}
