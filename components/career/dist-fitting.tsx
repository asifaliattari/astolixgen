"use client";

import { useMemo, useState } from "react";
import { fmt, mean, parseNumbers } from "@/lib/stats-basics";
import {
  expPdf, fitDistributions, lognormalPdf, normalPdf, poissonPmf,
} from "@/lib/distributions";
import { Card } from "./ui";
import { DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import {
  CartesianFrame, ChartExports, ChartSettings, ChartSettingsPanel, ChartTooltip,
  ChartWrap, DEFAULT_SETTINGS, paletteFor, useChartRefs, useChartTooltip, useTipAnchor,
} from "./charts-shared";

const CHART_W = 720;
const CHART_H = 380;
const MARGIN = { top: 18, right: 18, bottom: 52, left: 60 };

const SAMPLE =
  "12.4, 15.1, 9.8, 14.2, 11.7, 13.5, 10.9, 16.3, 12.8, 14.9, 11.2, 13.1, 15.6, 10.4, 12.1, 14.7, 13.9, 11.5, 12.6, 15.2, 9.6, 13.3, 14.1, 12.9, 11.8, 13.7, 10.7, 14.5, 12.3, 15.0";

export function DistributionFitting() {
  const [text, setText] = useState(SAMPLE);
  const [decimals, setDecimals] = useState(4);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Data vs best fit", xTitle: "Value", yTitle: "Count" });
  const tip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const refs = useChartRefs();

  const parsed = useMemo(() => parseNumbers(text), [text]);
  const values = parsed.values;
  const fit = useMemo(() => (values.length >= 2 ? fitDistributions(values) : null), [values]);

  const hist = useMemo(() => {
    if (!fit || values.length < 2) return null;
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    if (hi === lo) return null;
    const bins = Math.min(15, Math.max(5, Math.ceil(Math.log2(values.length)) + 1));
    const w = (hi - lo) / bins;
    const counts = new Array<number>(bins).fill(0);
    for (const v of values) {
      const i = Math.min(bins - 1, Math.floor((v - lo) / w));
      counts[i]++;
    }
    return { lo, hi, bins, w, counts, maxCount: Math.max(...counts) };
  }, [fit, values]);

  const overlay = useMemo(() => {
    if (!fit?.best || !hist) return null;
    const best = fit.best;
    const scale = values.length * hist.w;
    let fn: ((x: number) => number) | null = null;
    if (best.name === "Normal") fn = (x) => normalPdf(x, best.params[0].value, best.params[1].value) * scale;
    else if (best.name === "Exponential") fn = (x) => expPdf(x, best.params[0].value) * scale;
    else if (best.name === "Lognormal") fn = (x) => lognormalPdf(x, best.params[0].value, best.params[1].value) * scale;
    if (!fn) return null; // Poisson is discrete — shown as dots instead
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = hist.lo + ((hist.hi - hist.lo) * i) / 200;
      pts.push({ x, y: fn(x) });
    }
    return { pts, name: best.name };
  }, [fit, hist, values.length]);

  const poissonDots = useMemo(() => {
    if (!fit?.best || fit.best.name !== "Poisson" || !hist) return null;
    const lam = fit.best.params[0].value;
    const dots: { x: number; y: number }[] = [];
    for (let k = Math.max(0, Math.floor(hist.lo)); k <= Math.ceil(hist.hi); k++) {
      dots.push({ x: k, y: values.length * poissonPmf(k, lam) });
    }
    return dots;
  }, [fit, hist, values.length]);

  const ranked = useMemo(() => {
    if (!fit) return [];
    return [...fit.candidates].filter((c) => !c.skipped).sort((a, b) => a.aic - b.aic);
  }, [fit]);
  const skipped = useMemo(() => (fit ? fit.candidates.filter((c) => c.skipped) : []), [fit]);

  const palette = paletteFor(settings);
  const keyLines = ranked.map(
    (c) => `${c.name}: AIC ${fmt(c.aic, 2)}, BIC ${fmt(c.bic, 2)}, KS D ${fmt(c.ksD, 4)}, p ${fmt(c.ksP, 4)}`,
  );

  return (
    <div className="space-y-6">
      <Card title="Your data">
        <NumberDataInput label="Paste your data (numbers separated by commas, spaces or new lines)" value={text} onChange={setText} sample={SAMPLE} />
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Candidates tried: <strong className="text-slate-300">Normal, Exponential, Poisson, Lognormal</strong>. A candidate is
          skipped when your data cannot fit it — for example Poisson needs whole-number counts, and Lognormal needs all values
          above 0. Parameters are fitted by maximum likelihood: the values that make your data most probable under that distribution.
        </p>
      </Card>

      {fit && ranked.length ? (
        <>
          <Card title="Which distribution fits best?">
            <p className="text-sm leading-relaxed text-slate-300">
              Best fit by AIC:{" "}
              <strong className="text-white">
                {fit.best?.name} (AIC {fmt(fit.best?.aic ?? NaN, 2)})
              </strong>{" "}
              — the lowest AIC wins. A difference of less than about 2 means the two candidates fit almost equally well; a
              difference above 10 is strong evidence.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-3">Rank</th>
                    <th className="py-2 pr-3">Distribution</th>
                    <th className="py-2 pr-3">Fitted parameters</th>
                    <th className="py-2 pr-3">Log-likelihood</th>
                    <th className="py-2 pr-3">AIC</th>
                    <th className="py-2 pr-3">BIC</th>
                    <th className="py-2 pr-3">KS D</th>
                    <th className="py-2">KS p-value</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((c, i) => (
                    <tr key={c.name} className={`border-b border-white/5 align-top ${i === 0 ? "bg-accent/5 font-semibold text-slate-100" : "text-slate-300"}`}>
                      <td className="py-2.5 pr-3">{i + 1}{i === 0 ? " ★" : ""}</td>
                      <td className="py-2.5 pr-3">{c.name}</td>
                      <td className="py-2.5 pr-3 text-slate-400">
                        {c.params.map((p) => `${p.label} = ${fmt(p.value, decimals)}`).join(", ")}
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums">{fmt(c.logLik, 2)}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{fmt(c.aic, 2)}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{fmt(c.bic, 2)}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{fmt(c.ksD, 4)}</td>
                      <td className="py-2.5 tabular-nums">{fmt(c.ksP, 4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {skipped.length ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-3 text-sm text-slate-400">
                <p className="font-semibold text-slate-200">Not tried — and why</p>
                <ul className="mt-1.5 space-y-1">
                  {skipped.map((c) => (
                    <li key={c.name}>• <strong className="text-slate-200">{c.name}:</strong> {c.skipped}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="mt-4">
              <StatGrid
                rows={[
                  { label: "Observations", value: String(fit.n) },
                  { label: "Sample mean", value: fmt(mean(values), decimals) },
                  { label: "Best fit", value: fit.best?.name ?? "—", note: "lowest AIC" },
                ]}
              />
            </div>
            <Steps
              title="How to read this"
              items={[
                <>Maximum likelihood picks the parameters that make your data most probable under each distribution — for the Normal that is the sample mean and standard deviation; for the Poisson it is the sample mean.</>,
                <>AIC = 2k − 2·ln(L) and BIC = k·ln(n) − 2·ln(L), where k is the number of parameters and L is the maximised likelihood. Both penalise extra parameters, so a more complex distribution must fit clearly better to win. Lower is better.</>,
                <>The Kolmogorov–Smirnov D is the largest gap between your data's cumulative proportions and the fitted distribution's CDF. Its p-value uses the standard asymptotic approximation — and because the parameters were estimated from the same data, treat it as a rough guide, not an exact test.</>,
                <>A good AIC rank does not prove the data came from that distribution — it only says which of the four candidates describes it best.</>,
              ]}
            />
          </Card>

          {hist ? (
            <Card title="Data against the best fit">
              <div className="mt-2">
                <ChartSettingsPanel settings={settings} onChange={setSettings} />
              </div>
              <div className="mt-4">
                <ChartWrap exportRef={refs.exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle}>
                  <div ref={containerRef} className="relative">
                    <CartesianFrame
                      width={CHART_W}
                      height={CHART_H}
                      margin={MARGIN}
                      xMin={hist.lo}
                      xMax={hist.hi}
                      yMin={0}
                      yMax={Math.max(hist.maxCount, ...(overlay ? overlay.pts.map((p) => p.y) : []), ...(poissonDots ? poissonDots.map((p) => p.y) : [])) * 1.12}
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
                          {hist.counts.map((c, i) => {
                            const x0 = hist.lo + i * hist.w;
                            const x1 = x0 + hist.w;
                            return (
                              <rect
                                key={i}
                                x={x(x0) + 1}
                                y={y(c)}
                                width={Math.max(0, x(x1) - x(x0) - 2)}
                                height={y(0) - y(c)}
                                fill="#22d3ee"
                                opacity={0.7}
                                onMouseMove={(e) => {
                                  const pos = relPos(e);
                                  tip.setHover({
                                    x: pos.x,
                                    y: pos.y,
                                    title: `${fmt(x0, decimals)} – ${fmt(x1, decimals)}`,
                                    lines: [
                                      { label: "Count", value: String(c) },
                                      { label: "Share of data", value: `${fmt((c / values.length) * 100, 1)}%` },
                                    ],
                                  });
                                }}
                                onMouseLeave={() => tip.setHover(null)}
                                onClick={(e) => {
                                  const pos = relPos(e);
                                  tip.setPinned({
                                    x: pos.x,
                                    y: pos.y,
                                    title: `${fmt(x0, decimals)} – ${fmt(x1, decimals)}`,
                                    lines: [
                                      { label: "Count", value: String(c) },
                                      { label: "Share of data", value: `${fmt((c / values.length) * 100, 1)}%` },
                                    ],
                                  });
                                }}
                              />
                            );
                          })}
                          {overlay ? (
                            <path
                              d={overlay.pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${x(pt.x).toFixed(1)} ${y(pt.y).toFixed(1)}`).join(" ")}
                              fill="none"
                              stroke="#f472b6"
                              strokeWidth={2.5}
                            />
                          ) : null}
                          {poissonDots
                            ? poissonDots.map((pt) => (
                                <circle key={pt.x} cx={x(pt.x)} cy={y(pt.y)} r={5} fill="#f472b6" stroke="#ffffff" strokeWidth={1} />
                              ))
                            : null}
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
                    fileBase="distribution-fitting"
                    title={settings.title}
                    subtitle={settings.subtitle}
                    keyLines={keyLines}
                    assignment={settings.assignment}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Bars: your data. {overlay ? `Pink curve: the best-fitting ${overlay.name} distribution, scaled to the histogram.` : ""}
                  {poissonDots ? "Pink dots: the best-fitting Poisson probabilities, scaled to the number of observations." : ""}
                </p>
              </div>
            </Card>
          ) : null}
        </>
      ) : (
        <Card title="Result">
          <p className="text-sm text-slate-400">
            {values.length < 2
              ? "Paste at least 2 numbers above to fit the distributions."
              : "No candidate could be fitted to this data — check that the values have some spread."}
          </p>
        </Card>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <DecimalsControl decimals={decimals} onChange={setDecimals} />
      </div>
    </div>
  );
}
