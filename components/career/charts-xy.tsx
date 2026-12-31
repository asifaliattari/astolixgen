"use client";

import { useMemo, useState } from "react";
import { leastSquares, parseLabeledValues, parsePairs, parseTriples, fmtChart } from "@/lib/charts";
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
  PairSeriesEditor,
  TripleSeriesEditor,
  paletteFor,
  useChartRefs,
  useChartTooltip,
  useTipAnchor,
  type ChartSettings,
  type TextSeries,
} from "./charts-shared";

/* ------------------------------------------------------------------ shared helpers */

function useLabeledSeries(series: TextSeries[]) {
  return useMemo(() => {
    const parsed = series.map((s, i) => ({
      name: s.name || `Series ${i + 1}`,
      color: CHART_COLORS[i % CHART_COLORS.length],
      rows: parseLabeledValues(s.text).rows,
    }));
    const labels: string[] = [];
    for (const p of parsed) for (const r of p.rows) if (!labels.includes(r.label)) labels.push(r.label);
    return { parsed: parsed.filter((p) => p.rows.length > 0), labels };
  }, [series]);
}

const tipLines = (decimals: number, label: string, value: number, extra?: { label: string; value: string }[]) => ({
  title: label,
  lines: [{ label: "Value", value: fmt(value, decimals) }, ...(extra ?? [])],
});

/* ------------------------------------------------------------------ line chart */

const LINE_SAMPLE: TextSeries[] = [
  { name: "Class A", text: "2019, 68\n2020, 72\n2021, 75\n2022, 71\n2023, 79\n2024, 84" },
  { name: "Class B", text: "2019, 62\n2020, 66\n2021, 70\n2022, 74\n2023, 73\n2024, 78" },
];

