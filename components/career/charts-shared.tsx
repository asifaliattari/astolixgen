"use client";

import { useRef, useState, type ReactNode, type RefObject } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { MULTI_COLORS } from "@/lib/histogram";
import { parseLabeledValues, parsePairs, parseTriples } from "@/lib/charts";
import { btnGhost, inputCls, labelCls } from "./ui";
import { DecimalsControl } from "./stats-shared";

export const CHART_COLORS = MULTI_COLORS;

export function isLightHex(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/** Nice round step for axis ticks (1, 2, 2.5, 5, 10 × 10^n). */
export function niceStep(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const exp = Math.floor(Math.log10(raw));
  const f = raw / Math.pow(10, exp);
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * Math.pow(10, exp);
}

/** Nice ticks from min to max (at most ~6 ticks). */
export function niceTicks(min: number, max: number, count = 6): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0];
  if (min === max) return [min - 1, min, min + 1];
  const step = niceStep((max - min) / (count - 1));
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.5; v += step) {
    ticks.push(Math.round(v / step) * step);
    if (ticks.length > 12) break;
  }
  return ticks;
}

/* ------------------------------------------------------------------ settings */

export interface ChartSettings {
  title: string;
  subtitle: string;
  xTitle: string;
  yTitle: string;
  bg: string;
  showGrid: boolean;
  showLegend: boolean;
  assignment: boolean;
  decimals: number;
  fontSize: number;
  showValues: boolean;
}

export const DEFAULT_SETTINGS: ChartSettings = {
  title: "",
  subtitle: "",
  xTitle: "",
  yTitle: "",
  bg: "#0f172a",
  showGrid: true,
  showLegend: true,
  assignment: false,
  decimals: 2,
  fontSize: 12,
  showValues: false,
};

export interface ChartPalette {
  text: string;
  muted: string;
  grid: string;
  axis: string;
  bg: string;
}

/** Effective colours for a chart: assignment mode forces a white background. */
export function paletteFor(settings: ChartSettings): ChartPalette {
  const bg = settings.assignment ? "#ffffff" : settings.bg;
  const light = isLightHex(bg);
  return {
    bg,
    text: light ? "#0f172a" : "#f1f5f9",
    muted: light ? "#475569" : "#94a3b8",
    grid: light ? "#0f172a22" : "#ffffff1f",
    axis: light ? "#334155" : "#64748b",
  };
}

