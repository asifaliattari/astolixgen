"use client";

import { useMemo, useState } from "react";
import { fiveNumberSummary, gaussianKDE, stemAndLeaf } from "@/lib/charts";
import { fmt, parseNumbers } from "@/lib/stats-basics";
import { Card, Field, PrivacyNote, btnGhost, inputCls } from "./ui";
import { DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import {
  CHART_COLORS,
  CartesianFrame,
  ChartExports,
  ChartLegend,
  ChartSettingsPanel,
  ChartTooltip,
  ChartWrap,
  DEFAULT_SETTINGS,
  paletteFor,
  useChartRefs,
  useChartTooltip,
  useTipAnchor,
  type ChartSettings,
} from "./charts-shared";

/* ------------------------------------------------------------------ shared group input */

export interface DataGroup {
  name: string;
  text: string;
}

function GroupEditor({
  groups,
  onChange,
  sampleGroups,
}: {
  groups: DataGroup[];
  onChange: (g: DataGroup[]) => void;
  sampleGroups: DataGroup[];
}) {
  const setGroup = (i: number, patch: Partial<DataGroup>) =>
    onChange(groups.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  return (
    <div className="space-y-4">
      {groups.map((g, i) => {
        const parsed = parseNumbers(g.text);
        return (
          <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Field label={`Group ${i + 1} name`}>
                  <input className={inputCls} value={g.name} onChange={(e) => setGroup(i, { name: e.target.value })} />
                </Field>
              </div>
              <span className="mb-2 inline-block h-3 w-3 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
              {groups.length > 1 ? (
                <button type="button" className={btnGhost} onClick={() => onChange(groups.filter((_, j) => j !== i))}>
                  Remove
                </button>
              ) : null}
            </div>
            <div className="mt-3">
              <NumberDataInput
                label={`Group ${i + 1} values`}
                value={g.text}
                onChange={(v) => setGroup(i, { text: v })}
                sample={sampleGroups[i]?.text ?? ""}
                sampleLabel="Try sample data"
                rows={3}
              />
              <p className="mt-1 text-xs text-slate-500">
                {parsed.values.length ? `${parsed.values.length} values` : "No numbers yet"}
                {parsed.invalid.length ? ` — ${parsed.invalid.length} ignored (not numbers)` : ""}
              </p>
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2">
        {groups.length < 6 ? (
          <button
            type="button"
            className={btnGhost}
            onClick={() => onChange([...groups, { name: `Group ${groups.length + 1}`, text: "" }])}
          >
            + Add group
          </button>
        ) : null}
        <button type="button" className={btnGhost} onClick={() => onChange(sampleGroups)}>
          Load sample groups
        </button>
      </div>
    </div>
  );
}

const BOX_SAMPLE: DataGroup[] = [
  {
    name: "Class A",
    text: "78, 82, 85, 88, 90, 92, 76, 84, 89, 91, 87, 83, 79, 86, 93",
  },
  {
    name: "Class B",
    text: "65, 70, 72, 68, 75, 80, 62, 74, 77, 71, 69, 73, 66, 79, 81",
  },
];

const VIOLIN_SAMPLE: DataGroup[] = [
  {
    name: "Morning class",
    text: "55, 58, 61, 63, 65, 67, 68, 70, 71, 72, 74, 75, 76, 78, 79, 80, 82, 83, 84, 85, 86, 88, 89, 90, 91, 92, 94, 95, 97, 99",
  },
  {
    name: "Evening class",
    text: "48, 52, 55, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90",
  },
];

/* ------------------------------------------------------------------ box plot */

export function BoxPlotMaker() {
  const [groups, setGroups] = useState<DataGroup[]>(BOX_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Box Plot — Exam Marks", yTitle: "Marks", showValues: true });
  const [selectedGroup, setSelectedGroup] = useState(0);
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);

  const parsed = useMemo(
    () => groups.map((g, i) => ({ name: g.name || `Group ${i + 1}`, color: CHART_COLORS[i % CHART_COLORS.length], values: parseNumbers(g.text).values })),
    [groups],
  );
  const summaries = useMemo(() => parsed.map((p) => (p.values.length ? fiveNumberSummary(p.values) : null)), [parsed]);
  const valid = parsed.map((p, i) => ({ ...p, summary: summaries[i] })).filter((p) => p.summary);
  const allValues = valid.flatMap((p) => p.values);
  const yMin = allValues.length ? Math.min(...allValues) : 0;
  const yMax = allValues.length ? Math.max(...allValues) : 10;
  const pad = (yMax - yMin || 1) * 0.08;
  const sel = valid[Math.min(selectedGroup, Math.max(valid.length - 1, 0))];
  const decimals = settings.decimals;

  const keyLines = valid.map((p) => {
    const s = p.summary!;
    return `${p.name}: n = ${s.n}, min = ${fmt(s.min, decimals)}, Q1 = ${fmt(s.q1, decimals)}, median = ${fmt(s.median, decimals)}, Q3 = ${fmt(s.q3, decimals)}, max = ${fmt(s.max, decimals)}, IQR = ${fmt(s.iqr, decimals)}, outliers = ${s.outliers.length ? s.outliers.map((o) => fmt(o, decimals)).join(", ") : "none"}`;
  });

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one group per box">
        <GroupEditor groups={groups} onChange={setGroups} sampleGroups={BOX_SAMPLE} />
      </Card>

      {valid.length ? (
        <Card
          title="Box plot"
          action={
            <label className="inline-flex items-center gap-2 text-xs text-slate-400">
              Working for
              <select
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100 outline-none"
                value={Math.min(selectedGroup, valid.length - 1)}
                onChange={(e) => setSelectedGroup(Number(e.target.value))}
              >
                {valid.map((p, i) => (
                  <option key={p.name} value={i}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          }
        >
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={valid.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef}>
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={-0.6}
                  xMax={valid.length - 0.4}
                  yMin={yMin - pad}
                  yMax={yMax + pad}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  xTicks={valid.map((p, i) => ({ value: i, label: p.name }))}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => (
                    <g>
                      {valid.map((p, i) => {
                        const s = p.summary!;
                        const cx = x(i);
                        const half = 0.28 * ((760 - 64 - 24) / (valid.length + 0.2));
                        const bw = Math.min(90, Math.max(36, half));
                        return (
                          <g key={p.name}>
                            <line x1={cx} x2={cx} y1={y(s.lowerWhisker)} y2={y(s.upperWhisker)} stroke={p.color} strokeWidth={2} />
                            <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(s.lowerWhisker)} y2={y(s.lowerWhisker)} stroke={p.color} strokeWidth={2} />
                            <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(s.upperWhisker)} y2={y(s.upperWhisker)} stroke={p.color} strokeWidth={2} />
                            <rect
                              x={cx - bw / 2}
                              y={y(s.q3)}
                              width={bw}
                              height={Math.max(1, y(s.q1) - y(s.q3))}
                              fill={p.color}
                              fillOpacity={0.45}
                              stroke={p.color}
                              strokeWidth={2}
                              onMouseMove={(e) => {
                                const pos = relPos(e);
                                tooltip.setHover({
                                  x: pos.x,
                                  y: pos.y,
                                  title: p.name,
                                  lines: [
                                    { label: "Minimum", value: fmt(s.min, decimals) },
                                    { label: "Q1", value: fmt(s.q1, decimals) },
                                    { label: "Median", value: fmt(s.median, decimals) },
                                    { label: "Q3", value: fmt(s.q3, decimals) },
                                    { label: "Maximum", value: fmt(s.max, decimals) },
                                    { label: "IQR", value: fmt(s.iqr, decimals) },
                                    { label: "Outliers", value: s.outliers.length ? s.outliers.map((o) => fmt(o, decimals)).join(", ") : "none" },
                                    { label: "n", value: String(s.n) },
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
                                    { label: "Minimum", value: fmt(s.min, decimals) },
                                    { label: "Q1", value: fmt(s.q1, decimals) },
                                    { label: "Median", value: fmt(s.median, decimals) },
                                    { label: "Q3", value: fmt(s.q3, decimals) },
                                    { label: "Maximum", value: fmt(s.max, decimals) },
                                    { label: "IQR", value: fmt(s.iqr, decimals) },
                                    { label: "Outliers", value: s.outliers.length ? s.outliers.map((o) => fmt(o, decimals)).join(", ") : "none" },
                                    { label: "n", value: String(s.n) },
                                  ],
                                });
                              }}
                            />
                            <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(s.median)} y2={y(s.median)} stroke={palette.text} strokeWidth={2.5} />
                            {s.outliers.map((o, k) => (
                              <circle
                                key={k}
                                cx={cx}
                                cy={y(o)}
                                r={5}
                                fill={palette.bg}
                                stroke={p.color}
                                strokeWidth={2}
                                onMouseMove={(e) => {
                                  const pos = relPos(e);
                                  tooltip.setHover({ x: pos.x, y: pos.y, title: `${p.name} — outlier`, lines: [{ label: "Value", value: fmt(o, decimals) }] });
                                }}
                                onMouseLeave={() => tooltip.setHover(null)}
                              />
                            ))}
                            {(settings.showValues || settings.assignment) && (
                              <text x={cx + bw / 2 + 6} y={y(s.median) + 4} fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                {fmt(s.median, decimals)}
                              </text>
                            )}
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
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="box-plot" title={settings.title || "Box Plot"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a box for its five-number summary. On touch, tap a box to pin the values; tap empty space to unpin.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least two numbers in one group to draw the plot.</p>
      )}

      {sel ? (
        <Card title={`How the ${sel.name} box is built — step by step`}>
          <StatGrid
            rows={[
              { label: "Minimum", value: fmt(sel.summary!.min, decimals) },
              { label: "First quartile (Q1)", value: fmt(sel.summary!.q1, decimals) },
              { label: "Median", value: fmt(sel.summary!.median, decimals) },
              { label: "Third quartile (Q3)", value: fmt(sel.summary!.q3, decimals) },
              { label: "Maximum", value: fmt(sel.summary!.max, decimals) },
              { label: "IQR (Q3 − Q1)", value: fmt(sel.summary!.iqr, decimals) },
              { label: "Lower fence (Q1 − 1.5 × IQR)", value: fmt(sel.summary!.lowerFence, decimals) },
              { label: "Upper fence (Q3 + 1.5 × IQR)", value: fmt(sel.summary!.upperFence, decimals) },
            ]}
          />
          <Steps
            title="Working"
            items={[
              <>Sort the {sel.summary!.n} values from smallest to largest.</>,
              <>The median is the middle value (type-7 interpolation when the count is even): {fmt(sel.summary!.median, decimals)}.</>,
              <>Q1 is the 25th percentile and Q3 the 75th percentile of the sorted values: Q1 = {fmt(sel.summary!.q1, decimals)}, Q3 = {fmt(sel.summary!.q3, decimals)}.</>,
              <>IQR = Q3 − Q1 = {fmt(sel.summary!.q3, decimals)} − {fmt(sel.summary!.q1, decimals)} = {fmt(sel.summary!.iqr, decimals)}.</>,
              <>Fences: lower = Q1 − 1.5 × IQR = {fmt(sel.summary!.lowerFence, decimals)}; upper = Q3 + 1.5 × IQR = {fmt(sel.summary!.upperFence, decimals)}.</>,
              <>Whiskers reach the most extreme values still inside the fences ({fmt(sel.summary!.lowerWhisker, decimals)} and {fmt(sel.summary!.upperWhisker, decimals)}); anything outside is plotted as an outlier point{sel.summary!.outliers.length ? `: ${sel.summary!.outliers.map((o) => fmt(o, decimals)).join(", ")}` : " — this group has none"}.</>,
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

/* ------------------------------------------------------------------ violin plot */

export function ViolinPlotMaker() {
  const [groups, setGroups] = useState<DataGroup[]>(VIOLIN_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Violin Plot — Exam Marks", yTitle: "Marks", showValues: true });
  const [selectedGroup, setSelectedGroup] = useState(0);
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);

  const parsed = useMemo(
    () => groups.map((g, i) => ({ name: g.name || `Group ${i + 1}`, color: CHART_COLORS[i % CHART_COLORS.length], values: parseNumbers(g.text).values })),
    [groups],
  );
  const valid = parsed.filter((p) => p.values.length >= 3);
  const kdes = useMemo(
    () => valid.map((p) => ({ ...p, kde: gaussianKDE(p.values), summary: fiveNumberSummary(p.values) })),
    [valid],
  );
  const allValues = valid.flatMap((p) => p.values);
  const yMin = allValues.length ? Math.min(...allValues) : 0;
  const yMax = allValues.length ? Math.max(...allValues) : 10;
  const pad = (yMax - yMin || 1) * 0.1;
  const decimals = settings.decimals;
  const sel = kdes[Math.min(selectedGroup, Math.max(kdes.length - 1, 0))];

  const keyLines = kdes.map((p) => {
    const s = p.summary;
    return `${p.name}: n = ${s.n}, min = ${fmt(s.min, decimals)}, Q1 = ${fmt(s.q1, decimals)}, median = ${fmt(s.median, decimals)}, Q3 = ${fmt(s.q3, decimals)}, max = ${fmt(s.max, decimals)}, KDE bandwidth (Silverman) = ${fmt(p.kde.bandwidth, decimals)}`;
  });

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one group per violin">
        <GroupEditor groups={groups} onChange={setGroups} sampleGroups={VIOLIN_SAMPLE} />
        <p className="mt-3 text-xs text-slate-500">Each violin needs at least 3 values. The curve is a Gaussian kernel density estimate — a smoothed picture of where the values cluster. Each violin is scaled to the same maximum width, so compare shapes, not widths.</p>
      </Card>

      {kdes.length ? (
        <Card
          title="Violin plot"
          action={
            <label className="inline-flex items-center gap-2 text-xs text-slate-400">
              Working for
              <select
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100 outline-none"
                value={Math.min(selectedGroup, kdes.length - 1)}
                onChange={(e) => setSelectedGroup(Number(e.target.value))}
              >
                {kdes.map((p, i) => (
                  <option key={p.name} value={i}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          }
        >
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle} legend={settings.showLegend ? <ChartLegend items={kdes.map((p) => ({ name: p.name, color: p.color }))} textColor={palette.text} /> : undefined}>
              <div ref={containerRef}>
                <CartesianFrame
                  width={760}
                  height={440}
                  margin={{ top: 24, right: 24, bottom: 56, left: 64 }}
                  xMin={-0.6}
                  xMax={kdes.length - 0.4}
                  yMin={yMin - pad}
                  yMax={yMax + pad}
                  xTitle={settings.xTitle || undefined}
                  yTitle={settings.yTitle || undefined}
                  grid={settings.showGrid}
                  palette={palette}
                  fontSize={settings.fontSize}
                  xTicks={kdes.map((p, i) => ({ value: i, label: p.name }))}
                  svgRef={svgRef}
                  onBackgroundClick={tooltip.clearPin}
                >
                  {(x, y) => (
                    <g>
                      {kdes.map((p, i) => {
                        const s = p.summary;
                        const maxD = Math.max(...p.kde.density);
                        const halfW = 0.32;
                        const rightPts = p.kde.x.map((v, k) => [x(i + (p.kde.density[k] / maxD) * halfW), y(v)]);
                        const leftPts = p.kde.x.map((v, k) => [x(i - (p.kde.density[k] / maxD) * halfW), y(v)]);
                        const d = `M ${rightPts.map((pt) => pt.join(",")).join(" L ")} L ${[...leftPts].reverse().map((pt) => pt.join(",")).join(" L ")} Z`;
                        const boxW = 0.07;
                        return (
                          <g key={p.name}>
                            <path
                              d={d}
                              fill={p.color}
                              fillOpacity={0.35}
                              stroke={p.color}
                              strokeWidth={2}
                              onMouseMove={(e) => {
                                const pos = relPos(e);
                                tooltip.setHover({
                                  x: pos.x,
                                  y: pos.y,
                                  title: p.name,
                                  lines: [
                                    { label: "Minimum", value: fmt(s.min, decimals) },
                                    { label: "Q1", value: fmt(s.q1, decimals) },
                                    { label: "Median", value: fmt(s.median, decimals) },
                                    { label: "Q3", value: fmt(s.q3, decimals) },
                                    { label: "Maximum", value: fmt(s.max, decimals) },
                                    { label: "KDE bandwidth", value: fmt(p.kde.bandwidth, decimals) },
                                    { label: "n", value: String(s.n) },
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
                                    { label: "Minimum", value: fmt(s.min, decimals) },
                                    { label: "Q1", value: fmt(s.q1, decimals) },
                                    { label: "Median", value: fmt(s.median, decimals) },
                                    { label: "Q3", value: fmt(s.q3, decimals) },
                                    { label: "Maximum", value: fmt(s.max, decimals) },
                                    { label: "KDE bandwidth", value: fmt(p.kde.bandwidth, decimals) },
                                    { label: "n", value: String(s.n) },
                                  ],
                                });
                              }}
                            />
                            <line x1={x(i)} x2={x(i)} y1={y(s.lowerWhisker)} y2={y(s.upperWhisker)} stroke={palette.text} strokeWidth={1.5} />
                            <rect x={x(i - boxW)} y={y(s.q3)} width={x(i + boxW) - x(i - boxW)} height={Math.max(1, y(s.q1) - y(s.q3))} fill={palette.bg} stroke={palette.text} strokeWidth={1.5} />
                            <circle cx={x(i)} cy={y(s.median)} r={4} fill={palette.text} />
                            {(settings.showValues || settings.assignment) && (
                              <text x={x(i + halfW) + 6} y={y(s.median) + 4} fontSize={settings.fontSize} fill={palette.text} fontWeight={600}>
                                {fmt(s.median, decimals)}
                              </text>
                            )}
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
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="violin-plot" title={settings.title || "Violin Plot"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a violin for its five-number summary and KDE bandwidth. On touch, tap to pin the values.</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least 3 numbers in one group to draw the plot.</p>
      )}

      {sel ? (
        <Card title={`How the ${sel.name} violin is built — step by step`}>
          <StatGrid
            rows={[
              { label: "Bandwidth h (Silverman)", value: fmt(sel.kde.bandwidth, decimals) },
              { label: "Median", value: fmt(sel.summary.median, decimals) },
              { label: "Q1 – Q3", value: `${fmt(sel.summary.q1, decimals)} – ${fmt(sel.summary.q3, decimals)}` },
              { label: "Minimum – Maximum", value: `${fmt(sel.summary.min, decimals)} – ${fmt(sel.summary.max, decimals)}` },
            ]}
          />
          <Steps
            title="Working"
            items={[
              <>Silverman's bandwidth: h = 0.9 × min(SD, IQR ÷ 1.34) × n^(−1/5). For this group that gives h = {fmt(sel.kde.bandwidth, decimals)}.</>,
              <>At every point on the axis, the density is the average of a small bell curve (Gaussian kernel) centred on each observation, with width h.</>,
              <>The curve is mirrored left and right to make the violin shape; wide parts are where values cluster, narrow parts where they are sparse.</>,
              <>The thin box inside shows Q1 to Q3, the dot marks the median, and the line spans the whiskers (the most extreme values inside Tukey's fences).</>,
              <>The density integrates to 1, like any probability density — the area under the curve, not its height, is what counts.</>,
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

/* ------------------------------------------------------------------ stem and leaf */

const STEM_SAMPLE = "32, 45, 41, 38, 52, 47, 36, 44, 49, 55, 39, 42, 51, 48, 35, 43, 46, 50, 37, 40";

export function StemAndLeafPlot() {
  const [text, setText] = useState(STEM_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Stem-and-Leaf Plot", assignment: false });
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const parsed = useMemo(() => parseNumbers(text), [text]);
  const rows = useMemo(() => (parsed.values.length ? stemAndLeaf(parsed.values) : []), [parsed.values]);
  const key = rows.length ? rows[0].key : "";
  const total = parsed.values.length;

  const keyLines = rows.map((r) => `Stem ${r.stem}: ${r.leaves.join("  ")}  (${r.leaves.length} value${r.leaves.length === 1 ? "" : "s"})`);

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data">
        <NumberDataInput label="Numbers" value={text} onChange={setText} sample={STEM_SAMPLE} rows={4} />
        <p className="mt-3 text-xs text-slate-500">One stem per row of tens; each leaf is a single digit. Decimals are kept by scaling (up to 3 places).</p>
      </Card>

      {rows.length ? (
        <Card title="Stem-and-leaf plot">
          <ChartSettingsPanel settings={settings} onChange={setSettings} showAxes={false} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle}>
              <p className="text-center text-sm font-semibold" style={{ color: palette.text }}>
                Key: {key}
              </p>
              <table className="mx-auto mt-3 border-collapse text-sm" style={{ color: palette.text }}>
                <thead>
                  <tr>
                    <th className="border px-4 py-2 text-right font-semibold" style={{ borderColor: palette.axis }}>Stem</th>
                    <th className="border px-4 py-2 text-left font-semibold" style={{ borderColor: palette.axis }}>Leaves</th>
                    <th className="border px-4 py-2 text-right font-semibold" style={{ borderColor: palette.axis }}>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.stem}>
                      <td className="border px-4 py-1.5 text-right font-semibold" style={{ borderColor: palette.axis }}>{r.stem}</td>
                      <td className="border px-4 py-1.5 tracking-[0.3em]" style={{ borderColor: palette.axis }}>{r.leaves.join(" ")}</td>
                      <td className="border px-4 py-1.5 text-right" style={{ borderColor: palette.axis }}>{r.leaves.length}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="border px-4 py-1.5 text-right font-semibold" style={{ borderColor: palette.axis }}>Total</td>
                    <td className="border px-4 py-1.5" style={{ borderColor: palette.axis }} />
                    <td className="border px-4 py-1.5 text-right font-semibold" style={{ borderColor: palette.axis }}>{total}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-3 text-center text-xs" style={{ color: palette.muted }}>
                Read each row left to right: stem 4, leaf 5 means 45. The leaves are sorted, so the shape of the data shows like a sideways histogram.
              </p>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="stem-and-leaf-plot" title={settings.title || "Stem-and-Leaf Plot"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} showSvg={false} />
          </div>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least one number to draw the plot.</p>
      )}

      {rows.length ? (
        <Card title="How the plot is built — step by step">
          <Steps
            title="Working"
            items={[
              <>Sort all {total} values from smallest to largest.</>,
              <>Split each value into a stem (everything except the last digit) and a leaf (the last digit). For example, 45 splits into stem 4 and leaf 5.</>,
              <>Group the leaves by their stem and write them in order, one row per stem.</>,
              <>The key says how to read it: {key}.</>,
              <>The count column adds up to {total} — the same as the number of values you entered, so no value is lost.</>,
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