export function LineChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(LINE_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Line Chart — Average Marks by Year", xTitle: "Year", yTitle: "Average marks", showValues: true });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const { parsed, labels } = useLabeledSeries(series);
  const allValues = parsed.flatMap((p) => p.rows.map((r) => r.value));
  const maxV = allValues.length ? Math.max(...allValues) : 1;
  const minV = allValues.length ? Math.min(...allValues) : 0;
  const valueOf = (si: number, lab: string) => parsed[si].rows.find((r) => r.label === lab)?.value;

  const keyLines = parsed.map((p) => `${p.name}: from ${fmt(p.rows[0].value, decimals)} to ${fmt(p.rows[p.rows.length - 1].value, decimals)}, highest ${fmt(Math.max(...p.rows.map((r) => r.value)), decimals)}`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one row per point (X label, Y value)">
        <LabeledSeriesEditor series={series} onChange={setSeries} sampleSeries={LINE_SAMPLE} />
      </Card>

      {parsed.length && labels.length ? (
        <Card title="Line chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={parsed.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={-0.4}
                  xMax={labels.length - 0.6}
                  yMin={minV - (maxV - minV || 1) * 0.08}
                  yMax={maxV + (maxV - minV || 1) * 0.1}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  xTicks={labels.map((l, i) => ({ value: i, label: l }))}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => (
                    <g>
                      {parsed.map((p) => {
                        const pts = labels.map((lab, i) => ({ i, v: valueOf(parsed.indexOf(p), lab) })).filter((pt) => pt.v !== undefined) as { i: number; v: number }[];
                        const d = pts.map((pt, k) => `${k === 0 ? "M" : "L"} ${x(pt.i)},${y(pt.v)}`).join(" ");
                        return (
                          <g key={p.name}>
                            <path d={d} fill="none" stroke={p.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                            {pts.map((pt) => (
                              <g key={pt.i}>
                                <circle
                                  cx={x(pt.i)}
                                  cy={y(pt.v)}
                                  r={5}
                                  fill={palette.bg}
                                  stroke={p.color}
                                  strokeWidth={2.5}
                                  onMouseMove={(e) => {
                                    const pos = relPos(e);
                                    tooltip.setHover({ x: pos.x, y: pos.y, ...tipLines(decimals, `${labels[pt.i]} — ${p.name}`, pt.v) });
                                  }}
                                  onMouseLeave={() => tooltip.setHover(null)}
                                  onClick={(e) => {
                                    const pos = relPos(e);
                                    tooltip.setPinned({ x: pos.x, y: pos.y, ...tipLines(decimals, `${labels[pt.i]} — ${p.name}`, pt.v) });
                                  }}
                                />
                                {(settings.showValues || settings.assignment) && (
                                  <text x={x(pt.i)} y={y(pt.v) - 10} textAnchor="middle" fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                    {fmt(pt.v, decimals)}
                                  </text>
                                )}
                              </g>
                            ))}
                          </g>
                        );
                      })}
                    </g>
                  )}
                </CartesianFrame>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="line-chart" title={settings.title || "Line Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a point for its exact value. On touch, tap a point to pin it.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "X label, Y value" row to draw the chart.</p>
      )}

      {parsed.length ? (
        <Card title="How the chart is built — step by step">
          <StatGrid rows={parsed.map((p) => ({ label: `${p.name} range`, value: `${fmt(Math.min(...p.rows.map((r) => r.value)), decimals)} – ${fmt(Math.max(...p.rows.map((r) => r.value)), decimals)}`, note: `${p.rows.length} points` }))} />
          <Steps
            title="Working"
            items={[
              <>X positions are the labels in the order they first appear: {labels.slice(0, 5).join(", ")}{labels.length > 5 ? "…" : ""}.</>,
              <>Each point is plotted at its Y value; points of one series are joined in label order.</>,
              <>A series with no value for a label simply skips that point — the line jumps across the gap.</>,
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

/* ------------------------------------------------------------------ scatter chart */

const SCATTER_SAMPLE: TextSeries[] = [
  { name: "Students", text: "1, 42\n2, 48\n3, 51\n4, 55\n5, 62\n6, 58\n7, 68\n8, 74\n9, 79\n10, 85" },
];

export function ScatterChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(SCATTER_SAMPLE);
  const [showTrend, setShowTrend] = useState(true);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Scatter Chart — Study Hours vs Marks", xTitle: "Study hours per day", yTitle: "Exam marks" });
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
        rows: parsePairs(s.text).rows,
      })),
    [series],
  );
  const valid = parsed.filter((p) => p.rows.length > 0);
  const allX = valid.flatMap((p) => p.rows.map((r) => r.x));
  const allY = valid.flatMap((p) => p.rows.map((r) => r.y));
  const xMin = allX.length ? Math.min(...allX) : 0;
  const xMax = allX.length ? Math.max(...allX) : 1;
  const yMin = allY.length ? Math.min(...allY) : 0;
  const yMax = allY.length ? Math.max(...allY) : 1;
  const trends = useMemo(
    () => valid.map((p) => (p.rows.length >= 2 ? leastSquares(p.rows.map((r) => r.x), p.rows.map((r) => r.y)) : null)),
    [valid],
  );

  const keyLines = valid.map((p, i) => {
    const t = trends[i];
    return t
      ? `${p.name}: n = ${p.rows.length}, trend y = ${fmt(t.slope, decimals)}x + ${fmt(t.intercept, decimals)}, r = ${fmt(t.r, decimals)}`
      : `${p.name}: n = ${p.rows.length}`;
  });

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one point per row (x, y)">
        <PairSeriesEditor series={series} onChange={setSeries} sampleSeries={SCATTER_SAMPLE} />
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={showTrend} onChange={(e) => setShowTrend(e.target.checked)} /> Show least-squares trend line
        </label>
      </Card>

      {valid.length ? (
        <Card title="Scatter chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={valid.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={xMin - (xMax - xMin || 1) * 0.06}
                  xMax={xMax + (xMax - xMin || 1) * 0.06}
                  yMin={yMin - (yMax - yMin || 1) * 0.08}
                  yMax={yMax + (yMax - yMin || 1) * 0.08}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => (
                    <g>
                      {showTrend &&
                        valid.map((p, i) => {
                          const t = trends[i];
                          if (!t || !Number.isFinite(t.slope)) return null;
                          return (
                            <line
                              key={`trend-${p.name}`}
                              x1={x(xMin)}
                              y1={y(t.slope * xMin + t.intercept)}
                              x2={x(xMax)}
                              y2={y(t.slope * xMax + t.intercept)}
                              stroke={p.color}
                              strokeWidth={2}
                              strokeDasharray="7 5"
                              opacity={0.85}
                            />
                          );
                        })}
                      {valid.map((p) =>
                        p.rows.map((r, k) => (
                          <circle
                            key={`${p.name}-${k}`}
                            cx={x(r.x)}
                            cy={y(r.y)}
                            r={6}
                            fill={p.color}
                            fillOpacity={0.75}
                            stroke={palette.bg}
                            strokeWidth={1.5}
                            onMouseMove={(e) => {
                              const pos = relPos(e);
                              tooltip.setHover({
                                x: pos.x,
                                y: pos.y,
                                title: p.name,
                                lines: [
                                  { label: "X", value: fmt(r.x, decimals) },
                                  { label: "Y", value: fmt(r.y, decimals) },
                                ],
                              });
                            }}
                            onMouseLeave={() => tooltip.setHover(null)}
                            onClick={(e) => {
                              const pos = relPos(e);
                              tooltip.setPinned({
                                x: pos.x,
                                y: pos.y,
                                title: p.name,
                                lines: [
                                  { label: "X", value: fmt(r.x, decimals) },
                                  { label: "Y", value: fmt(r.y, decimals) },
                                ],
                              });
                            }}
                          />
                        )),
                      )}
                      {showTrend &&
                        valid.map((p, i) => {
                          const t = trends[i];
                          if (!t || !Number.isFinite(t.slope)) return null;
                          return (
                            <text key={`eq-${p.name}`} x={x(xMin) + 8} y={y(t.slope * xMin + t.intercept) - 8} fontSize={settings.fontSize} fill={p.color} fontWeight={600}>
                              {p.name}: y = {fmt(t.slope, decimals)}x + {fmt(t.intercept, decimals)} (r = {fmt(t.r, decimals)})
                            </text>
                          );
                        })}
                    </g>
                  )}
                </CartesianFrame>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="scatter-chart" title={settings.title || "Scatter Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a point for its exact x and y. On touch, tap a point to pin it.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "x, y" row to draw the chart.</p>
      )}

      {valid.length ? (
        <Card title="How the trend line is built — step by step">
          {trends.map((t, i) =>
            t && Number.isFinite(t.slope) ? (
              <div key={valid[i].name} className="mb-4">
                <StatGrid
                  rows={[
                    { label: `${valid[i].name} — slope`, value: fmt(t.slope, decimals), note: "change in Y per unit of X" },
                    { label: `${valid[i].name} — intercept`, value: fmt(t.intercept, decimals), note: "Y when X = 0" },
                    { label: `${valid[i].name} — correlation r`, value: fmt(t.r, decimals) },
                  ]}
                />
              </div>
            ) : null,
          )}
          <Steps
            title="Working"
            items={[
              <>The trend line is the least-squares line: the straight line that minimises the total squared vertical distance to the points.</>,
              <>Slope = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)². Intercept = ȳ − slope × x̄.</>,
              <>r is Pearson's correlation: +1 is a perfect rising line, −1 a perfect falling line, 0 no linear link. Correlation is not causation — the line describes the pattern, it does not prove one thing causes the other.</>,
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

/* ------------------------------------------------------------------ area chart */

const AREA_SAMPLE: TextSeries[] = [
  { name: "2024", text: "Jan, 12\nFeb, 18\nMar, 25\nApr, 22\nMay, 30\nJun, 38" },
  { name: "2025", text: "Jan, 15\nFeb, 21\nMar, 28\nApr, 26\nMay, 34\nJun, 41" },
];

export function AreaChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(AREA_SAMPLE);
  const [stacked, setStacked] = useState(false);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Area Chart — Monthly Sales", xTitle: "Month", yTitle: "Sales", showValues: false });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const { parsed, labels } = useLabeledSeries(series);
  const allValues = parsed.flatMap((p) => p.rows.map((r) => r.value));
  const maxV = allValues.length ? Math.max(...allValues) : 1;
  const minV = allValues.length ? Math.min(...allValues) : 0;
  const stackMax = labels.reduce((m, lab) => m + parsed.reduce((s, p) => s + (p.rows.find((r) => r.label === lab)?.value ?? 0), 0), 0);
  const yTop = stacked ? stackMax : maxV;
  const valueOf = (si: number, lab: string) => parsed[si].rows.find((r) => r.label === lab)?.value ?? 0;

  const keyLines = parsed.map((p) => `${p.name}: total = ${fmt(p.rows.reduce((s, r) => s + r.value, 0), decimals)}`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one row per point (X label, Y value)">
        <LabeledSeriesEditor series={series} onChange={setSeries} sampleSeries={AREA_SAMPLE} />
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={stacked} onChange={(e) => setStacked(e.target.checked)} /> Stacked areas (each series sits on top of the previous one)
        </label>
      </Card>

      {parsed.length && labels.length ? (
        <Card title="Area chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={parsed.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={-0.4}
                  xMax={labels.length - 0.6}
                  yMin={Math.min(0, minV) - (yTop - Math.min(0, minV)) * 0.04}
                  yMax={yTop * 1.1}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  xTicks={labels.map((l, i) => ({ value: i, label: l }))}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => {
                    // Cumulative values per label for the stacked mode.
                    const cumAt = (si: number, li: number) => {
                      let s = 0;
                      for (let k = 0; k <= si; k++) s += valueOf(k, labels[li]);
                      return s;
                    };
                    return (
                      <g>
                        {parsed.map((p, si) => {
                          const pts = labels.map((lab, li) => ({ li, v: stacked ? cumAt(si, li) : valueOf(si, lab) }));
                          const line = pts.map((pt, k) => `${k === 0 ? "M" : "L"} ${x(pt.li)},${y(pt.v)}`).join(" ");
                          // In stacked mode the band closes along the previous series'
                          // cumulative line; unstacked it closes at zero.
                          const bottomLine = [...labels]
                            .reverse()
                            .map((lab, rli) => {
                              const li = labels.length - 1 - rli;
                              const bv = stacked ? cumAt(si - 1, li) : 0;
                              return `L ${x(li)},${y(bv)}`;
                            })
                            .join(" ");
                          const area = `${line} ${bottomLine} Z`;
                          return (
                            <g key={p.name}>
                              <path d={area} fill={p.color} fillOpacity={stacked ? 0.55 : 0.3} stroke="none" />
                              <path d={line} fill="none" stroke={p.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                              {pts.map((pt) => {
                                const raw = valueOf(si, labels[pt.li]);
                                return (
                                  <circle
                                    key={pt.li}
                                    cx={x(pt.li)}
                                    cy={y(pt.v)}
                                    r={4.5}
                                    fill={palette.bg}
                                    stroke={p.color}
                                    strokeWidth={2}
                                    onMouseMove={(e) => {
                                      const pos = relPos(e);
                                      tooltip.setHover({
                                        x: pos.x,
                                        y: pos.y,
                                        title: `${labels[pt.li]} — ${p.name}`,
                                        lines: [
                                          { label: "Value", value: fmt(raw, decimals) },
                                          ...(stacked ? [{ label: "Stacked total", value: fmt(pt.v, decimals) }] : []),
                                        ],
                                      });
                                    }}
                                    onMouseLeave={() => tooltip.setHover(null)}
                                    onClick={(e) => {
                                      const pos = relPos(e);
                                      tooltip.setPinned({
                                        x: pos.x,
                                        y: pos.y,
                                        title: `${labels[pt.li]} — ${p.name}`,
                                        lines: [{ label: "Value", value: fmt(raw, decimals) }],
                                      });
                                    }}
                                  />
                                );
                              })}
                            </g>
                          );
                        })}
                      </g>
                    );
                  }}
                </CartesianFrame>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="area-chart" title={settings.title || "Area Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a point for its value{stacked ? " and the stacked total" : ""}. On touch, tap a point to pin it.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "X label, Y value" row to draw the chart.</p>
      )}

      {parsed.length ? (
        <Card title="How the chart is built — step by step">
          <Steps
            title="Working"
            items={[
              <>Each series is drawn as a line with the area beneath it filled — the area shows the volume under the line, which is why area charts suit totals over time.</>,
              stacked ? (
                <>In stacked mode, each series starts where the previous one ends: at any X label, the top of the stack is the sum of all series there (highest {fmt(stackMax, decimals)}).</>
              ) : (
                <>In unstacked mode the areas overlap, so compare the line heights, not the filled areas — overlapping fills can mislead.</>
              ),
              <>Points are joined in label order: {labels.slice(0, 5).join(", ")}{labels.length > 5 ? "…" : ""}.</>,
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

/* ------------------------------------------------------------------ radar chart */

const RADAR_SAMPLE: TextSeries[] = [
  { name: "Ali", text: "Maths, 85\nEnglish, 72\nScience, 90\nUrdu, 68\nHistory, 76" },
  { name: "Sara", text: "Maths, 78\nEnglish, 88\nScience, 82\nUrdu, 80\nHistory, 70" },
];

export function RadarChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(RADAR_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Radar Chart — Subject Scores", showValues: true });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const { parsed, labels } = useLabeledSeries(series);
  const allValues = parsed.flatMap((p) => p.rows.map((r) => r.value));
  const maxV = allValues.length ? Math.max(...allValues) : 1;
  const scaleMax = maxV > 0 ? maxV * 1.05 : 1;
  const valueOf = (si: number, lab: string) => parsed[si].rows.find((r) => r.label === lab)?.value ?? 0;

  const cx = 380;
  const cy = 235;
  const R = 150;
  const angleFor = (i: number) => ((i / labels.length) * 2 * Math.PI - Math.PI / 2);
  const pointFor = (i: number, v: number) => {
    const a = angleFor(i);
    const r = (v / scaleMax) * R;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };

  const keyLines = parsed.map((p) => `${p.name}: highest ${fmt(Math.max(...p.rows.map((r) => r.value)), decimals)}, lowest ${fmt(Math.min(...p.rows.map((r) => r.value)), decimals)}`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one row per axis (Category, Value)">
        <LabeledSeriesEditor series={series} onChange={setSeries} sampleSeries={RADAR_SAMPLE} />
        <p className="mt-3 text-xs text-slate-500">All series share the same categories (the axes). Values are scaled to the largest value across all series ({fmt(scaleMax, decimals)}).</p>
      </Card>

      {parsed.length && labels.length >= 3 ? (
        <Card title="Radar chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} showAxes={false} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={parsed.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <svg ref={svgRef} width="100%" viewBox="0 0 760 470" className="block" role="img" onClick={tooltip.clearPin}>
                  {[0.25, 0.5, 0.75, 1].map((f) => (
                    <polygon
                      key={f}
                      points={labels.map((_, i) => {
                        const a = angleFor(i);
                        return `${cx + R * f * Math.cos(a)},${cy + R * f * Math.sin(a)}`;
                      }).join(" ")}
                      fill="none"
                      stroke={palette.grid}
                      strokeWidth={1}
                    />
                  ))}
                  {labels.map((lab, i) => {
                    const a = angleFor(i);
                    const lx = cx + (R + 26) * Math.cos(a);
                    const ly = cy + (R + 26) * Math.sin(a);
                    return (
                      <g key={lab}>
                        <line x1={cx} x2={cx + R * Math.cos(a)} y1={cy} y2={cy + R * Math.sin(a)} stroke={palette.axis} strokeWidth={1} />
                        <text x={lx} y={ly + 4} textAnchor="middle" fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                          {lab}
                        </text>
                      </g>
                    );
                  })}
                  <text x={cx} y={cy + R + 42} textAnchor="middle" fontSize={settings.fontSize} fill={palette.muted}>
                    Scale: 0 to {fmt(scaleMax, decimals)}
                  </text>
                  {parsed.map((p, si) => {
                    const pts = labels.map((lab, i) => pointFor(i, valueOf(si, lab)));
                    const d = pts.map((pt, k) => `${k === 0 ? "M" : "L"} ${pt.x},${pt.y}`).join(" ") + " Z";
                    return (
                      <g key={p.name}>
                        <polygon points={pts.map((pt) => `${pt.x},${pt.y}`).join(" ")} fill={p.color} fillOpacity={0.25} stroke={p.color} strokeWidth={2.5} strokeLinejoin="round" />
                        {pts.map((pt, i) => (
                          <g key={i}>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={5}
                              fill={palette.bg}
                              stroke={p.color}
                              strokeWidth={2.5}
                              onMouseMove={(e) => {
                                const pos = relPos(e);
                                tooltip.setHover({
                                  x: pos.x,
                                  y: pos.y,
                                  title: `${labels[i]} — ${p.name}`,
                                  lines: [{ label: "Value", value: fmt(valueOf(si, labels[i]), decimals) }],
                                });
                              }}
                              onMouseLeave={() => tooltip.setHover(null)}
                              onClick={(e) => {
                                const pos = relPos(e);
                                tooltip.setPinned({
                                  x: pos.x,
                                  y: pos.y,
                                  title: `${labels[i]} — ${p.name}`,
                                  lines: [{ label: "Value", value: fmt(valueOf(si, labels[i]), decimals) }],
                                });
                              }}
                            />
                            {(settings.showValues || settings.assignment) && (
                              <text x={pt.x + 8} y={pt.y - 8} fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                {fmt(valueOf(si, labels[i]), decimals)}
                              </text>
                            )}
                          </g>
                        ))}
                      </g>
                    );
                  })}
                </svg>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="radar-chart" title={settings.title || "Radar Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a vertex for its exact value. On touch, tap a vertex to pin it.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least 3 categories with values to draw the chart.</p>
      )}

      {parsed.length ? (
        <Card title="How the chart is built — step by step">
          <Steps
            title="Working"
            items={[
              <>Each category gets one spoke from the centre: {labels.join(", ")}.</>,
              <>A value is plotted along its spoke at a distance proportional to the value — the largest value ({fmt(maxV, decimals)}) sits near the outer ring, at the scale maximum {fmt(scaleMax, decimals)}.</>,
              <>Joining a series' points makes its shape: a series that is strong everywhere makes a large, even shape; a weak category pulls that corner towards the centre.</>,
              <>Compare shapes, not just sizes — two series with the same total can have very different shapes.</>,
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

/* ------------------------------------------------------------------ bubble chart */

const BUBBLE_SAMPLE: TextSeries[] = [
  { name: "Shops", text: "10, 120, 45\n20, 180, 60\n30, 160, 38\n40, 240, 80\n50, 300, 95" },
];

export function BubbleChartMaker() {
  const [series, setSeries] = useState<TextSeries[]>(BUBBLE_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Bubble Chart — Advertising vs Sales", xTitle: "Advertising spend (thousands)", yTitle: "Sales (thousands)" });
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
        rows: parseTriples(s.text).rows,
      })),
    [series],
  );
  const valid = parsed.filter((p) => p.rows.length > 0);
  const allX = valid.flatMap((p) => p.rows.map((r) => r.x));
  const allY = valid.flatMap((p) => p.rows.map((r) => r.y));
  const allS = valid.flatMap((p) => p.rows.map((r) => r.size));
  const xMin = allX.length ? Math.min(...allX) : 0;
  const xMax = allX.length ? Math.max(...allX) : 1;
  const yMin = allY.length ? Math.min(...allY) : 0;
  const yMax = allY.length ? Math.max(...allY) : 1;
  const maxSize = allS.length ? Math.max(...allS) : 1;
  const radius = (size: number) => 5 + Math.sqrt(Math.max(0, size) / (maxSize || 1)) * 30;

  const keyLines = valid.map((p) => `${p.name}: ${p.rows.length} bubbles, largest size ${fmt(Math.max(...p.rows.map((r) => r.size)), decimals)}`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one bubble per row (x, y, size)">
        <TripleSeriesEditor series={series} onChange={setSeries} sampleSeries={BUBBLE_SAMPLE} />
        <p className="mt-3 text-xs text-slate-500">Bubble area is proportional to the size value — a bubble twice the size value has twice the area, not twice the diameter. Negative sizes are treated as zero.</p>
      </Card>

      {valid.length ? (
        <Card title="Bubble chart">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={valid.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef} className="relative">
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={xMin - (xMax - xMin || 1) * 0.08}
                  xMax={xMax + (xMax - xMin || 1) * 0.08}
                  yMin={yMin - (yMax - yMin || 1) * 0.08}
                  yMax={yMax + (yMax - yMin || 1) * 0.08}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => (
                    <g>
                      {valid.map((p) =>
                        p.rows.map((r, k) => (
                          <circle
                            key={`${p.name}-${k}`}
                            cx={x(r.x)}
                            cy={y(r.y)}
                            r={radius(r.size)}
                            fill={p.color}
                            fillOpacity={0.55}
                            stroke={p.color}
                            strokeWidth={2}
                            onMouseMove={(e) => {
                              const pos = relPos(e);
                              tooltip.setHover({
                                x: pos.x,
                                y: pos.y,
                                title: p.name,
                                lines: [
                                  { label: "X", value: fmt(r.x, decimals) },
                                  { label: "Y", value: fmt(r.y, decimals) },
                                  { label: "Size", value: fmt(r.size, decimals) },
                                ],
                              });
                            }}
                            onMouseLeave={() => tooltip.setHover(null)}
                            onClick={(e) => {
                              const pos = relPos(e);
                              tooltip.setPinned({
                                x: pos.x,
                                y: pos.y,
                                title: p.name,
                                lines: [
                                  { label: "X", value: fmt(r.x, decimals) },
                                  { label: "Y", value: fmt(r.y, decimals) },
                                  { label: "Size", value: fmt(r.size, decimals) },
                                ],
                              });
                            }}
                          />
                        )),
                      )}
                    </g>
                  )}
                </CartesianFrame>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="bubble-chart" title={settings.title || "Bubble Chart"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a bubble for its x, y and size. On touch, tap a bubble to pin the values. Largest bubble = size {fmt(maxSize, decimals)}.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one "x, y, size" row to draw the chart.</p>
      )}

      {valid.length ? (
        <Card title="How the chart is built — step by step">
          <Steps
            title="Working"
            items={[
              <>Each bubble sits at its (x, y) position, like a scatter point.</>,
              <>Bubble area is proportional to the size value: radius = 5 + 30 × √(size ÷ largest size). The largest size ({fmt(maxSize, decimals)}) gets radius 35; a size one quarter of that gets half the radius, because area grows with radius squared.</>,
              <>Read three variables at once: position left–right, position up–down, and bubble size.</>,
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
