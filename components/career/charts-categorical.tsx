"use client";

import { useMemo, useState } from "react";
import { parseLabeledValues, fmtChart } from "@/lib/charts";
import { fmt } from "@/lib/stats-basics";
import { Card, PrivacyNote, btnGhost } from "./ui";
import { DecimalsControl, StatGrid, Steps } from "./stats-shared";
import {
  CHART_COLORS,
  CartesianFrame,
  ChartExports,
  ChartLegend,
  ChartSettingsPanel,
  ChartTooltip,
  ChartWrap,
  DEFAULT_SETTINGS,
  LabeledSeriesEditor,
  paletteFor,
  useChartRefs,
  useChartTooltip,
  useTipAnchor,
  type ChartSettings,
  type TextSeries,
} from "./charts-shared";

/* ------------------------------------------------------------------ bar chart */

const BAR_SAMPLE: TextSeries[] = [
  { name: "Class A", text: "Maths, 82\nEnglish, 74\nScience, 88\nUrdu, 79\nHistory, 71" },
  { name: "Class B", text: "Maths, 76\nEnglish, 81\nScience, 79\nUrdu, 85\nHistory, 68" },
];

export function BarChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(BAR_SAMPLE);
  const [horizontal, setHorizontal] = useState(false);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Bar Chart — Average Marks", xTitle: "Subject", yTitle: "Average marks", showValues: true });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const parsed = useMemo(
    () =>
      series.map((s, i) => ({
        name: s.name || `Series ${i + 1}`,
        color: CHART_COLORS[i % CHART_COLORS.length],
        rows: parseLabeledValues(s.text).rows,
      })),
    [series],
  );
  const categories = useMemo(() => {
    const seen: string[] = [];
    for (const p of parsed) for (const r of p.rows) if (!seen.includes(r.label)) seen.push(r.label);
    return seen;
  }, [parsed]);
  const valid = parsed.filter((p) => p.rows.length > 0);
  const allValues = valid.flatMap((p) => p.rows.map((r) => r.value));
  const maxV = allValues.length ? Math.max(...allValues) : 1;
  const minV = allValues.length ? Math.min(...allValues) : 0;
  const totals = valid.map((p) => p.rows.reduce((s, r) => s + r.value, 0));

  const valueOf = (si: number, cat: string) => valid[si].rows.find((r) => r.label === cat)?.value ?? 0;

  const keyLines = valid.map((p, i) => `${p.name}: total = ${fmt(totals[i], decimals)}, categories = ${p.rows.length}, highest = ${fmt(Math.max(...p.rows.map((r) => r.value)), decimals)}`);

  const tipFor = (e: { clientX: number; clientY: number }, si: number, cat: string) => {
    const pos = relPos(e);
    const v = valueOf(si, cat);
    const total = totals[si];
    tooltip.setHover({
      x: pos.x,
      y: pos.y,
      title: `${cat} — ${valid[si].name}`,
      lines: [
        { label: "Value", value: fmt(v, decimals) },
        { label: "Share of series", value: total ? `${((v / total) * 100).toFixed(1)}%` : "—" },
        { label: "Series total", value: fmt(total, decimals) },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one row per bar (Category, Value)">
        <LabeledSeriesEditor series={series} onChange={setSeries} sampleSeries={BAR_SAMPLE} />
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={!horizontal ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setHorizontal(false)}>
            Vertical bars
          </button>
          <button type="button" className={horizontal ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setHorizontal(true)}>
            Horizontal bars
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">Categories are matched by name across series; a series with no value for a category draws a zero bar there.</p>
      </Card>

      {valid.length && categories.length ? (
        <Card title="Bar chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={valid.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                {horizontal ? (
                  <CartesianFrame
                    width={760}
                    height={440}
                    margin={{ top: 24, right: 64, bottom: 56, left: 110 }}
                    xMin={Math.min(0, minV)}
                    xMax={maxV * 1.08}
                    yMin={-0.6}
                    yMax={categories.length - 0.4}
                    xTitle={settings.yTitle || undefined}
                    yTitle={settings.xTitle || undefined}
                    grid={settings.showGrid}
                    palette={palette}
                    fontSize={settings.fontSize}
                    yTickLabels={categories.map((c, i) => ({ value: i, label: c }))}
                    svgRef={svgRef}
                    onBackgroundClick={tooltip.clearPin}
                  >
                    {(x, y) => (
                      <g>
                        {categories.map((cat, ci) => {
                          const slotH = 0.72;
                          const barH = slotH / valid.length;
                          return valid.map((p, si) => {
                            const v = valueOf(si, cat);
                            const cy = ci - slotH / 2 + barH * (si + 0.5);
                            const top = y(cy + barH / 2);
                            const h = Math.abs(y(cy - barH / 2) - y(cy + barH / 2));
                            return (
                              <g key={`${cat}-${p.name}`}>
                                <rect
                                  x={x(Math.min(0, v))}
                                  y={top}
                                  width={Math.abs(x(v) - x(0))}
                                  height={Math.max(1, h - 2)}
                                  fill={p.color}
                                  fillOpacity={0.85}
                                  stroke={palette.bg}
                                  strokeWidth={1}
                                  onMouseMove={(e) => tipFor(e, si, cat)}
                                  onMouseLeave={() => tooltip.setHover(null)}
                                  onClick={(e) => {
                                    tipFor(e, si, cat);
                                    const t = tooltip.effective;
                                    if (t) tooltip.setPinned(t);
                                  }}
                                />
                                {(settings.showValues || settings.assignment) && (
                                  <text x={x(v) + 6} y={y(cy) + settings.fontSize * 0.35} fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                    {fmt(v, decimals)}
                                  </text>
                                )}
                              </g>
                            );
                          });
                        })}
                      </g>
                    )}
                  </CartesianFrame>
                ) : (
                  <CartesianFrame
                    width={760}
                    height={440}
                    margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                    xMin={-0.6}
                    xMax={categories.length - 0.4}
                    yMin={Math.min(0, minV) - (maxV - Math.min(0, minV)) * 0.04}
                    yMax={maxV * 1.12}
                    xTitle={settings.xTitle || undefined}
                    yTitle={settings.yTitle || undefined}
                    grid={settings.showGrid}
                    palette={palette}
                    fontSize={settings.fontSize}
                    xTicks={categories.map((c, i) => ({ value: i, label: c }))}
                    svgRef={svgRef}
                    onBackgroundClick={tooltip.clearPin}
                  >
                    {(x, y) => (
                      <g>
                        {categories.map((cat, ci) => {
                          const groupW = 0.72;
                          const barW = groupW / valid.length;
                          return valid.map((p, si) => {
                            const v = valueOf(si, cat);
                            const cx = ci - groupW / 2 + barW * (si + 0.5);
                            const x0 = x(cx - barW / 2);
                            const x1 = x(cx + barW / 2);
                            const yTop = y(Math.max(0, v));
                            const yBot = y(Math.min(0, v));
                            return (
                              <g key={`${cat}-${p.name}`}>
                                <rect
                                  x={x0 + 1}
                                  y={yTop}
                                  width={Math.max(1, x1 - x0 - 2)}
                                  height={Math.max(1, yBot - yTop)}
                                  fill={p.color}
                                  fillOpacity={0.85}
                                  stroke={palette.bg}
                                  strokeWidth={1}
                                  onMouseMove={(e) => tipFor(e, si, cat)}
                                  onMouseLeave={() => tooltip.setHover(null)}
                                  onClick={(e) => {
                                    tipFor(e, si, cat);
                                    const t = tooltip.effective;
                                    if (t) tooltip.setPinned(t);
                                  }}
                                />
                                {(settings.showValues || settings.assignment) && (
                                  <text x={(x0 + x1) / 2} y={yTop - 6} textAnchor="middle" fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                    {fmt(v, decimals)}
                                  </text>
                                )}
                              </g>
                            );
                          });
                        })}
                      </g>
                    )}
                  </CartesianFrame>
                )}
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="bar-chart" title={settings.title || "Bar Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a bar for its value and share of its series. On touch, tap a bar to pin the values.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "Category, Value" row to draw the chart.</p>
      )}

      {valid.length ? (
        <Card title="How the chart is built — step by step">
          <StatGrid
            rows={valid.map((p, i) => ({
              label: `${p.name} total`,
              value: fmt(totals[i], decimals),
              note: `${p.rows.length} categories, highest ${fmt(Math.max(...p.rows.map((r) => r.value)), decimals)}`,
            }))}
          />
          <Steps
            title="Working"
            items={[
              <>Categories are matched by name across series, in the order they first appear: {categories.slice(0, 5).join(", ")}{categories.length > 5 ? "…" : ""}.</>,
              <>Each bar's length is its value, on a scale from {fmt(Math.min(0, minV), decimals)} to {fmt(maxV, decimals)}.</>,
              <>A bar's share of its series is its value divided by that series' total, times 100 — shown in the tooltip.</>,
              <>Negative values, if any, draw below the zero line.</>,
            ]}
          />
          <div className="mt-4">
            <DecimalsControl decimals={decimals} onChange={(d) => setSettings({ ...settings, decimals: d })} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ pie chart */

const PIE_SAMPLE: TextSeries[] = [
  { name: "Students", text: "Maths, 42\nEnglish, 35\nScience, 48\nUrdu, 28\nHistory, 17" },
];

function pieSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const toRad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx},${cy} L ${x1},${y1} A ${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
}

export function PieChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(PIE_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Pie Chart — Students per Subject", showLegend: true, showValues: true });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const rows = useMemo(() => parseLabeledValues(series[0]?.text ?? "").rows, [series]);
  const total = rows.reduce((s, r) => s + r.value, 0);
  const slices = useMemo(() => {
    let acc = 0;
    return rows.map((r, i) => {
      const pct = total ? (r.value / total) * 100 : 0;
      const start = acc;
      acc += pct * 3.6;
      return { ...r, pct, start, end: acc, color: CHART_COLORS[i % CHART_COLORS.length] };
    });
  }, [rows, total]);

  const keyLines = slices.map((s) => `${s.label}: ${fmt(s.value, decimals)} (${s.pct.toFixed(1)}% of ${fmt(total, decimals)})`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one row per slice (Category, Value)">
        <LabeledSeriesEditor series={series} onChange={setSeries} sampleSeries={PIE_SAMPLE} maxSeries={1} />
        <p className="mt-3 text-xs text-slate-500">Negative values are ignored — a pie slice cannot be negative. Zero values draw no slice.</p>
      </Card>

      {slices.length && total > 0 ? (
        <Card title="Pie chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} showAxes={false} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={slices.map((s) => ({ name: `${s.label} — ${s.pct.toFixed(1)}%`, color: s.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <svg ref={svgRef} width="100%" viewBox="0 0 760 440" className="block" role="img" onClick={tooltip.clearPin}>
                  {(() => {
                    const cx = 380;
                    const cy = 220;
                    const r = 150;
                    return (
                      <g>
                        {slices
                          .filter((s) => s.value > 0)
                          .map((s) => {
                            const midDeg = (s.start + s.end) / 2;
                            const midRad = ((midDeg - 90) * Math.PI) / 180;
                            const lx = cx + (r + 34) * Math.cos(midRad);
                            const ly = cy + (r + 34) * Math.sin(midRad);
                            return (
                              <g key={s.label}>
                                <path
                                  d={pieSlicePath(cx, cy, r, s.start, s.end)}
                                  fill={s.color}
                                  fillOpacity={0.85}
                                  stroke={palette.bg}
                                  strokeWidth={2}
                                  onMouseMove={(e) => {
                                    const pos = relPos(e);
                                    tooltip.setHover({
                                      x: pos.x,
                                      y: pos.y,
                                      title: s.label,
                                      lines: [
                                        { label: "Value", value: fmt(s.value, decimals) },
                                        { label: "Percentage", value: `${s.pct.toFixed(1)}%` },
                                        { label: "Angle", value: `${(s.pct * 3.6).toFixed(1)}°` },
                                        { label: "Share of total", value: `${fmt(s.value, decimals)} of ${fmt(total, decimals)}` },
                                      ],
                                    });
                                  }}
                                  onMouseLeave={() => tooltip.setHover(null)}
                                  onClick={(e) => {
                                    const pos = relPos(e);
                                    tooltip.setPinned({
                                      x: pos.x,
                                      y: pos.y,
                                      title: s.label,
                                      lines: [
                                        { label: "Value", value: fmt(s.value, decimals) },
                                        { label: "Percentage", value: `${s.pct.toFixed(1)}%` },
                                      ],
                                    });
                                  }}
                                />
                                {(settings.showValues || settings.assignment) && s.pct >= 4 && (
                                  <text x={lx} y={ly + 4} textAnchor="middle" fontSize={settings.fontSize} fontWeight={600} fill={palette.text}>
                                    {`${s.label} ${s.pct.toFixed(1)}%`}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                      </g>
                    );
                  })()}
                </svg>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="pie-chart" title={settings.title || "Pie Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a slice for its value and percentage. On touch, tap a slice to pin the values.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "Category, Value" row with a positive total to draw the chart.</p>
      )}

      {slices.length ? (
        <Card title="How the pie is built — step by step">
          <StatGrid rows={[{ label: "Total of all values", value: fmt(total, decimals) }, ...slices.map((s) => ({ label: `${s.label}`, value: `${s.pct.toFixed(1)}%`, note: `${fmt(s.value, decimals)} ÷ ${fmt(total, decimals)} × 100` }))]} />
          <Steps
            title="Working"
            items={[
              <>Add all the values: the total is {fmt(total, decimals)}.</>,
              <>Each slice's percentage is its value divided by the total, times 100. For example, {slices[0].label}: {fmt(slices[0].value, decimals)} ÷ {fmt(total, decimals)} × 100 = {slices[0].pct.toFixed(1)}%.</>,
              <>Each slice's angle is its percentage times 3.6°, because a full circle is 360°.</>,
              <>The percentages add to 100% — if rounding makes them add to 99.9% or 100.1%, that is the rounding, not a mistake.</>,
            ]}
          />
          <div className="mt-4">
            <DecimalsControl decimals={decimals} onChange={(d) => setSettings({ ...settings, decimals: d })} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
