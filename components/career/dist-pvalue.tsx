"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { fmt } from "@/lib/stats-basics";
import {
  chiSqCdf, chiSqPdf, chiSqQuantile, fCdf, fPdf, fQuantile,
  normalCdf, normalPdf, normalQuantile, tCdf, tPdf, tQuantile,
} from "@/lib/distributions";
import { Card, btnGhost, inputCls, labelCls } from "./ui";
import { DecimalsControl, StatGrid, Steps } from "./stats-shared";
import {
  CartesianFrame, ChartExports, ChartSettings, ChartSettingsPanel, ChartTooltip,
  ChartWrap, DEFAULT_SETTINGS, paletteFor, useChartRefs, useChartTooltip, useTipAnchor,
} from "./charts-shared";
import { ContinuousDistTool, DiscreteDistTool } from "./dist-shared";
import { CONTINUOUS_CONFIGS } from "./dist-continuous";
import { DISCRETE_CONFIGS } from "./dist-discrete";

const CHART_W = 720;
const CHART_H = 420;
const MARGIN = { top: 18, right: 18, bottom: 52, left: 60 };

type PDist = "z" | "t" | "chisq" | "f";
type Tail = "two" | "left" | "right";

interface DistSpec {
  label: string;
  pdf: (x: number, d: Record<string, number>) => number;
  cdf: (x: number, d: Record<string, number>) => number;
  quantile: (q: number, d: Record<string, number>) => number;
  range: (d: Record<string, number>) => [number, number];
  dfFields: { key: string; label: string; def: number }[];
}

const SPECS: Record<PDist, DistSpec> = {
  z: {
    label: "Standard normal (z)",
    pdf: (x) => normalPdf(x),
    cdf: (x) => normalCdf(x),
    quantile: (q) => normalQuantile(q),
    range: () => [-4, 4],
    dfFields: [],
  },
  t: {
    label: "Student's t",
    pdf: (x, d) => tPdf(x, d.df),
    cdf: (x, d) => tCdf(x, d.df),
    quantile: (q, d) => tQuantile(q, d.df),
    range: (d) => [tQuantile(0.001, d.df), tQuantile(0.999, d.df)],
    dfFields: [{ key: "df", label: "Degrees of freedom", def: 10 }],
  },
  chisq: {
    label: "Chi-squared",
    pdf: (x, d) => chiSqPdf(x, d.df),
    cdf: (x, d) => chiSqCdf(x, d.df),
    quantile: (q, d) => chiSqQuantile(q, d.df),
    range: (d) => [0, chiSqQuantile(0.999, d.df)],
    dfFields: [{ key: "df", label: "Degrees of freedom", def: 5 }],
  },
  f: {
    label: "F",
    pdf: (x, d) => fPdf(x, d.df1, d.df2),
    cdf: (x, d) => fCdf(x, d.df1, d.df2),
    quantile: (q, d) => fQuantile(q, d.df1, d.df2),
    range: (d) => [0, fQuantile(0.999, d.df1, d.df2)],
    dfFields: [
      { key: "df1", label: "Numerator df", def: 5 },
      { key: "df2", label: "Denominator df", def: 10 },
    ],
  },
};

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