export function ChartSettingsPanel({
  settings,
  onChange,
  showAxes = true,
}: {
  settings: ChartSettings;
  onChange: (s: ChartSettings) => void;
  showAxes?: boolean;
}) {
  const set = <K extends keyof ChartSettings>(k: K, v: ChartSettings[K]) => onChange({ ...settings, [k]: v });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className={labelCls}>Chart title</span>
        <input className={inputCls} value={settings.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Exam marks — Class 10A" />
      </label>
      <label className="block">
        <span className={labelCls}>Subtitle</span>
        <input className={inputCls} value={settings.subtitle} onChange={(e) => set("subtitle", e.target.value)} placeholder="Optional second line" />
      </label>
      {showAxes && (
        <>
          <label className="block">
            <span className={labelCls}>X-axis title</span>
            <input className={inputCls} value={settings.xTitle} onChange={(e) => set("xTitle", e.target.value)} placeholder="e.g. Subject" />
          </label>
          <label className="block">
            <span className={labelCls}>Y-axis title</span>
            <input className={inputCls} value={settings.yTitle} onChange={(e) => set("yTitle", e.target.value)} placeholder="e.g. Marks" />
          </label>
        </>
      )}
      <label className="block">
        <span className={labelCls}>Background colour</span>
        <span className="flex items-center gap-2">
          <input
            type="color"
            className="h-10 w-12 cursor-pointer rounded-lg border border-white/10 bg-white/5"
            value={settings.bg}
            onChange={(e) => set("bg", e.target.value)}
            disabled={settings.assignment}
          />
          <span className="text-xs text-slate-400">{settings.assignment ? "White in assignment mode" : settings.bg}</span>
        </span>
      </label>
      <label className="block">
        <span className={labelCls}>Font size</span>
        <select
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent/60"
          value={settings.fontSize}
          onChange={(e) => set("fontSize", Number(e.target.value))}
        >
          {[11, 12, 13, 14, 16].map((s) => (
            <option key={s} value={s}>
              {s}px
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2">
        <DecimalsControl decimals={settings.decimals} onChange={(d) => set("decimals", d)} />
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={settings.showGrid} onChange={(e) => set("showGrid", e.target.checked)} /> Gridlines
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={settings.showLegend} onChange={(e) => set("showLegend", e.target.checked)} /> Legend
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={settings.showValues} onChange={(e) => set("showValues", e.target.checked)} /> Values on chart
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-accent">
          <input type="checkbox" checked={settings.assignment} onChange={(e) => set("assignment", e.target.checked)} /> Assignment mode (white background, values shown)
        </label>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ tooltip */

export interface TooltipLine {
  label: string;
  value: string;
}

export interface TooltipData {
  x: number;
  y: number;
  title?: string;
  lines: TooltipLine[];
}

export function useChartTooltip() {
  const [hover, setHover] = useState<TooltipData | null>(null);
  const [pinned, setPinned] = useState<TooltipData | null>(null);
  return {
    hover,
    setHover,
    pinned,
    setPinned,
    effective: pinned ?? hover,
    clearPin: () => setPinned(null),
  };
}

export type ChartTooltipApi = ReturnType<typeof useChartTooltip>;

/** Tooltip bubble, positioned at the data point (clamped inside the chart). */
export function ChartTooltip({ info, width }: { info: TooltipData; width: number }) {
  const x = Math.max(120, Math.min(width - 120, info.x));
  const y = Math.max(70, info.y);
  return (
    <div
      className="pointer-events-none absolute z-10 w-60 -translate-x-1/2 rounded-xl border border-white/15 bg-slate-900/95 px-3.5 py-2.5 text-xs leading-relaxed shadow-xl"
      style={{ left: x, top: y, transform: "translate(-50%, calc(-100% - 10px))" }}
    >
      {info.title ? <p className="mb-1 font-semibold text-white">{info.title}</p> : null}
      {info.lines.map((l) => (
        <p key={l.label} className="flex justify-between gap-3">
          <span className="text-slate-400">{l.label}</span>
          <span className="font-semibold text-white">{l.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ legend */

export function ChartLegend({ items, textColor }: { items: { name: string; color: string }[]; textColor: string }) {
  if (!items.length) return null;
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
      {items.map((it) => (
        <span key={it.name} className="inline-flex items-center gap-1.5 text-xs" style={{ color: textColor }}>
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: it.color }} />
          {it.name}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ exports */

export function ChartExports({
  exportRef,
  svgRef,
  fileBase,
  title,
  subtitle,
  keyLines,
  assignment,
  showSvg = true,
}: {
  exportRef: RefObject<HTMLDivElement>;
  svgRef: RefObject<SVGSVGElement>;
  fileBase: string;
  title: string;
  subtitle: string;
  keyLines: string[];
  assignment: boolean;
  /** False for tools whose chart is a table, not an SVG (e.g. stem-and-leaf). */
  showSvg?: boolean;
}) {
  const [status, setStatus] = useState("");
  const flash = (msg: string) => setStatus(msg);

  const pngDataUrl = async (pixelRatio: number) => {
    if (!exportRef.current) throw new Error("no chart");
    return toPng(exportRef.current, { pixelRatio, cacheBust: true });
  };

  const downloadPng = async () => {
    try {
      flash("Making PNG…");
      const dataUrl = await pngDataUrl(2);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${fileBase}.png`;
      a.click();
      flash("PNG downloaded ✓ — 2× resolution, labels and values included.");
    } catch {
      flash("Could not make the PNG — try Download SVG instead.");
    }
  };

  const copyImage = async () => {
    try {
      flash("Copying graph…");
      const dataUrl = await pngDataUrl(2);
      const blob = await (await fetch(dataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      flash("Graph copied as an image ✓ — paste it straight into Word (Ctrl+V).");
    } catch {
      flash("Copy failed in this browser — use Download PNG, then insert the file into Word.");
    }
  };

  const downloadSvg = async () => {
    try {
      if (!svgRef.current) return;
      const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      const text = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${text}`], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileBase}.svg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      flash("SVG downloaded ✓ — scales without losing sharpness.");
    } catch {
      flash("Could not make the SVG — try Download PNG instead.");
    }
  };

  const exportPdf = async () => {
    try {
      flash("Making PDF…");
      const dataUrl = await pngDataUrl(3);
      const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      pdf.setFontSize(16);
      pdf.text(title || fileBase, 36, 36);
      if (subtitle.trim()) {
        pdf.setFontSize(11);
        pdf.text(subtitle, 36, 54);
      }
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("image load failed"));
      });
      const maxW = pageW - 72;
      const maxH = pageH - 110;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      pdf.addImage(dataUrl, "PNG", (pageW - img.width * scale) / 2, 66, img.width * scale, img.height * scale);
      if (keyLines.length) {
        pdf.addPage();
        let y = 48;
        pdf.setFontSize(13);
        pdf.text("Key numbers", 36, y);
        y += 22;
        pdf.setFontSize(10);
        for (const line of keyLines) {
          const wrapped = pdf.splitTextToSize(line, pageW - 72);
          for (const ln of wrapped) {
            pdf.text(ln, 36, y);
            y += 13;
            if (y > pageH - 40) {
              pdf.addPage();
              y = 48;
            }
          }
          y += 4;
        }
      }
      pdf.save(`${fileBase}.pdf`);
      flash("PDF downloaded ✓ — chart plus key numbers.");
    } catch {
      flash("Could not make the PDF — try Download PNG instead.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={btnGhost} onClick={copyImage}>
        {assignment ? "Copy graph for Word" : "Copy graph as image"}
      </button>
      <button type="button" className={btnGhost} onClick={downloadPng}>
        Download PNG (2×)
      </button>
      {showSvg ? (
        <button type="button" className={btnGhost} onClick={downloadSvg}>
          Download SVG
        </button>
      ) : null}
      <button type="button" className={btnGhost} onClick={exportPdf}>
        Download PDF
      </button>
      {status ? <span className="text-xs text-slate-400">{status}</span> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ cartesian frame */

export interface FrameMargin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function CartesianFrame({
  width,
  height,
  margin,
  xMin,
  xMax,
  yMin,
  yMax,
  xTitle,
  yTitle,
  grid,
  palette,
  fontSize,
  xTicks,
  yTicks,
  yTickLabels,
  svgRef,
  onBackgroundClick,
  children,
}: {
  width: number;
  height: number;
  margin: FrameMargin;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xTitle?: string;
  yTitle?: string;
  grid: boolean;
  palette: ChartPalette;
  fontSize: number;
  /** Categorical x labels: value = position index, label = text. */
  xTicks?: { value: number; label: string }[];
  yTicks?: number[];
  /** Categorical y labels: value = position index, label = text. */
  yTickLabels?: { value: number; label: string }[];
  onBackgroundClick?: () => void;
  /** Forwarded to the <svg> so the export bar can serialise it. */
  svgRef?: RefObject<SVGSVGElement>;
  children: (x: (v: number) => number, y: (v: number) => number, plotW: number, plotH: number) => ReactNode;
}) {
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const x = (v: number) => margin.left + ((v - xMin) / (xMax - xMin || 1)) * plotW;
  const y = (v: number) => margin.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const yt = yTicks ?? niceTicks(yMin, yMax);
  const tickFmt = (v: number) => {
    const s = v.toFixed(2);
    return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
  };
  const yLabels = yTickLabels ?? yt.map((t) => ({ value: t, label: tickFmt(t) }));
  return (
    <svg
      ref={svgRef}
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      className="block"
      role="img"
      onClick={onBackgroundClick}
    >
      {grid &&
        yLabels.map((t) => (
          <line key={`gy${t.value}`} x1={margin.left} x2={width - margin.right} y1={y(t.value)} y2={y(t.value)} stroke={palette.grid} strokeWidth={1} />
        ))}
      {grid &&
        (xTicks ?? niceTicks(xMin, xMax)).map((t) => {
          const v = typeof t === "number" ? t : t.value;
          return <line key={`gx${v}`} x1={x(v)} x2={x(v)} y1={margin.top} y2={height - margin.bottom} stroke={palette.grid} strokeWidth={1} />;
        })}
      <line x1={margin.left} x2={width - margin.right} y1={height - margin.bottom} y2={height - margin.bottom} stroke={palette.axis} strokeWidth={1.5} />
      <line x1={margin.left} x2={margin.left} y1={margin.top} y2={height - margin.bottom} stroke={palette.axis} strokeWidth={1.5} />
      {yLabels.map((t) => (
        <text key={`yt${t.value}`} x={margin.left - 8} y={y(t.value) + fontSize * 0.35} textAnchor="end" fontSize={fontSize} fill={palette.muted}>
          {t.label}
        </text>
      ))}
      {(xTicks ?? niceTicks(xMin, xMax).map((v) => ({ value: v, label: tickFmt(v) }))).map((t) => (
        <text
          key={`xt${t.value}`}
          x={x(t.value)}
          y={height - margin.bottom + 18}
          textAnchor="middle"
          fontSize={fontSize}
          fill={palette.muted}
        >
          {t.label}
        </text>
      ))}
      {xTitle ? (
        <text x={margin.left + plotW / 2} y={height - 6} textAnchor="middle" fontSize={fontSize + 1} fontWeight={600} fill={palette.text}>
          {xTitle}
        </text>
      ) : null}
      {yTitle ? (
        <text
          x={14}
          y={margin.top + plotH / 2}
          textAnchor="middle"
          fontSize={fontSize + 1}
          fontWeight={600}
          fill={palette.text}
          transform={`rotate(-90 14 ${margin.top + plotH / 2})`}
        >
          {yTitle}
        </text>
      ) : null}
      {children(x, y, plotW, plotH)}
    </svg>
  );
}

/* ------------------------------------------------------------------ chart wrapper */

export function ChartWrap({
  exportRef,
  palette,
  title,
  subtitle,
  legend,
  children,
}: {
  exportRef: RefObject<HTMLDivElement>;
  palette: ChartPalette;
  title: string;
  subtitle: string;
  legend?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div ref={exportRef} className="rounded-xl px-4 py-4" style={{ background: palette.bg }}>
      {title ? (
        <h3 className="text-center font-display text-lg font-bold" style={{ color: palette.text }}>
          {title}
        </h3>
      ) : null}
      {subtitle ? (
        <p className="mt-1 text-center text-sm" style={{ color: palette.muted }}>
          {subtitle}
        </p>
      ) : null}
      <div className="relative mt-2">{children}</div>
      {legend}
    </div>
  );
}

/** Refs + status shared by every chart tool's export bar. */
export function useChartRefs() {
  const exportRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  return { exportRef, svgRef };
}

/** Anchor for tooltip positioning: mouse position relative to a container. */
export function useTipAnchor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const relPos = (e: { clientX: number; clientY: number }) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  return { containerRef, relPos };
}

/* ------------------------------------------------------------------ series editors */

export interface TextSeries {
  name: string;
  text: string;
}

/** One textarea per series, each line "Category, Value". */
export function LabeledSeriesEditor({
  series,
  onChange,
  sampleSeries,
  maxSeries = 5,
}: {
  series: TextSeries[];
  onChange: (s: TextSeries[]) => void;
  sampleSeries: TextSeries[];
  maxSeries?: number;
}) {
  return (
    <SeriesEditorBase
      series={series}
      onChange={onChange}
      sampleSeries={sampleSeries}
      maxSeries={maxSeries}
      rowHint="Category, Value"
      parseCount={(t) => parseLabeledValues(t).rows.length}
      parseInvalid={(t) => parseLabeledValues(t).invalid.length}
    />
  );
}

/** One textarea per series, each line "x, y". */
export function PairSeriesEditor({
  series,
  onChange,
  sampleSeries,
  maxSeries = 5,
}: {
  series: TextSeries[];
  onChange: (s: TextSeries[]) => void;
  sampleSeries: TextSeries[];
  maxSeries?: number;
}) {
  return (
    <SeriesEditorBase
      series={series}
      onChange={onChange}
      sampleSeries={sampleSeries}
      maxSeries={maxSeries}
      rowHint="x, y"
      parseCount={(t) => parsePairs(t).rows.length}
      parseInvalid={(t) => parsePairs(t).invalid.length}
    />
  );
}

/** One textarea per series, each line "x, y, size". */
export function TripleSeriesEditor({
  series,
  onChange,
  sampleSeries,
  maxSeries = 5,
}: {
  series: TextSeries[];
  onChange: (s: TextSeries[]) => void;
  sampleSeries: TextSeries[];
  maxSeries?: number;
}) {
  return (
    <SeriesEditorBase
      series={series}
      onChange={onChange}
      sampleSeries={sampleSeries}
      maxSeries={maxSeries}
      rowHint="x, y, size"
      parseCount={(t) => parseTriples(t).rows.length}
      parseInvalid={(t) => parseTriples(t).invalid.length}
    />
  );
}

function SeriesEditorBase({
  series,
  onChange,
  sampleSeries,
  maxSeries,
  rowHint,
  parseCount,
  parseInvalid,
}: {
  series: TextSeries[];
  onChange: (s: TextSeries[]) => void;
  sampleSeries: TextSeries[];
  maxSeries: number;
  rowHint: string;
  parseCount: (t: string) => number;
  parseInvalid: (t: string) => number;
}) {
  const setSeries = (i: number, patch: Partial<TextSeries>) =>
    onChange(series.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-4">
      {series.map((s, i) => (
        <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Series {i + 1} name</span>
                <input className={inputCls} value={s.name} onChange={(e) => setSeries(i, { name: e.target.value })} />
              </label>
            </div>
            <span className="mb-2 inline-block h-3 w-3 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            {series.length > 1 ? (
              <button type="button" className={btnGhost} onClick={() => onChange(series.filter((_, j) => j !== i))}>
                Remove
              </button>
            ) : null}
          </div>
          <div className="mt-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Series {i + 1} data — one row per line ({rowHint})</span>
              <textarea className={inputCls} rows={5} value={s.text} onChange={(e) => setSeries(i, { text: e.target.value })} placeholder={`Maths, 82\nEnglish, 74`} />
            </label>
            <p className="mt-1 text-xs text-slate-500">
              {parseCount(s.text)} rows
              {parseInvalid(s.text) ? ` — ${parseInvalid(s.text)} ignored (not in "${rowHint}" form)` : ""}
            </p>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {series.length < maxSeries ? (
          <button type="button" className={btnGhost} onClick={() => onChange([...series, { name: `Series ${series.length + 1}`, text: "" }])}>
            + Add series
          </button>
        ) : null}
        <button type="button" className={btnGhost} onClick={() => onChange(sampleSeries)}>
          Load sample data
        </button>
      </div>
    </div>
  );
}
