"use client";

import { useMemo, useState, type ReactNode } from "react";
import { fmt } from "@/lib/stats-basics";
import { Card, Field, btnGhost, inputCls, labelCls } from "./ui";
import { DecimalsControl, StatGrid, Steps } from "./stats-shared";
import {
  CartesianFrame,
  ChartExports,
  ChartSettings,
  ChartSettingsPanel,
  ChartTooltip,
  ChartWrap,
  DEFAULT_SETTINGS,
  paletteFor,
  useChartRefs,
  useChartTooltip,
  useTipAnchor,
} from "./charts-shared";

/* ------------------------------------------------------------------ types */

export type ProbMode = "lt" | "gt" | "between" | "quantile";

export interface DistParamDef {
  key: string;
  label: string;
  def: number;
  /** Exclusive lower bound: value must be above this (e.g. σ > 0). */
  min?: number;
  /** Exclusive upper bound: value must be below this. */
  max?: number;
  /** Inclusive lower bound (e.g. p ≥ 0). */
  minIn?: number;
  /** Inclusive upper bound (e.g. p ≤ 1). */
  maxIn?: number;
  step?: number;
  hint?: string;
}

/** True when a parameter value is inside its allowed range. */
export function paramValid(def: DistParamDef, v: number): boolean {
  if (!Number.isFinite(v)) return false;
  if (def.min !== undefined && v <= def.min) return false;
  if (def.max !== undefined && v >= def.max) return false;
  if (def.minIn !== undefined && v < def.minIn) return false;
  if (def.maxIn !== undefined && v > def.maxIn) return false;
  return true;
}

export interface StepCtx {
  mode: ProbMode;
  a: number;
  b: number;
  p: number;
  result: number;
  params: Record<string, number>;
  d: number;
}

export interface ContinuousConfig {
  key: string;
  fileBase: string;
  params: DistParamDef[];
  sampleParams: Record<string, number>;
  sampleMode: ProbMode;
  sampleA: number;
  sampleB: number;
  sampleP: number;
  pdf: (x: number, p: Record<string, number>) => number;
  cdf: (x: number, p: Record<string, number>) => number;
  quantile: (q: number, p: Record<string, number>) => number;
  range: (p: Record<string, number>) => [number, number];
  stats: (p: Record<string, number>, d: number) => { label: string; value: string }[];
  steps: (ctx: StepCtx) => ReactNode[];
  /** Optional second curve for comparison (e.g. standard normal over a t curve). */
  overlay?: { label: string; color: string; pdf: (x: number, p: Record<string, number>) => number };
  /** Note shown under the result (e.g. memoryless property). */
  note?: string;
}

export interface DiscreteConfig {
  key: string;
  fileBase: string;
  params: DistParamDef[];
  sampleParams: Record<string, number>;
  sampleK: number;
  pmf: (k: number, p: Record<string, number>) => number;
  cdf: (k: number, p: Record<string, number>) => number;
  kMax: (p: Record<string, number>) => number;
  stats: (p: Record<string, number>, d: number) => { label: string; value: string }[];
  steps: (ctx: { mode: "exact" | "le" | "ge" | "between"; k: number; a: number; b: number; result: number; params: Record<string, number>; d: number }) => ReactNode[];
  note?: string;
}