export function PValueCalculator() {
  const [dist, setDist] = useState<PDist>("z");
  const [statText, setStatText] = useState("1.96");
  const [dfText, setDfText] = useState<Record<string, string>>({ df: "10", df1: "5", df2: "10" });
  const [tail, setTail] = useState<Tail>("two");
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "", xTitle: "Test statistic", yTitle: "Density" });
  const [decimals, setDecimals] = useState(4);
  const tip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const refs = useChartRefs();

  const spec = SPECS[dist];
  const stat = Number(statText);
  const dfs = useMemo(() => {
    const out: Record<string, number> = {};
    for (const f of spec.dfFields) out[f.key] = Number(dfText[f.key]);
    return out;
  }, [spec, dfText]);
  const dfsValid = spec.dfFields.every((f) => Number.isFinite(dfs[f.key]) && dfs[f.key] > 0);

  const pValue = useMemo(() => {
    if (!Number.isFinite(stat) || !dfsValid) return null;
    try {
      const F = spec.cdf(stat, dfs);
      if (tail === "left") return F;
      if (tail === "right") return 1 - F;
      return 2 * Math.min(F, 1 - F);
    } catch {
      return null;
    }
  }, [spec, stat, dfs, dfsValid, tail]);

  const curve = useMemo(() => {
    if (!dfsValid) return null;
    const [lo, hi] = spec.range(dfs);
    const N = 240;
    const pts: { x: number; y: number }[] = [];
    let yMax = 0;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      let y = 0;
      try {
        y = spec.pdf(x, dfs);
      } catch {
        y = 0;
      }
      if (!Number.isFinite(y) || y < 0) y = 0;
      pts.push({ x, y });
      if (y > yMax) yMax = y;
    }
    return { pts, lo, hi, yMax: Math.max(yMax, 1e-6) };
  }, [spec, dfs, dfsValid]);

  const shade = useMemo(() => {
    if (!curve || pValue === null) return [];
    const F = spec.cdf(stat, dfs);
    if (tail === "left") return [{ from: curve.lo, to: stat }];
    if (tail === "right") return [{ from: stat, to: curve.hi }];
    // Two-tailed: shade both tails whose probabilities sum to p.
    if (dist === "z" || dist === "t") {
      return [
        { from: curve.lo, to: -Math.abs(stat) },
        { from: Math.abs(stat), to: curve.hi },
      ];
    }
    if (F <= 0.5) {
      const qHi = spec.quantile(1 - F, dfs);
      return [
        { from: curve.lo, to: stat },
        { from: qHi, to: curve.hi },
      ];
    }
    const qLo = spec.quantile(1 - F, dfs);
    return [
      { from: curve.lo, to: qLo },
      { from: stat, to: curve.hi },
    ];
  }, [curve, pValue, spec, stat, dfs, tail, dist]);

  const palette = paletteFor(settings);
  const tailLabel = tail === "two" ? "two-tailed" : tail === "left" ? "left-tailed" : "right-tailed";

  const hoverPoint = (clientX: number, clientY: number) => {
    const rect = refs.svgRef.current?.getBoundingClientRect();
    if (!rect || !curve) return null;
    const scale = CHART_W / rect.width;
    const vx = (clientX - rect.left) * scale;
    const dx = curve.lo + ((vx - MARGIN.left) / (CHART_W - MARGIN.left - MARGIN.right)) * (curve.hi - curve.lo);
    if (dx < curve.lo || dx > curve.hi) return null;
    let nearest = curve.pts[0];
    for (const pt of curve.pts) if (Math.abs(pt.x - dx) < Math.abs(nearest.x - dx)) nearest = pt;
    return { nearest, pos: relPos({ clientX, clientY }) };
  };

  return (
    <div className="space-y-6">
      <Card title="Test statistic">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className={labelCls}>Distribution</span>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
              value={dist}
              onChange={(e) => setDist(e.target.value as PDist)}
            >
              <option value="z">Standard normal (z)</option>
              <option value="t">Student&apos;s t</option>
              <option value="chisq">Chi-squared</option>
              <option value="f">F</option>
            </select>
          </label>
          <label className="block">
            <span className={labelCls}>Test statistic</span>
            <input className={inputCls} type="number" step="0.1" value={statText} onChange={(e) => setStatText(e.target.value)} />
          </label>
          <label className="block">
            <span className={labelCls}>Tail</span>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
              value={tail}
              onChange={(e) => setTail(e.target.value as Tail)}
            >
              <option value="two">Two-tailed</option>
              <option value="left">Left-tailed (P ≤ statistic)</option>
              <option value="right">Right-tailed (P ≥ statistic)</option>
            </select>
          </label>
          {spec.dfFields.map((f) => (
            <label key={f.key} className="block">
              <span className={labelCls}>{f.label}</span>
              <input
                className={inputCls}
                type="number"
                step="1"
                value={dfText[f.key]}
                onChange={(e) => setDfText((prev) => ({ ...prev, [f.key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => { setStatText("1.96"); setDist("z"); setTail("two"); }}>
            Load sample: z = 1.96, two-tailed
          </button>
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>

      {pValue !== null && curve ? (
        <Card title="Result">
          <StatGrid
            rows={[
              { label: `p-value (${tailLabel})`, value: fmt(pValue, decimals) },
              { label: "Significant at α = 0.05?", value: pValue < 0.05 ? "Yes — reject the null at 5%" : "No — not significant at 5%" },
              { label: "Significant at α = 0.01?", value: pValue < 0.01 ? "Yes — reject the null at 1%" : "No — not significant at 1%" },
            ]}
          />
          <Steps
            title="Step by step"
            items={[
              <>The p-value is the probability of a test statistic at least this extreme if the null hypothesis were true.</>,
              tail === "two" ? (
                <>Two-tailed: p = 2 × min(F({fmt(stat, decimals)}), 1 − F({fmt(stat, decimals)})) = {fmt(pValue, decimals)}.</>
              ) : tail === "left" ? (
                <>Left-tailed: p = F({fmt(stat, decimals)}) = {fmt(pValue, decimals)}.</>
              ) : (
                <>Right-tailed: p = 1 − F({fmt(stat, decimals)}) = {fmt(pValue, decimals)}.</>
              ),
              <>The shaded area on the curve is the p-value — the probability in the tail(s).</>,
              pValue < 0.05
                ? <>Because p &lt; 0.05, the result is statistically significant at the 5% level — but significance is not proof, and it says nothing about the size of the effect.</>
                : <>Because p ≥ 0.05, the result is not statistically significant at the 5% level. That is not proof of no effect — only that this test did not detect one.</>,
            ]}
          />
          <div className="mt-6">
            <ChartSettingsPanel settings={settings} onChange={setSettings} />
          </div>
          <div className="mt-4">
            <ChartWrap exportRef={refs.exportRef} palette={palette} title={settings.title || "p-value"} subtitle={settings.subtitle}>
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
                        <path key={i} d={areaPath(curve.pts, s.from, s.to, x, y, y(0))} fill="#f87171" opacity={0.45} />
                      ))}
                      <path d={linePath(curve.pts, x, y)} fill="none" stroke="#22d3ee" strokeWidth={2.5} />
                      <rect
                        x={MARGIN.left}
                        y={MARGIN.top}
                        width={CHART_W - MARGIN.left - MARGIN.right}
                        height={CHART_H - MARGIN.top - MARGIN.bottom}
                        fill="transparent"
                        onMouseMove={(e) => {
                          const hit = hoverPoint(e.clientX, e.clientY);
                          if (!hit) {
                            tip.setHover(null);
                            return;
                          }
                          tip.setHover({
                            x: hit.pos.x,
                            y: hit.pos.y,
                            title: `x = ${fmt(hit.nearest.x, decimals)}`,
                            lines: [
                              { label: "Density f(x)", value: fmt(hit.nearest.y, decimals) },
                              { label: "P(X ≤ x)", value: fmt(spec.cdf(hit.nearest.x, dfs), decimals) },
                            ],
                          });
                        }}
                        onMouseLeave={() => tip.setHover(null)}
                        onClick={(e) => {
                          const hit = hoverPoint(e.clientX, e.clientY);
                          if (!hit) return;
                          tip.setPinned({
                            x: hit.pos.x,
                            y: hit.pos.y,
                            title: `x = ${fmt(hit.nearest.x, decimals)}`,
                            lines: [
                              { label: "Density f(x)", value: fmt(hit.nearest.y, decimals) },
                              { label: "P(X ≤ x)", value: fmt(spec.cdf(hit.nearest.x, dfs), decimals) },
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
                fileBase="p-value"
                title={settings.title || "p-value"}
                subtitle={settings.subtitle}
                keyLines={[`p-value (${tailLabel}) = ${fmt(pValue, decimals)}`, `Test statistic = ${fmt(stat, decimals)} (${spec.label})`]}
                assignment={settings.assignment}
              />
            </div>
          </div>
        </Card>
      ) : (
        <Card title="Result">
          <p className="text-sm text-slate-400">Enter a valid test statistic and degrees of freedom above to see the p-value.</p>
        </Card>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ hub */

const HUB_LINKS: { key: string; href: string; label: string }[] = [
  { key: "normal", href: "/tools/normal-distribution", label: "Normal Distribution" },
  { key: "binomial", href: "/tools/binomial-distribution", label: "Binomial Distribution" },
  { key: "t", href: "/tools/t-distribution", label: "t Distribution" },
  { key: "chi-squared", href: "/tools/chi-squared-distribution", label: "Chi-Squared Distribution" },
  { key: "f", href: "/tools/f-distribution", label: "F Distribution" },
  { key: "poisson", href: "/tools/poisson-distribution", label: "Poisson Distribution" },
  { key: "weibull", href: "/tools/weibull-distribution", label: "Weibull Distribution" },
  { key: "exponential", href: "/tools/exponential-distribution", label: "Exponential Distribution" },
];

export function DistributionsHub() {
  const [selected, setSelected] = useState("normal");
  const continuous = CONTINUOUS_CONFIGS[selected];
  const discrete = continuous ? undefined : DISCRETE_CONFIGS[selected];
  return (
    <div className="space-y-6">
      <Card title="Choose a distribution">
        <label className="block">
          <span className={labelCls}>Distribution</span>
          <select
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            {HUB_LINKS.map((l) => (
              <option key={l.key} value={l.key}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {HUB_LINKS.map((l) => (
            <Link key={l.key} href={l.href} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-accent/50 hover:text-accent">
              {l.label} →
            </Link>
          ))}
        </div>
      </Card>
      {continuous ? <ContinuousDistTool config={continuous} /> : null}
      {discrete ? <DiscreteDistTool config={discrete} /> : null}
    </div>
  );
}
