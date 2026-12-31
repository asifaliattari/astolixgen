"use client";

import { useMemo, useState } from "react";
import { rocFromPairs, rocFromScores, parseItems, parsePairs, parseScoreLabels, setOps, venn3Total, fmtChart } from "@/lib/charts";
import { fmt } from "@/lib/stats-basics";
import { Card, Field, PrivacyNote, btnGhost, inputCls } from "./ui";
import { DecimalsControl, StatGrid, Steps } from "./stats-shared";
import {
  CHART_COLORS,
  ChartExports,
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

/* ------------------------------------------------------------------ Venn SVGs */

function Venn2Svg({
  counts,
  labels,
  palette,
  fontSize,
  onRegion,
  onSet,
}: {
  counts: { onlyA: number; onlyB: number; both: number };
  labels: [string, string];
  palette: { text: string; muted: string };
  fontSize: number;
  onRegion?: (e: { clientX: number; clientY: number }, title: string, lines: { label: string; value: string }[]) => void;
  onSet?: (e: { clientX: number; clientY: number }, set: string, total: number) => void;
}) {
  const total = counts.onlyA + counts.onlyB + counts.both;
  const pct = (n: number) => (total ? `${((n / total) * 100).toFixed(1)}%` : "—");
  return (
    <svg width="100%" viewBox="0 0 760 440" className="block" role="img">
      <circle cx={300} cy={220} r={135} fill={CHART_COLORS[0]} fillOpacity={0.3} stroke={CHART_COLORS[0]} strokeWidth={2.5}
        onMouseMove={onSet ? (e) => onSet(e, labels[0], counts.onlyA + counts.both) : undefined} />
      <circle cx={460} cy={220} r={135} fill={CHART_COLORS[1]} fillOpacity={0.3} stroke={CHART_COLORS[1]} strokeWidth={2.5}
        onMouseMove={onSet ? (e) => onSet(e, labels[1], counts.onlyB + counts.both) : undefined} />
      <text x={300} y={70} textAnchor="middle" fontSize={fontSize + 2} fontWeight={700} fill={palette.text}>{labels[0]}</text>
      <text x={460} y={70} textAnchor="middle" fontSize={fontSize + 2} fontWeight={700} fill={palette.text}>{labels[1]}</text>
      <g
        onMouseMove={onRegion ? (e) => onRegion(e, `${labels[0]} only`, [{ label: "Count", value: String(counts.onlyA) }, { label: "Share", value: pct(counts.onlyA) }]) : undefined}
      >
        <text x={215} y={216} textAnchor="middle" fontSize={fontSize + 4} fontWeight={700} fill={palette.text}>{counts.onlyA}</text>
        <text x={215} y={238} textAnchor="middle" fontSize={fontSize} fill={palette.muted}>{pct(counts.onlyA)}</text>
      </g>
      <g
        onMouseMove={onRegion ? (e) => onRegion(e, `${labels[1]} only`, [{ label: "Count", value: String(counts.onlyB) }, { label: "Share", value: pct(counts.onlyB) }]) : undefined}
      >
        <text x={545} y={216} textAnchor="middle" fontSize={fontSize + 4} fontWeight={700} fill={palette.text}>{counts.onlyB}</text>
        <text x={545} y={238} textAnchor="middle" fontSize={fontSize} fill={palette.muted}>{pct(counts.onlyB)}</text>
      </g>
      <g
        onMouseMove={onRegion ? (e) => onRegion(e, `${labels[0]} and ${labels[1]}`, [{ label: "Count", value: String(counts.both) }, { label: "Share", value: pct(counts.both) }]) : undefined}
      >
        <text x={380} y={216} textAnchor="middle" fontSize={fontSize + 4} fontWeight={700} fill={palette.text}>{counts.both}</text>
        <text x={380} y={238} textAnchor="middle" fontSize={fontSize} fill={palette.muted}>{pct(counts.both)}</text>
      </g>
      <text x={380} y={410} textAnchor="middle" fontSize={fontSize} fill={palette.muted}>Total in union: {total}</text>
    </svg>
  );
}

function Venn3Svg({
  counts,
  labels,
  palette,
  fontSize,
  onRegion,
}: {
  counts: { onlyA: number; onlyB: number; onlyC: number; abOnly: number; acOnly: number; bcOnly: number; all: number };
  labels: [string, string, string];
  palette: { text: string; muted: string };
  fontSize: number;
  onRegion?: (e: { clientX: number; clientY: number }, title: string, lines: { label: string; value: string }[]) => void;
}) {
  const total = venn3Total(counts);
  const pct = (n: number) => (total ? `${((n / total) * 100).toFixed(1)}%` : "—");
  const region = (title: string, n: number) => (e: { clientX: number; clientY: number }) =>
    onRegion?.(e, title, [
      { label: "Count", value: String(n) },
      { label: "Share", value: pct(n) },
    ]);
  const num = (x: number, y: number, n: number, title: string) => (
    <g onMouseMove={region(title, n)}>
      <text x={x} y={y} textAnchor="middle" fontSize={fontSize + 3} fontWeight={700} fill={palette.text}>{n}</text>
      <text x={x} y={y + 20} textAnchor="middle" fontSize={fontSize - 1} fill={palette.muted}>{pct(n)}</text>
    </g>
  );
  return (
    <svg width="100%" viewBox="0 0 760 440" className="block" role="img">
      <circle cx={380} cy={150} r={135} fill={CHART_COLORS[0]} fillOpacity={0.28} stroke={CHART_COLORS[0]} strokeWidth={2.5} />
      <circle cx={290} cy={290} r={135} fill={CHART_COLORS[1]} fillOpacity={0.28} stroke={CHART_COLORS[1]} strokeWidth={2.5} />
      <circle cx={470} cy={290} r={135} fill={CHART_COLORS[2]} fillOpacity={0.28} stroke={CHART_COLORS[2]} strokeWidth={2.5} />
      <text x={380} y={28} textAnchor="middle" fontSize={fontSize + 2} fontWeight={700} fill={palette.text}>{labels[0]}</text>
      <text x={140} y={420} textAnchor="middle" fontSize={fontSize + 2} fontWeight={700} fill={palette.text}>{labels[1]}</text>
      <text x={620} y={420} textAnchor="middle" fontSize={fontSize + 2} fontWeight={700} fill={palette.text}>{labels[2]}</text>
      {num(380, 96, counts.onlyA, `${labels[0]} only`)}
      {num(212, 340, counts.onlyB, `${labels[1]} only`)}
      {num(548, 340, counts.onlyC, `${labels[2]} only`)}
      {num(322, 212, counts.abOnly, `${labels[0]} and ${labels[1]} only`)}
      {num(438, 212, counts.acOnly, `${labels[0]} and ${labels[2]} only`)}
      {num(380, 336, counts.bcOnly, `${labels[1]} and ${labels[2]} only`)}
      {num(380, 252, counts.all, `${labels[0]}, ${labels[1]} and ${labels[2]}`)}
    </svg>
  );
}

/* ------------------------------------------------------------------ Venn maker */

const VENN2_SAMPLE = { a: "A", b: "B", onlyA: "18", onlyB: "12", both: "9" };
const VENN3_SAMPLE = { a: "A", b: "B", c: "C", onlyA: "10", onlyB: "8", onlyC: "6", abOnly: "5", acOnly: "4", bcOnly: "3", all: "2" };

export function VennDiagramMaker() {
  const [sets, setSets] = useState<"2" | "3">("2");
  const [labels, setLabels] = useState<[string, string, string]>(["Students", "Athletes", "Musicians"]);
  const [c2, setC2] = useState(VENN2_SAMPLE);
  const [c3, setC3] = useState(VENN3_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Venn Diagram" });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);

  const num = (s: string) => {
    const v = Number(s);
    return Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  };
  const counts2 = { onlyA: num(c2.onlyA), onlyB: num(c2.onlyB), both: num(c2.both) };
  const counts3 = {
    onlyA: num(c3.onlyA), onlyB: num(c3.onlyB), onlyC: num(c3.onlyC),
    abOnly: num(c3.abOnly), acOnly: num(c3.acOnly), bcOnly: num(c3.bcOnly), all: num(c3.all),
  };
  const total2 = counts2.onlyA + counts2.onlyB + counts2.both;
  const total3 = venn3Total(counts3);
  const total = sets === "2" ? total2 : total3;

  const onRegion = (e: { clientX: number; clientY: number }, title: string, lines: { label: string; value: string }[]) => {
    const pos = relPos(e);
    tooltip.setHover({ x: pos.x, y: pos.y, title, lines });
  };
  const onSet = (e: { clientX: number; clientY: number }, set: string, setTotal: number) => {
    const pos = relPos(e);
    tooltip.setHover({ x: pos.x, y: pos.y, title: set, lines: [{ label: "Total in set", value: String(setTotal) }, { label: "Share of union", value: total ? `${((setTotal / total) * 100).toFixed(1)}%` : "—" }] });
  };

  const setTotals3 = [
    { label: labels[0], total: counts3.onlyA + counts3.abOnly + counts3.acOnly + counts3.all },
    { label: labels[1], total: counts3.onlyB + counts3.abOnly + counts3.bcOnly + counts3.all },
    { label: labels[2], total: counts3.onlyC + counts3.acOnly + counts3.bcOnly + counts3.all },
  ];

  const keyLines =
    sets === "2"
      ? [
          `${labels[0]} only: ${counts2.onlyA}`,
          `${labels[1]} only: ${counts2.onlyB}`,
          `Both: ${counts2.both}`,
          `${labels[0]} total: ${counts2.onlyA + counts2.both}`,
          `${labels[1]} total: ${counts2.onlyB + counts2.both}`,
          `Union total: ${total2}`,
        ]
      : [
          ...setTotals3.map((s) => `${s.label} total: ${s.total}`),
          `All three: ${counts3.all}`,
          `Union total: ${total3}`,
        ];

  const countInput = (label: string, value: string, onChange: (v: string) => void) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
      <input type="number" min={0} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Counts">
        <div className="mb-4 flex flex-wrap gap-2">
          <button type="button" className={sets === "2" ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setSets("2")}>
            2 sets
          </button>
          <button type="button" className={sets === "3" ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setSets("3")}>
            3 sets
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Set A label</span>
            <input className={inputCls} value={labels[0]} onChange={(e) => setLabels([e.target.value, labels[1], labels[2]])} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Set B label</span>
            <input className={inputCls} value={labels[1]} onChange={(e) => setLabels([labels[0], e.target.value, labels[2]])} />
          </label>
          {sets === "3" ? (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Set C label</span>
              <input className={inputCls} value={labels[2]} onChange={(e) => setLabels([labels[0], labels[1], e.target.value])} />
            </label>
          ) : null}
        </div>
        {sets === "2" ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {countInput(`${labels[0]} only`, c2.onlyA, (v) => setC2({ ...c2, onlyA: v }))}
            {countInput(`${labels[1]} only`, c2.onlyB, (v) => setC2({ ...c2, onlyB: v }))}
            {countInput("In both", c2.both, (v) => setC2({ ...c2, both: v }))}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {countInput(`${labels[0]} only`, c3.onlyA, (v) => setC3({ ...c3, onlyA: v }))}
            {countInput(`${labels[1]} only`, c3.onlyB, (v) => setC3({ ...c3, onlyB: v }))}
            {countInput(`${labels[2]} only`, c3.onlyC, (v) => setC3({ ...c3, onlyC: v }))}
            {countInput(`${labels[0]} & ${labels[1]} only`, c3.abOnly, (v) => setC3({ ...c3, abOnly: v }))}
            {countInput(`${labels[0]} & ${labels[2]} only`, c3.acOnly, (v) => setC3({ ...c3, acOnly: v }))}
            {countInput(`${labels[1]} & ${labels[2]} only`, c3.bcOnly, (v) => setC3({ ...c3, bcOnly: v }))}
            {countInput("In all three", c3.all, (v) => setC3({ ...c3, all: v }))}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">
          Enter the count for each region — each person or item counted exactly once, in the region that matches all the sets they belong to. The union total is {total}.
        </p>
      </Card>

      <Card title="Venn diagram">
        <ChartSettingsPanel settings={settings} onChange={setSettings} showAxes={false} />
        <div className="mt-5">
          <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle}>
            <div ref={containerRef} onMouseLeave={() => tooltip.setHover(null)}>
              {sets === "2" ? (
                <Venn2Svg counts={counts2} labels={[labels[0], labels[1]]} palette={palette} fontSize={settings.fontSize} onRegion={onRegion} onSet={onSet} />
              ) : (
                <Venn3Svg counts={counts3} labels={[labels[0], labels[1], labels[2]]} palette={palette} fontSize={settings.fontSize} onRegion={onRegion} />
              )}
              {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
            </div>
          </ChartWrap>
        </div>
        <div className="mt-4">
          <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="venn-diagram" title={settings.title || "Venn Diagram"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
        </div>
        <p className="mt-3 text-xs text-slate-500">Hover a region for its count and share of the union. The SVG download works because the diagram is drawn as an SVG.</p>
        <p className="mt-2 text-xs text-slate-500">Note: the SVG download captures the diagram only — the settings panel and buttons are not part of the image.</p>
      </Card>

      <Card title="How the totals are built — step by step">
        {sets === "2" ? (
          <Steps
            title="Working"
            items={[
              <>{labels[0]} total = {labels[0]} only + both = {counts2.onlyA} + {counts2.both} = {counts2.onlyA + counts2.both}.</>,
              <>{labels[1]} total = {labels[1]} only + both = {counts2.onlyB} + {counts2.both} = {counts2.onlyB + counts2.both}.</>,
              <>Union = {labels[0]} only + {labels[1]} only + both = {counts2.onlyA} + {counts2.onlyB} + {counts2.both} = {total2}.</>,
              <>Each share shown on the diagram is the region count divided by the union total ({total2}), times 100.</>,
            ]}
          />
        ) : (
          <Steps
            title="Working"
            items={[
              ...setTotals3.map((s) => (
                <span key={s.label}>
                  {s.label} total = its only-region + its two pair-regions + the centre = {s.total}.
                </span>
              )),
              <>Union = all seven regions added together = {total3}. Every item is counted exactly once.</>,
              <>Each share shown on the diagram is the region count divided by the union total ({total3}), times 100.</>,
            ]}
          />
        )}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Venn calculator */

const VENN_CALC_A = "Ali\nSara\nAhmed\nFatima\nBilal\nAyesha";
const VENN_CALC_B = "Sara\nAhmed\nHassan\nAyesha\nZainab";

export function VennDiagramCalculator() {
  const [textA, setTextA] = useState(VENN_CALC_A);
  const [textB, setTextB] = useState(VENN_CALC_B);
  const [labelA, setLabelA] = useState("Set A");
  const [labelB, setLabelB] = useState("Set B");
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "Venn Diagram — from your lists" });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);

  const itemsA = useMemo(() => [...new Set(parseItems(textA))], [textA]);
  const itemsB = useMemo(() => [...new Set(parseItems(textB))], [textB]);
  const ops = useMemo(() => setOps(itemsA, itemsB), [itemsA, itemsB]);
  const decimals = settings.decimals;

  const chip = (items: string[]) =>
    items.length ? (
      <span className="flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span key={it} className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200">
            {it}
          </span>
        ))}
      </span>
    ) : (
      <span className="text-sm text-slate-500">Empty set — no items.</span>
    );

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your two lists">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Field label="Set A label">
              <input className={inputCls} value={labelA} onChange={(e) => setLabelA(e.target.value)} />
            </Field>
            <div className="mt-3">
              <Field label="Set A items — one per line or comma separated">
                <textarea className={inputCls} rows={7} value={textA} onChange={(e) => setTextA(e.target.value)} />
              </Field>
            </div>
            <p className="mt-1 text-xs text-slate-500">{itemsA.length} distinct items</p>
          </div>
          <div>
            <Field label="Set B label">
              <input className={inputCls} value={labelB} onChange={(e) => setLabelB(e.target.value)} />
            </Field>
            <div className="mt-3">
              <Field label="Set B items — one per line or comma separated">
                <textarea className={inputCls} rows={7} value={textB} onChange={(e) => setTextB(e.target.value)} />
              </Field>
            </div>
            <p className="mt-1 text-xs text-slate-500">{itemsB.length} distinct items</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">Duplicates inside a list are counted once — a set has no repeats.</p>
      </Card>

      <Card title="Set operations — results">
        <StatGrid
          rows={[
            { label: `Union (${labelA} ∪ ${labelB})`, value: String(ops.union.length), note: "in either set" },
            { label: `Intersection (${labelA} ∩ ${labelB})`, value: String(ops.both.length), note: "in both sets" },
            { label: `${labelA} − ${labelB}`, value: String(ops.onlyA.length), note: `in ${labelA} only` },
            { label: `${labelB} − ${labelA}`, value: String(ops.onlyB.length), note: `in ${labelB} only` },
            { label: "Symmetric difference", value: String(ops.symmetricDifference.length), note: "in exactly one set" },
          ]}
        />
        <div className="mt-5 space-y-4">
          {[
            { label: `Union — ${ops.union.length} items`, items: ops.union },
            { label: `Intersection — ${ops.both.length} items`, items: ops.both },
            { label: `${labelA} − ${labelB} — ${ops.onlyA.length} items`, items: ops.onlyA },
            { label: `${labelB} − ${labelA} — ${ops.onlyB.length} items`, items: ops.onlyB },
            { label: `Symmetric difference — ${ops.symmetricDifference.length} items`, items: ops.symmetricDifference },
          ].map((r) => (
            <div key={r.label}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{r.label}</p>
              {chip(r.items)}
            </div>
          ))}
        </div>
        <Steps
          title="How each result is found"
          items={[
            <>Union: every distinct item that appears in {labelA} or {labelB} (or both). Count = {ops.onlyA.length} + {ops.onlyB.length} + {ops.both.length} = {ops.union.length}.</>,
            <>Intersection: only the items that appear in both lists — {ops.both.length} of them.</>,
            <>{labelA} − {labelB}: items in {labelA} that are not in {labelB} — {ops.onlyA.length}.</>,
            <>{labelB} − {labelA}: items in {labelB} that are not in {labelA} — {ops.onlyB.length}.</>,
            <>Symmetric difference: items in exactly one of the two sets = {ops.onlyA.length} + {ops.onlyB.length} = {ops.symmetricDifference.length}.</>,
          ]}
        />
        <div className="mt-4">
          <DecimalsControl decimals={decimals} onChange={(d) => setSettings({ ...settings, decimals: d })} />
        </div>
      </Card>

      <Card title="Venn diagram of your lists">
        <ChartSettingsPanel settings={settings} onChange={setSettings} showAxes={false} />
        <div className="mt-5">
          <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle}>
            <div ref={containerRef} onMouseLeave={() => tooltip.setHover(null)}>
              <Venn2Svg
                counts={{ onlyA: ops.onlyA.length, onlyB: ops.onlyB.length, both: ops.both.length }}
                labels={[labelA, labelB]}
                palette={palette}
                fontSize={settings.fontSize}
                onRegion={(e, title, lines) => {
                  const pos = relPos(e);
                  tooltip.setHover({ x: pos.x, y: pos.y, title, lines });
                }}
                onSet={(e, set, setTotal) => {
                  const pos = relPos(e);
                  tooltip.setHover({ x: pos.x, y: pos.y, title: set, lines: [{ label: "Total in set", value: String(setTotal) }] });
                }}
              />
              {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
            </div>
          </ChartWrap>
        </div>
        <div className="mt-4">
          <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="venn-diagram-lists" title={settings.title || "Venn Diagram"} subtitle={settings.subtitle} keyLines={[`Union: ${ops.union.length}`, `Intersection: ${ops.both.length}`, `${labelA} only: ${ops.onlyA.length}`, `${labelB} only: ${ops.onlyB.length}`]} assignment={settings.assignment} />
        </div>
        <p className="mt-3 text-xs text-slate-500">Hover a region for its count and share of the union.</p>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ ROC curve */

const ROC_SCORES_SAMPLE = "0.1, 0\n0.4, 0\n0.35, 1\n0.8, 1\n0.6, 0\n0.7, 1\n0.2, 0\n0.9, 1\n0.5, 0\n0.65, 1";
const ROC_PAIRS_SAMPLE = "0.0, 0.0\n0.1, 0.5\n0.3, 0.8\n0.6, 0.9\n1.0, 1.0";

function aucMeaning(auc: number): string {
  if (auc >= 0.9) return "Excellent — the test separates the two groups very well.";
  if (auc >= 0.8) return "Good — the test separates the groups well.";
  if (auc >= 0.7) return "Fair — the test has some ability to separate the groups.";
  if (auc >= 0.6) return "Poor — barely better than guessing.";
  return "No better than guessing (0.5) — the test does not separate the groups.";
}

export function RocCurveCalculator() {
  const [mode, setMode] = useState<"scores" | "pairs">("scores");
  const [scoresText, setScoresText] = useState(ROC_SCORES_SAMPLE);
  const [pairsText, setPairsText] = useState(ROC_PAIRS_SAMPLE);
  const [settings, setSettings] = useState<ChartSettings>({ ...DEFAULT_SETTINGS, title: "ROC Curve", xTitle: "False positive rate (1 − specificity)", yTitle: "True positive rate (sensitivity)", showValues: true });
  const tooltip = useChartTooltip();
  const { containerRef, relPos } = useTipAnchor();
  const { exportRef, svgRef } = useChartRefs();
  const palette = paletteFor(settings);
  const decimals = settings.decimals;

  const scoreRows = useMemo(() => parseScoreLabels(scoresText), [scoresText]);
  const pairRows = useMemo(() => parsePairs(pairsText), [pairsText]);

  /** Both modes normalised to one shape: points carry threshold (NaN in pairs mode). */
  const roc = useMemo(() => {
    if (mode === "scores") {
      const scores = scoreRows.rows.map((r) => r.score);
      const labels = scoreRows.rows.map((r) => r.label);
      if (scores.length < 2) return null;
      const r = rocFromScores(scores, labels);
      return {
        auc: r.auc,
        points: r.points.map((p) => ({ fpr: p.fpr, tpr: p.tpr, threshold: p.threshold })),
        bestThreshold: r.bestThreshold,
        bestYouden: r.bestYouden,
        nPos: r.nPos,
        nNeg: r.nNeg,
      };
    }
    const pairs = pairRows.rows.map((r) => ({ fpr: r.x, tpr: r.y })).filter((p) => p.fpr >= 0 && p.fpr <= 1 && p.tpr >= 0 && p.tpr <= 1);
    if (pairs.length < 2) return null;
    const r = rocFromPairs(pairs);
    return {
      auc: r.auc,
      points: r.points.map((p) => ({ fpr: p.fpr, tpr: p.tpr, threshold: NaN })),
      bestThreshold: NaN,
      bestYouden: NaN,
      nPos: NaN,
      nNeg: NaN,
    };
  }, [mode, scoreRows, pairRows]);

  const curvePoints = roc ? roc.points : [];

  const auc = roc ? roc.auc : NaN;
  const bestPoint = mode === "scores" && roc ? curvePoints.find((p) => Math.abs(p.tpr - p.fpr - roc.bestYouden) < 1e-9) : undefined;

  const keyLines = roc
    ? [
        `AUC = ${fmt(auc, decimals)} — ${aucMeaning(auc)}`,
        ...(mode === "scores"
          ? [
              `Positives (label 1): ${roc.nPos}, Negatives (label 0): ${roc.nNeg}`,
              `Best threshold by Youden's index: ${Number.isFinite(roc.bestThreshold) ? fmt(roc.bestThreshold, decimals) : "—"} (Youden's J = ${fmt(roc.bestYouden, decimals)})`,
            ]
          : [`Points plotted: ${curvePoints.length}`]),
      ]
    : [];

  // Step path through the ROC points (increasing FPR).
  const stepPath = (x: (v: number) => number, y: (v: number) => number) => {
    const pts = [...curvePoints].sort((a, b) => a.fpr - b.fpr);
    let d = `M ${x(0)},${y(0)}`;
    let prevTpr = 0;
    for (const p of pts) {
      d += ` L ${x(p.fpr)},${y(prevTpr)} L ${x(p.fpr)},${y(p.tpr)}`;
      prevTpr = p.tpr;
    }
    d += ` L ${x(1)},${y(prevTpr)} L ${x(1)},${y(1)}`;
    return d;
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data">
        <div className="mb-4 flex flex-wrap gap-2">
          <button type="button" className={mode === "scores" ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setMode("scores")}>
            Scores + true labels
          </button>
          <button type="button" className={mode === "pairs" ? "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink" : "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200"} onClick={() => setMode("pairs")}>
            TPR / FPR pairs
          </button>
        </div>
        {mode === "scores" ? (
          <>
            <Field label="One row per case: score, label (1 = positive, 0 = negative)">
              <textarea className={inputCls} rows={8} value={scoresText} onChange={(e) => setScoresText(e.target.value)} placeholder={"0.82, 1\n0.41, 0\n…"} />
            </Field>
            <p className="mt-2 text-xs text-slate-400">
              {scoreRows.rows.length} cases ({scoreRows.rows.filter((r) => r.label === 1).length} positive, {scoreRows.rows.filter((r) => r.label === 0).length} negative)
              {scoreRows.invalid.length ? ` — ${scoreRows.invalid.length} rows ignored (not "score, label")` : ""}
            </p>
          </>
        ) : (
          <>
            <Field label="One row per point: FPR, TPR (both between 0 and 1)">
              <textarea className={inputCls} rows={8} value={pairsText} onChange={(e) => setPairsText(e.target.value)} placeholder={"0.0, 0.0\n0.1, 0.5\n…"} />
            </Field>
            <p className="mt-2 text-xs text-slate-400">
              {pairRows.rows.length} points
              {pairRows.invalid.length ? ` — ${pairRows.invalid.length} rows ignored` : ""}
            </p>
          </>
        )}
        <p className="mt-3 text-xs text-slate-500">A higher score should mean "more likely positive". The curve is built by sweeping the threshold from high to low and counting true and false positives at each step.</p>
      </Card>

      {roc && curvePoints.length >= 2 ? (
        <Card title="ROC curve">
          <ChartSettingsPanel settings={settings} onChange={setSettings} />
          <div className="mt-5">
            <ChartWrap exportRef={exportRef} palette={palette} title={settings.title} subtitle={settings.subtitle}>
              <div ref={containerRef}>
                <svg ref={svgRef} width="100%" viewBox="0 0 760 460" className="block" role="img" onClick={tooltip.clearPin}>
                  {(() => {
                    const margin = { top: 24, right: 24, bottom: 56, left: 64 };
                    const plotW = 760 - margin.left - margin.right;
                    const plotH = 460 - margin.top - margin.bottom;
                    const x = (v: number) => margin.left + v * plotW;
                    const y = (v: number) => margin.top + plotH - v * plotH;
                    const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1];
                    return (
                      <g>
                        {settings.showGrid &&
                          ticks.map((t) => (
                            <g key={t}>
                              <line x1={margin.left} x2={760 - margin.right} y1={y(t)} y2={y(t)} stroke={palette.grid} strokeWidth={1} />
                              <line x1={x(t)} x2={x(t)} y1={margin.top} y2={460 - margin.bottom} stroke={palette.grid} strokeWidth={1} />
                            </g>
                          ))}
                        <line x1={margin.left} x2={760 - margin.right} y1={460 - margin.bottom} y2={460 - margin.bottom} stroke={palette.axis} strokeWidth={1.5} />
                        <line x1={margin.left} x2={margin.left} y1={margin.top} y2={460 - margin.bottom} stroke={palette.axis} strokeWidth={1.5} />
                        {ticks.map((t) => (
                          <g key={`t${t}`}>
                            <text x={margin.left - 8} y={y(t) + 4} textAnchor="end" fontSize={settings.fontSize} fill={palette.muted}>{t.toFixed(1)}</text>
                            <text x={x(t)} y={460 - margin.bottom + 18} textAnchor="middle" fontSize={settings.fontSize} fill={palette.muted}>{t.toFixed(1)}</text>
                          </g>
                        ))}
                        <text x={margin.left + plotW / 2} y={460 - 6} textAnchor="middle" fontSize={settings.fontSize + 1} fontWeight={600} fill={palette.text}>
                          {settings.xTitle || "False positive rate (1 − specificity)"}
                        </text>
                        <text x={14} y={margin.top + plotH / 2} textAnchor="middle" fontSize={settings.fontSize + 1} fontWeight={600} fill={palette.text} transform={`rotate(-90 14 ${margin.top + plotH / 2})`}>
                          {settings.yTitle || "True positive rate (sensitivity)"}
                        </text>
                        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={palette.muted} strokeWidth={1.5} strokeDasharray="6 5" />
                        <text x={x(0.62)} y={y(0.5)} fontSize={settings.fontSize} fill={palette.muted}>Chance (AUC = 0.5)</text>
                        <path d={stepPath(x, y)} fill="none" stroke={CHART_COLORS[0]} strokeWidth={2.5} strokeLinejoin="round" />
                        {curvePoints.map((p, i) => (
                          <circle
                            key={i}
                            cx={x(p.fpr)}
                            cy={y(p.tpr)}
                            r={bestPoint && p === bestPoint ? 7 : 4.5}
                            fill={bestPoint && p === bestPoint ? CHART_COLORS[2] : palette.bg}
                            stroke={bestPoint && p === bestPoint ? CHART_COLORS[2] : CHART_COLORS[0]}
                            strokeWidth={2}
                            onMouseMove={(e) => {
                              const pos = relPos(e);
                              tooltip.setHover({
                                x: pos.x,
                                y: pos.y,
                                title: mode === "scores" ? `Threshold ${Number.isFinite(p.threshold) ? fmt(p.threshold, decimals) : "—"}` : "ROC point",
                                lines: [
                                  { label: "True positive rate", value: fmt(p.tpr, decimals) },
                                  { label: "False positive rate", value: fmt(p.fpr, decimals) },
                                  ...(mode === "scores" && Number.isFinite(p.threshold) ? [{ label: "Threshold", value: fmt(p.threshold, decimals) }] : []),
                                ],
                              });
                            }}
                            onMouseLeave={() => tooltip.setHover(null)}
                            onClick={(e) => {
                              const pos = relPos(e);
                              tooltip.setPinned({
                                x: pos.x,
                                y: pos.y,
                                title: mode === "scores" ? `Threshold ${Number.isFinite(p.threshold) ? fmt(p.threshold, decimals) : "—"}` : "ROC point",
                                lines: [
                                  { label: "True positive rate", value: fmt(p.tpr, decimals) },
                                  { label: "False positive rate", value: fmt(p.fpr, decimals) },
                                ],
                              });
                            }}
                          />
                        ))}
                        {bestPoint ? (
                          <text x={x(bestPoint.fpr) + 10} y={y(bestPoint.tpr) - 10} fontSize={settings.fontSize} fontWeight={700} fill={CHART_COLORS[2]}>
                            Best threshold {fmt(bestPoint.threshold, decimals)}
                          </text>
                        ) : null}
                        <text x={x(0.98)} y={y(0.08)} textAnchor="end" fontSize={settings.fontSize + 2} fontWeight={700} fill={palette.text}>
                          AUC = {fmt(auc, decimals)}
                        </text>
                      </g>
                    );
                  })()}
                </svg>
                {tooltip.effective ? <ChartTooltip info={tooltip.effective} width={760} /> : null}
              </div>
            </ChartWrap>
          </div>
          <div className="mt-4">
            <ChartExports exportRef={exportRef} svgRef={svgRef} fileBase="roc-curve" title={settings.title || "ROC Curve"} subtitle={settings.subtitle} keyLines={keyLines} assignment={settings.assignment} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Hover a point for its threshold, TPR and FPR. On touch, tap a point to pin it. The dashed line is chance (AUC = 0.5).</p>
        </Card>
      ) : (
        <p className="text-sm text-slate-400">Enter at least two valid rows to draw the curve.</p>
      )}

      {roc ? (
        <Card title="How the AUC is built — step by step">
          <StatGrid
            rows={[
              { label: "AUC (area under the ROC curve)", value: fmt(auc, decimals), note: aucMeaning(auc) },
              ...(mode === "scores"
                ? [
                    { label: "Best threshold (Youden's index)", value: Number.isFinite(roc.bestThreshold) ? fmt(roc.bestThreshold, decimals) : "—", note: `J = ${fmt(roc.bestYouden, decimals)}` },
                    { label: "Positives / Negatives", value: `${roc.nPos} / ${roc.nNeg}` },
                  ]
                : [{ label: "Points on the curve", value: String(curvePoints.length) }]),
            ]}
          />
          <Steps
            title="Working"
            items={[
              <>Each point on the curve is one threshold: every case with a score at or above it is called positive, the rest negative. TPR = true positives ÷ all real positives; FPR = false positives ÷ all real negatives.</>,
              <>The thresholds are swept from high to low, so the curve climbs from (0, 0) — nothing called positive — to (1, 1) — everything called positive.</>,
              <>AUC is the area under that curve, added up as trapezoids between neighbouring points. An AUC of {fmt(auc, decimals)} means: pick one random positive and one random negative case — the positive one has the higher score {Math.round(auc * 100)}% of the time.</>,
              ...(mode === "scores"
                ? [<>Youden's index J = TPR − FPR is largest at threshold {Number.isFinite(roc.bestThreshold) ? fmt(roc.bestThreshold, decimals) : "—"} (J = {fmt(roc.bestYouden, decimals)}) — that threshold best balances catching positives against false alarms.</>]
                : []),
              <>AUC = 1 is perfect separation; AUC = 0.5 is guessing. AUC below 0.5 means the scores run backwards — higher scores mark the negative group.</>,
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