export function ParamField({
  def,
  value,
  onChange,
}: {
  def: DistParamDef;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className={labelCls}>
        {def.label}
        {def.hint ? <span className="normal-case tracking-normal text-slate-500"> — {def.hint}</span> : null}
      </span>
      <input
        className={inputCls}
        type="number"
        step={def.step ?? 0.1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

/* ------------------------------------------------------------------ curve helpers */

const CHART_W = 720;
const CHART_H = 420;
const MARGIN = { top: 18, right: 18, bottom: 52, left: 60 };

function linePath(pts: { x: number; y: number }[], x: (v: number) => number, y: (v: number) => number): string {
  return pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${x(pt.x).toFixed(1)} ${y(pt.y).toFixed(1)}`).join(" ");
}

function areaPath(
  pts: { x: number; y: number }[],
  from: number,
  to: number,
  x: (v: number) => number,
  y: (v: number) => number,
  baseY: number,
): string {
  const inside = pts.filter((pt) => pt.x >= from && pt.x <= to);
  if (!inside.length) return "";
  const start = `M ${x(inside[0].x).toFixed(1)} ${baseY.toFixed(1)}`;
  const line = inside.map((pt) => `L ${x(pt.x).toFixed(1)} ${y(pt.y).toFixed(1)}`).join(" ");
  return `${start} ${line} L ${x(inside[inside.length - 1].x).toFixed(1)} ${baseY.toFixed(1)} Z`;
}

/* ------------------------------------------------------------------ continuous tool */

export function ContinuousDistTool({ config }: { config: ContinuousConfig }) {
  const [paramText, setParamText] = useState<Record<string, string>>(() =>
    Object.fromEntries(config.params.map((p) => [p.key, String(p.def)])),
  );
  const [mode, setMode] = useState<ProbMode>(config.sampleMode);
  const [aText, setAText] = useState(String(config.sampleA));
  const [bText, setBText] = useState(String(config.sampleB));
  const [pText, setPText] = useState(String(config.sampleP));
  const [settings, setSettings] = useState<ChartSettings>({
    ...DEFAULT_SETTINGS,
    title: "",
    xTitle: "x",
    yTitle: "Density",
  });
  const [decimals, setDecimals] = useState(4);
  const tip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const refs = useChartRefs();

  const params = useMemo(() => {
    const out: Record<string, number> = {};
    for (const def of config.params) out[def.key] = Number(paramText[def.key]);
    return out;
  }, [config, paramText]);
  const paramsValid = useMemo(
    () => config.params.every((def) => paramValid(def, params[def.key])),
    [config, params],
  );
  const a = Number(aText);
  const b = Number(bText);
  const p = Number(pText);

  const result = useMemo(() => {
    if (!paramsValid) return null;
    try {
      if (mode === "lt") return Number.isFinite(a) ? config.cdf(a, params) : null;
      if (mode === "gt") return Number.isFinite(a) ? 1 - config.cdf(a, params) : null;
      if (mode === "between") {
        if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return null;
        return config.cdf(b, params) - config.cdf(a, params);
      }
      if (!(p > 0 && p < 1)) return null;
      return config.quantile(p, params);
    } catch {
      return null;
    }
  }, [config, params, paramsValid, mode, a, b, p]);

  const curve = useMemo(() => {
    if (!paramsValid) return null;
    const [lo, hi] = config.range(params);
    const N = 240;
    const pts: { x: number; y: number }[] = [];
    let yMax = 0;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      let y = 0;
      try {
        y = config.pdf(x, params);
      } catch {
        y = 0;
      }
      if (!Number.isFinite(y) || y < 0) y = 0;
      pts.push({ x, y });
      if (y > yMax) yMax = y;
    }
    const overlayPts = config.overlay
      ? pts.map((pt) => ({ x: pt.x, y: config.overlay!.pdf(pt.x, params) }))
      : null;
    return { pts, overlayPts, lo, hi, yMax: Math.max(yMax, 1e-6) };
  }, [config, params, paramsValid]);

  const shade: { from: number; to: number }[] = useMemo(() => {
    if (result === null || !curve) return [];
    if (mode === "lt") return [{ from: curve.lo, to: a }];
    if (mode === "gt") return [{ from: a, to: curve.hi }];
    if (mode === "between") return [{ from: a, to: b }];
    return [{ from: curve.lo, to: result }];
  }, [mode, result, curve, a, b]);

  const resultLabel =
    mode === "lt" ? `P(X < ${fmt(a, decimals)})`
    : mode === "gt" ? `P(X > ${fmt(a, decimals)})`
    : mode === "between" ? `P(${fmt(a, decimals)} < X < ${fmt(b, decimals)})`
    : `x with P(X ≤ x) = ${fmt(p, decimals)}`;

  const palette = paletteFor(settings);
  const keyLines = [
    `${resultLabel} = ${result === null ? "—" : fmt(result, decimals)}`,
    ...config.stats(params, decimals).map((s) => `${s.label}: ${s.value}`),
  ];

  return (
    <div className="space-y-6">
      <Card title="Parameters">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {config.params.map((def) => (
            <ParamField
              key={def.key}
              def={def}
              value={paramText[def.key]}
              onChange={(v) => setParamText((prev) => ({ ...prev, [def.key]: v }))}
            />
          ))}
        </div>
        {!paramsValid ? (
          <p className="mt-3 text-sm text-rose-300">
            Check the parameters — every value must be a number inside its allowed range (see the hints under each field).
          </p>
        ) : null}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>What to calculate</span>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
              value={mode}
              onChange={(e) => setMode(e.target.value as ProbMode)}
            >
              <option value="lt">Probability P(X &lt; a)</option>
              <option value="gt">Probability P(X &gt; a)</option>
              <option value="between">Probability P(a &lt; X &lt; b)</option>
              <option value="quantile">Quantile — x where P(X ≤ x) = p</option>
            </select>
          </label>
          {mode === "quantile" ? (
            <label className="block">
              <span className={labelCls}>Probability p (between 0 and 1)</span>
              <input className={inputCls} type="number" step="0.01" min="0" max="1" value={pText} onChange={(e) => setPText(e.target.value)} />
            </label>
          ) : (
            <label className="block">
              <span className={labelCls}>Value a</span>
              <input className={inputCls} type="number" step="0.1" value={aText} onChange={(e) => setAText(e.target.value)} />
            </label>
          )}
          {mode === "between" ? (
            <label className="block">
              <span className={labelCls}>Value b (above a)</span>
              <input className={inputCls} type="number" step="0.1" value={bText} onChange={(e) => setBText(e.target.value)} />
            </label>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnGhost}
            onClick={() => {
              setParamText(Object.fromEntries(config.params.map((d) => [d.key, String(config.sampleParams[d.key] ?? d.def)])));
              setMode(config.sampleMode);
              setAText(String(config.sampleA));
              setBText(String(config.sampleB));
              setPText(String(config.sampleP));
            }}
          >
            Load sample values
          </button>
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>

      {result !== null && curve ? (
        <Card title="Result">
          <StatGrid
            rows={[
              { label: resultLabel, value: fmt(result, decimals) },
              ...config.stats(params, decimals),
            ]}
          />
          <Steps
            title="Step by step"
            items={config.steps({ mode, a, b, p, result, params, d: decimals })}
          />
          {config.note ? <p className="mt-3 text-sm leading-relaxed text-slate-400">{config.note}</p> : null}
          <div className="mt-6">
            <ChartSettingsPanel settings={settings} onChange={setSettings} />
          </div>
          <div className="mt-4">
            <ChartWrap
              exportRef={refs.exportRef}
              palette={palette}
              title={settings.title || config.key}
              subtitle={settings.subtitle}
              legend={
                config.overlay && settings.showLegend ? (
                  <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: palette.text }}>
                      <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#22d3ee" }} /> This distribution
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: palette.text }}>
                      <span className="inline-block h-3 w-3 rounded-sm" style={{ background: config.overlay.color }} /> {config.overlay.label}
                    </span>
                  </div>
                ) : undefined
              }
            >
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={CHART_W}
                  height={CHART_H}
                  margin={MARGIN}
                  xMin={curve.lo}
                  xMax={curve.hi}
                  yMin={0}
                  yMax={curve.yMax * 1.08}
                  xTitle={settings.xTitle}
                  yTitle={settings.yTitle}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  svgRef={refs.svgRef}
                  onBackgroundClick={() => tip.clearPin()}
                >
                  {(x, y) => (
                    <g>
                      {shade.map((s, i) => (
                        <path
                          key={i}
                          d={areaPath(curve.pts, s.from, s.to, x, y, y(0))}
                          fill="#22d3ee"
                          opacity={0.35}
                        />
                      ))}
                      {curve.overlayPts ? (
                        <path d={linePath(curve.overlayPts, x, y)} fill="none" stroke={config.overlay!.color} strokeWidth={2} strokeDasharray="6 4" />
                      ) : null}
                      <path d={linePath(curve.pts, x, y)} fill="none" stroke="#22d3ee" strokeWidth={2.5} />
                      <rect
                        x={MARGIN.left}
                        y={MARGIN.top}
                        width={CHART_W - MARGIN.left - MARGIN.right}
                        height={CHART_H - MARGIN.top - MARGIN.bottom}
                        fill="transparent"
                        onMouseMove={(e) => {
                          const rect = refs.svgRef.current?.getBoundingClientRect();
                          if (!rect) return;
                          const scale = CHART_W / rect.width;
                          const vx = (e.clientX - rect.left) * scale;
                          const dx = curve.lo + ((vx - MARGIN.left) / (CHART_W - MARGIN.left - MARGIN.right)) * (curve.hi - curve.lo);
                          if (dx < curve.lo || dx > curve.hi) {
                            tip.setHover(null);
                            return;
                          }
                          const pos = relPos(e);
                          let nearest = curve.pts[0];
                          for (const pt of curve.pts) if (Math.abs(pt.x - dx) < Math.abs(nearest.x - dx)) nearest = pt;
                          tip.setHover({
                            x: pos.x,
                            y: pos.y,
                            title: `x = ${fmt(nearest.x, decimals)}`,
                            lines: [
                              { label: "Density f(x)", value: fmt(nearest.y, decimals) },
                              { label: "P(X ≤ x)", value: fmt(config.cdf(nearest.x, params), decimals) },
                            ],
                          });
                        }}
                        onMouseLeave={() => tip.setHover(null)}
                        onClick={(e) => {
                          const rect = refs.svgRef.current?.getBoundingClientRect();
                          if (!rect) return;
                          const scale = CHART_W / rect.width;
                          const vx = (e.clientX - rect.left) * scale;
                          const dx = curve.lo + ((vx - MARGIN.left) / (CHART_W - MARGIN.left - MARGIN.right)) * (curve.hi - curve.lo);
                          if (dx < curve.lo || dx > curve.hi) return;
                          const pos = relPos(e);
                          let nearest = curve.pts[0];
                          for (const pt of curve.pts) if (Math.abs(pt.x - dx) < Math.abs(nearest.x - dx)) nearest = pt;
                          tip.setPinned({
                            x: pos.x,
                            y: pos.y,
                            title: `x = ${fmt(nearest.x, decimals)}`,
                            lines: [
                              { label: "Density f(x)", value: fmt(nearest.y, decimals) },
                              { label: "P(X ≤ x)", value: fmt(config.cdf(nearest.x, params), decimals) },
                            ],
                          });
                        }}
                      />
                    </g>
                  )}
                </CartesianFrame>
                {tip.effective ? <ChartTooltip info={tip.effective} width={CHART_W} /> : null}
              </div>
            </ChartWrap>
            <div className="mt-3">
              <ChartExports
                exportRef={refs.exportRef}
                svgRef={refs.svgRef}
                fileBase={config.fileBase}
                title={settings.title || config.key}
                subtitle={settings.subtitle}
                keyLines={keyLines}
                assignment={settings.assignment}
              />
            </div>
          </div>
        </Card>
      ) : (
        <Card title="Result">
          <p className="text-sm text-slate-400">Enter valid parameters and values above to see the result and the curve.</p>
        </Card>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ discrete tool */

export function DiscreteDistTool({ config }: { config: DiscreteConfig }) {
  const [paramText, setParamText] = useState<Record<string, string>>(() =>
    Object.fromEntries(config.params.map((p) => [p.key, String(p.def)])),
  );
  const [mode, setMode] = useState<"exact" | "le" | "ge" | "between">(config.sampleK !== undefined ? "exact" : "exact");
  const [kText, setKText] = useState(String(config.sampleK));
  const [aText, setAText] = useState("0");
  const [bText, setBText] = useState("2");
  const [settings, setSettings] = useState<ChartSettings>({
    ...DEFAULT_SETTINGS,
    title: "",
    xTitle: "k",
    yTitle: "P(X = k)",
  });
  const [decimals, setDecimals] = useState(4);
  const tip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const refs = useChartRefs();

  const params = useMemo(() => {
    const out: Record<string, number> = {};
    for (const def of config.params) out[def.key] = Number(paramText[def.key]);
    return out;
  }, [config, paramText]);
  const paramsValid = useMemo(
    () => config.params.every((def) => paramValid(def, params[def.key])),
    [config, params],
  );
  const k = Number(kText);
  const a = Number(aText);
  const b = Number(bText);

  const result = useMemo(() => {
    if (!paramsValid) return null;
    try {
      if (mode === "exact") return Number.isInteger(k) && k >= 0 ? config.pmf(k, params) : null;
      if (mode === "le") return Number.isInteger(k) && k >= 0 ? config.cdf(k, params) : null;
      if (mode === "ge") return Number.isInteger(k) && k >= 0 ? 1 - config.cdf(k - 1, params) : null;
      if (!Number.isInteger(a) || !Number.isInteger(b) || b < a || a < 0) return null;
      return config.cdf(b, params) - config.cdf(a - 1, params);
    } catch {
      return null;
    }
  }, [config, params, paramsValid, mode, k, a, b]);

  const bars = useMemo(() => {
    if (!paramsValid) return null;
    const kmax = config.kMax(params);
    const out: { k: number; pmf: number; cdf: number }[] = [];
    let yMax = 0;
    for (let kk = 0; kk <= kmax; kk++) {
      const pmf = config.pmf(kk, params);
      out.push({ k: kk, pmf, cdf: config.cdf(kk, params) });
      if (pmf > yMax) yMax = pmf;
    }
    return { bars: out, yMax: Math.max(yMax, 1e-6) };
  }, [config, params, paramsValid]);

  const resultLabel =
    mode === "exact" ? `P(X = ${k})`
    : mode === "le" ? `P(X ≤ ${k})`
    : mode === "ge" ? `P(X ≥ ${k})`
    : `P(${a} ≤ X ≤ ${b})`;

  const palette = paletteFor(settings);
  const keyLines = [
    `${resultLabel} = ${result === null ? "—" : fmt(result, decimals)}`,
    ...config.stats(params, decimals).map((s) => `${s.label}: ${s.value}`),
  ];

  return (
    <div className="space-y-6">
      <Card title="Parameters">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {config.params.map((def) => (
            <ParamField
              key={def.key}
              def={def}
              value={paramText[def.key]}
              onChange={(v) => setParamText((prev) => ({ ...prev, [def.key]: v }))}
            />
          ))}
        </div>
        {!paramsValid ? (
          <p className="mt-3 text-sm text-rose-300">Check the parameters — every value must be a number inside its allowed range (see the hints under each field).</p>
        ) : null}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>What to calculate</span>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
              value={mode}
              onChange={(e) => setMode(e.target.value as "exact" | "le" | "ge" | "between")}
            >
              <option value="exact">Exact P(X = k)</option>
              <option value="le">Cumulative P(X ≤ k)</option>
              <option value="ge">At least P(X ≥ k)</option>
              <option value="between">Between P(a ≤ X ≤ b)</option>
            </select>
          </label>
          {mode === "between" ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelCls}>a (whole number)</span>
                <input className={inputCls} type="number" step="1" value={aText} onChange={(e) => setAText(e.target.value)} />
              </label>
              <label className="block">
                <span className={labelCls}>b (whole number)</span>
                <input className={inputCls} type="number" step="1" value={bText} onChange={(e) => setBText(e.target.value)} />
              </label>
            </div>
          ) : (
            <label className="block">
              <span className={labelCls}>k (whole number)</span>
              <input className={inputCls} type="number" step="1" value={kText} onChange={(e) => setKText(e.target.value)} />
            </label>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnGhost}
            onClick={() => {
              setParamText(Object.fromEntries(config.params.map((d) => [d.key, String(config.sampleParams[d.key] ?? d.def)])));
              setKText(String(config.sampleK));
            }}
          >
            Load sample values
          </button>
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>

      {result !== null && bars ? (
        <Card title="Result">
          <StatGrid
            rows={[
              { label: resultLabel, value: fmt(result, decimals) },
              ...config.stats(params, decimals),
            ]}
          />
          <Steps
            title="Step by step"
            items={config.steps({ mode, k, a, b, result, params, d: decimals })}
          />
          {config.note ? <p className="mt-3 text-sm leading-relaxed text-slate-400">{config.note}</p> : null}
          <div className="mt-6">
            <ChartSettingsPanel settings={settings} onChange={setSettings} />
          </div>
          <div className="mt-4">
            <ChartWrap exportRef={refs.exportRef} palette={palette} title={settings.title || config.key} subtitle={settings.subtitle}>
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={CHART_W}
                  height={CHART_H}
                  margin={MARGIN}
                  xMin={-0.6}
                  xMax={bars.bars.length - 0.4}
                  yMin={0}
                  yMax={bars.yMax * 1.12}
                  xTitle={settings.xTitle}
                  yTitle={settings.yTitle}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  svgRef={refs.svgRef}
                  xTicks={bars.bars.map((bar) => ({ value: bar.k, label: String(bar.k) }))}
                  onBackgroundClick={() => tip.clearPin()}
                >
                  {(x, y) => (
                    <g>
                      {bars.bars.map((bar) => {
                        const bw = (x(1) - x(0)) * 0.7;
                        return (
                          <rect
                            key={bar.k}
                            x={x(bar.k) - bw / 2}
                            y={y(bar.pmf)}
                            width={bw}
                            height={y(0) - y(bar.pmf)}
                            fill="#22d3ee"
                            opacity={0.85}
                            rx={2}
                            onMouseMove={(e) => {
                              const pos = relPos(e);
                              tip.setHover({
                                x: pos.x,
                                y: pos.y,
                                title: `k = ${bar.k}`,
                                lines: [
                                  { label: "P(X = k)", value: fmt(bar.pmf, decimals) },
                                  { label: "P(X ≤ k)", value: fmt(bar.cdf, decimals) },
                                ],
                              });
                            }}
                            onMouseLeave={() => tip.setHover(null)}
                            onClick={(e) => {
                              const pos = relPos(e);
                              tip.setPinned({
                                x: pos.x,
                                y: pos.y,
                                title: `k = ${bar.k}`,
                                lines: [
                                  { label: "P(X = k)", value: fmt(bar.pmf, decimals) },
                                  { label: "P(X ≤ k)", value: fmt(bar.cdf, decimals) },
                                ],
                              });
                            }}
                          />
                        );
                      })}
                    </g>
                  )}
                </CartesianFrame>
                {tip.effective ? <ChartTooltip info={tip.effective} width={CHART_W} /> : null}
              </div>
            </ChartWrap>
            <div className="mt-3">
              <ChartExports
                exportRef={refs.exportRef}
                svgRef={refs.svgRef}
                fileBase={config.fileBase}
                title={settings.title || config.key}
                subtitle={settings.subtitle}
                keyLines={keyLines}
                assignment={settings.assignment}
              />
            </div>
          </div>
        </Card>
      ) : (
        <Card title="Result">
          <p className="text-sm text-slate-400">Enter valid parameters and a whole-number k above to see the result and the chart.</p>
        </Card>
      )}
    </div>
  );
}
