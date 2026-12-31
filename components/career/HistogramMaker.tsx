"use client";

import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import {
  parseCSVText,
  parsePastedText,
  parseWorkbook,
  computeStats,
  computeBins,
  binOnEdges,
  edgesFromBins,
  removeOutliers,
  fmt,
  intervalLabel,
  frequencyTableCSV,
  frequencyTableAOA,
  SAMPLE_MARKS,
  MULTI_COLORS,
  BIN_RULE_LABELS,
  type ParsedDataset,
  type BinRule,
  type BinRow,
  type Stats,
} from "@/lib/histogram";
import { Card, Field, PrivacyNote, btnGhost, btnPrimary, downloadFile, inputCls, labelCls } from "./ui";

/* ------------------------------------------------------------------ types */

type HistType = "frequency" | "relative" | "percentage" | "cumulative";
type CompareMode = "overlay" | "side" | "stacked";

interface SeriesData {
  name: string;
  color: string;
  values: number[];
  removed: number[];
  stats: Stats;
  rows: BinRow[];
}

interface HoverInfo {
  ds: number;
  bin: number;
  x: number;
  y: number;
}

const HIST_TYPE_LABELS: Record<HistType, string> = {
  frequency: "Frequency",
  relative: "Relative frequency",
  percentage: "Percentage",
  cumulative: "Cumulative frequency",
};

const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: "Sans-serif", value: "system-ui, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Monospace", value: "ui-monospace, 'Courier New', monospace" },
];

/* --------------------------------------------------------------- helpers */

function niceStep(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const exp = Math.floor(Math.log10(raw));
  const f = raw / Math.pow(10, exp);
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * Math.pow(10, exp);
}

function isLightHex(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

function parseManualIntervals(text: string): { intervals: [number, number][]; error?: string } {
  const parts = text.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return { intervals: [], error: "Type at least one interval, e.g. 0-10." };
  const intervals: [number, number][] = [];
  for (const p of parts) {
    const m = /^(-?\d+(?:\.\d+)?)\s*[-–—]\s*(-?\d+(?:\.\d+)?)$/.exec(p);
    if (!m) return { intervals: [], error: `"${p}" is not an interval — use the form lower-upper, e.g. 0-10.` };
    const lo = Number(m[1]);
    const hi = Number(m[2]);
    if (!(hi > lo)) return { intervals: [], error: `Interval "${p}" has its upper end below its lower end.` };
    intervals.push([lo, hi]);
  }
  intervals.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < intervals.length; i++) {
    if (intervals[i][0] < intervals[i - 1][1]) {
      return { intervals: [], error: "Intervals overlap — each interval must start at or after the previous one ends." };
    }
  }
  return { intervals };
}

function yValueOf(row: BinRow, type: HistType): number {
  if (type === "relative") return row.relativeFrequency;
  if (type === "percentage") return row.percentage;
  if (type === "cumulative") return row.cumulativeFrequency;
  return row.frequency;
}

/* ------------------------------------------------------------- component */

export default function HistogramMaker() {
  const [dataset, setDataset] = useState<ParsedDataset | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [pasteText, setPasteText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Binning
  const [binRule, setBinRule] = useState<BinRule>("fd");
  const [binWidthStr, setBinWidthStr] = useState("5");
  const [binCountStr, setBinCountStr] = useState("10");
  const [manualText, setManualText] = useState("0-10, 10-20, 20-30, 30-40, 40-50, 50-60, 60-70, 70-80, 80-90, 90-100");
  const [minStr, setMinStr] = useState("");
  const [maxStr, setMaxStr] = useState("");
  const [histType, setHistType] = useState<HistType>("frequency");
  const [compareMode, setCompareMode] = useState<CompareMode>("overlay");
  const [dropOutliers, setDropOutliers] = useState(false);

  // Customisation
  const [title, setTitle] = useState("Histogram");
  const [subtitle, setSubtitle] = useState("");
  const [xTitle, setXTitle] = useState("");
  const [yTitle, setYTitle] = useState("");
  const [colorMap, setColorMap] = useState<Record<string, string>>({});
  const [borderColor, setBorderColor] = useState("#1e293b");
  const [borderWidth, setBorderWidth] = useState(1);
  const [bgColor, setBgColor] = useState("#0b101c");
  const [bgTransparent, setBgTransparent] = useState(false);
  const [gridlines, setGridlines] = useState(true);
  const [barGap, setBarGap] = useState(4);
  const [fontSize, setFontSize] = useState(13);
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [decimals, setDecimals] = useState(2);
  const [showLegend, setShowLegend] = useState(true);
  const [showValues, setShowValues] = useState(false);
  const [assignmentMode, setAssignmentMode] = useState(false);

  // Hover / touch tooltip
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [pinned, setPinned] = useState<HoverInfo | null>(null);

  const [activeTable, setActiveTable] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const numericCols = useMemo(
    () => (dataset ? dataset.columns.filter((c) => c.numeric) : []),
    [dataset],
  );

  /* ---------------------------------------------------------- data flow */

  const loadDataset = (ds: ParsedDataset) => {
    setDataset(ds);
    const nums = ds.columns.filter((c) => c.numeric).map((c) => c.index).slice(0, 4);
    setSelected(nums);
    setActiveTable(0);
    setError("");
    if (!nums.length) {
      setStatus("");
      setError("No numeric columns found in this file — the histogram needs a column of numbers. Check that the numbers are not stored as text.");
    } else {
      setStatus(`Loaded ${ds.fileName ?? "pasted data"} — ${nums.length} numeric column${nums.length > 1 ? "s" : ""} selected. Pick more columns below to compare them.`);
    }
  };

  const loadFile = async (file: File) => {
    setError("");
    setBusy(true);
    try {
      const name = file.name.toLowerCase();
      if (name.endsWith(".csv")) {
        loadDataset(parseCSVText(await file.text(), file.name));
      } else if (name.endsWith(".xls") || name.endsWith(".xlsx")) {
        loadDataset(parseWorkbook(await file.arrayBuffer(), file.name));
      } else {
        setError("That file type is not supported — upload a .csv, .xls or .xlsx file.");
      }
    } catch {
      setError("Could not read that file. Try opening it in Excel and saving it again as .xlsx or .csv, then re-upload.");
    } finally {
      setBusy(false);
    }
  };

  const loadPasted = () => {
    const ds = parsePastedText(pasteText);
    if (!ds.columns.length) { setError("Nothing to parse — paste some data first (copy a block from Excel, including the header row if you have one)."); return; }
    loadDataset(ds);
  };

  const loadSample = () => {
    const csv = "Exam marks (out of 100)\n" + SAMPLE_MARKS.join("\n");
    loadDataset(parseCSVText(csv, "Sample data — 50 exam marks"));
    setStatus("Sample data loaded: 50 student exam marks (out of 100). This is a built-in demo dataset — replace it with your own file to analyse your real data.");
  };

  const toggleColumn = (index: number) => {
    setSelected((prev) => {
      if (prev.includes(index)) return prev.filter((i) => i !== index);
      if (prev.length >= 6) { setError("Up to 6 columns can be compared at once."); return prev; }
      setError("");
      return [...prev, index];
    });
  };

  /* ------------------------------------------------------ derived series */

  const seriesBase = useMemo(() => {
    if (!dataset) return [];
    return selected
      .map((idx, i) => {
        const col = dataset.columns[idx];
        if (!col) return null;
        const { kept, removed } = dropOutliers ? removeOutliers(col.values) : { kept: col.values, removed: [] as number[] };
        return {
          name: col.name,
          color: colorMap[col.name] ?? MULTI_COLORS[i % MULTI_COLORS.length],
          values: kept,
          removed,
          stats: computeStats(kept),
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [dataset, selected, dropOutliers, colorMap]);

  const manual = useMemo(
    () => (binRule === "manual-intervals" ? parseManualIntervals(manualText) : { intervals: [] as [number, number][] }),
    [binRule, manualText],
  );

  const combined = useMemo(() => seriesBase.flatMap((s) => s.values), [seriesBase]);

  const binning = useMemo(() => {
    if (!combined.length) return null;
    const minOverride = minStr.trim() === "" ? undefined : Number(minStr);
    const maxOverride = maxStr.trim() === "" ? undefined : Number(maxStr);
    let min = Number.isFinite(minOverride) ? minOverride : undefined;
    let max = Number.isFinite(maxOverride) ? maxOverride : undefined;
    // An invalid range (max <= min) falls back to the automatic range
    // instead of blanking the chart — the warning is shown in the card.
    if (min !== undefined && max !== undefined && max <= min) { min = undefined; max = undefined; }
    if (binRule === "manual-intervals") {
      // Invalid intervals fall back to Freedman–Diaconis (the card says so).
      if (manual.error || !manual.intervals.length) {
        return computeBins(combined, { rule: "fd", minOverride: min, maxOverride: max });
      }
      return computeBins(combined, { rule: "manual-intervals", manualIntervals: manual.intervals, minOverride: min, maxOverride: max });
    }
    return computeBins(combined, {
      rule: binRule,
      binWidth: binRule === "manual-width" ? Number(binWidthStr) : undefined,
      binCount: binRule === "manual-count" ? Number(binCountStr) : undefined,
      minOverride: min,
      maxOverride: max,
    });
  }, [combined, binRule, binWidthStr, binCountStr, manual, minStr, maxStr]);

  const edges = useMemo(() => (binning ? edgesFromBins(binning.bins) : []), [binning]);

  const series: SeriesData[] = useMemo(
    () => seriesBase.map((s) => ({ ...s, rows: edges.length ? binOnEdges(s.values, edges) : [] })),
    [seriesBase, edges],
  );

  /* --------------------------------------------------------- chart geometry */

  const W = 900;
  const H = 540;
  const margin = { top: 84, right: 28, bottom: 78, left: 82 };
  const plotW = W - margin.left - margin.right;
  const plotH = H - margin.top - margin.bottom;

  const binMin = binning ? binning.min : 0;
  const binMax = binning ? binning.max : 1;

  const yMaxRaw = useMemo(() => {
    if (!series.length || !binning) return 1;
    if (histType === "cumulative") return Math.max(...series.map((s) => s.stats.n), 1);
    if (compareMode === "stacked") {
      let m = 0;
      for (let i = 0; i < binning.bins.length; i++) {
        const total = series.reduce((sum, s) => sum + yValueOf(s.rows[i], histType), 0);
        if (total > m) m = total;
      }
      return Math.max(m, 0.0001);
    }
    let m = 0;
    for (const s of series) for (const r of s.rows) { const v = yValueOf(r, histType); if (v > m) m = v; }
    return Math.max(m, 0.0001);
  }, [series, binning, histType, compareMode]);

  const { yMax, yTicks } = useMemo(() => {
    if (histType === "relative") {
      const max = Math.max(0.05, Math.ceil(yMaxRaw * 20) / 20);
      return { yMax: max, yTicks: [0, 0.25, 0.5, 0.75, 1].map((f) => f * max) };
    }
    if (histType === "percentage") {
      const max = Math.max(25, Math.ceil(yMaxRaw / 25) * 25);
      return { yMax: max, yTicks: [0, 0.25, 0.5, 0.75, 1].map((f) => f * max) };
    }
    const step = niceStep(yMaxRaw / 4);
    return { yMax: step * 4, yTicks: [0, 1, 2, 3, 4].map((i) => i * step) };
  }, [yMaxRaw, histType]);

  const xScale = (v: number) => margin.left + ((v - binMin) / (binMax - binMin || 1)) * plotW;
  const yScale = (v: number) => margin.top + plotH - (v / yMax) * plotH;

  const light = bgTransparent ? false : isLightHex(bgColor);
  const textColor = light ? "#0f172a" : "#f1f5f9";
  const mutedColor = light ? "#475569" : "#94a3b8";
  const gridColor = light ? "#0f172a22" : "#ffffff1f";
  const axisColor = light ? "#334155" : "#64748b";

  const autoXTitle = series.length === 1 ? series[0].name : series.length > 1 ? "Value" : "Value";
  const autoYTitle = HIST_TYPE_LABELS[histType];
  const displayXTitle = xTitle.trim() || autoXTitle;
  const displayYTitle = yTitle.trim() || autoYTitle;

  const tickFmt = (v: number) => {
    const s = v.toFixed(decimals);
    return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
  };

  const xTickStep = Math.max(1, Math.ceil(edges.length / 12));

  const relPos = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const tooltipInfo = pinned ?? hover;
  const tooltipRow = tooltipInfo ? series[tooltipInfo.ds]?.rows[tooltipInfo.bin] : null;
  const tooltipSeries = tooltipInfo ? series[tooltipInfo.ds] : null;

  const totalRemoved = seriesBase.reduce((s, x) => s + x.removed.length, 0);

  /* ------------------------------------------------------------- exports */

  const flash = (msg: string) => setStatus(msg);

  const pngDataUrl = async (pixelRatio: number) => {
    if (!exportRef.current) throw new Error("no chart");
    return toPng(exportRef.current, {
      pixelRatio,
      backgroundColor: bgTransparent ? undefined : bgColor,
      cacheBust: true,
    });
  };

  const downloadPng = async () => {
    try {
      flash("Making PNG…");
      const dataUrl = await pngDataUrl(2);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "histogram.png";
      a.click();
      flash("PNG downloaded ✓ — 2× resolution, labels and values included.");
    } catch {
      flash("Could not make the PNG — try Download SVG instead.");
    }
  };

  const copyGraphImage = async () => {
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
      a.download = "histogram.svg";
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
      pdf.text(title || "Histogram", 36, 36);
      if (subtitle.trim()) { pdf.setFontSize(11); pdf.text(subtitle, 36, 54); }
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("image load failed")); });
      const maxW = pageW - 72;
      const maxH = pageH - 110;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      pdf.addImage(dataUrl, "PNG", (pageW - img.width * scale) / 2, 66, img.width * scale, img.height * scale);

      // Page 2+: statistical summary + frequency table.
      pdf.addPage();
      let y = 48;
      pdf.setFontSize(13);
      pdf.text("Statistical summary", 36, y);
      y += 20;
      pdf.setFontSize(10);
      for (const s of series) {
        const st = s.stats;
        const modeText = st.modes.length ? st.modes.map((m) => fmt(m, decimals)).join(", ") : "No mode";
        const line = `${s.name}: n = ${st.n}, min = ${fmt(st.min, decimals)}, max = ${fmt(st.max, decimals)}, range = ${fmt(st.range, decimals)}, mean = ${fmt(st.mean, decimals)}, median = ${fmt(st.median, decimals)}, mode = ${modeText}, variance (sample) = ${fmt(st.variance, decimals)}, SD (sample) = ${fmt(st.sd, decimals)}`;
        const wrapped = pdf.splitTextToSize(line, pageW - 72);
        for (const ln of wrapped) { pdf.text(ln, 36, y); y += 13; if (y > pageH - 40) { pdf.addPage(); y = 48; } }
        y += 4;
      }
      if (binning) {
        pdf.text(`Bins: ${binning.binCount} · Bin width: ${Number.isFinite(binning.binWidth) ? fmt(binning.binWidth, decimals) : "varies (manual intervals)"} · Rule: ${binning.ruleUsed}`, 36, y);
        y += 22;
      }
      const active = series[activeTable] ?? series[0];
      if (active) {
        pdf.setFontSize(13);
        pdf.text(`Frequency distribution table — ${active.name}`, 36, y);
        y += 18;
        const cols = [36, 168, 268, 368, 448, 508, 588, 668];
        const heads = ["Class interval", "Lower b.", "Upper b.", "Midpoint", "Freq.", "Rel. freq.", "%", "Cum. freq."];
        const drawHeads = () => {
          pdf.setFontSize(9);
          heads.forEach((h, i) => pdf.text(h, cols[i], y));
          y += 13;
        };
        drawHeads();
        pdf.setFontSize(9);
        for (const r of active.rows) {
          const vals = [
            intervalLabel(r, decimals),
            fmt(r.lowerBoundary, decimals),
            fmt(r.upperBoundary, decimals),
            fmt(r.midpoint, decimals),
            String(r.frequency),
            r.relativeFrequency.toFixed(4),
            r.percentage.toFixed(2),
            String(r.cumulativeFrequency),
          ];
          vals.forEach((v, i) => pdf.text(v, cols[i], y));
          y += 13;
          if (y > pageH - 36) { pdf.addPage(); y = 48; drawHeads(); pdf.setFontSize(9); }
        }
        const total = active.rows.reduce((s, r) => s + r.frequency, 0);
        pdf.text(`Total: ${total} (equals ${active.stats.n} valid observations)`, 36, y + 6);
      }
      pdf.save("histogram.pdf");
      flash("PDF downloaded ✓ — chart, statistical summary and frequency table included.");
    } catch {
      flash("Could not make the PDF — try Download PNG instead.");
    }
  };

  const exportTableCSV = () => {
    const active = series[activeTable] ?? series[0];
    if (!active) return;
    downloadFile("histogram-frequency-table.csv", frequencyTableCSV(active.rows, decimals), "text/csv");
    flash("Frequency table downloaded as CSV ✓.");
  };

  const exportTableXLSX = () => {
    const active = series[activeTable] ?? series[0];
    if (!active) return;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(frequencyTableAOA(active.rows, decimals)), "Frequency table");
    const statsAOA: (string | number)[][] = [
      ["Dataset", "n", "Min", "Max", "Range", "Mean", "Median", "Mode", "Variance (sample)", "SD (sample)", "Bins", "Bin width"],
      ...series.map((s) => [
        s.name, s.stats.n, s.stats.min, s.stats.max, s.stats.range,
        Number(s.stats.mean.toFixed(4)), Number(s.stats.median.toFixed(4)),
        s.stats.modes.length ? s.stats.modes.join(", ") : "No mode",
        Number.isFinite(s.stats.variance) ? Number(s.stats.variance.toFixed(4)) : "—",
        Number.isFinite(s.stats.sd) ? Number(s.stats.sd.toFixed(4)) : "—",
        binning?.binCount ?? "—",
        binning && Number.isFinite(binning.binWidth) ? Number(binning.binWidth.toFixed(4)) : "varies",
      ]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statsAOA), "Statistics");
    XLSX.writeFile(wb, "histogram-frequency-table.xlsx");
    flash("Frequency table downloaded as Excel (.xlsx) ✓ — with a Statistics sheet.");
  };

  const copyTableWord = async () => {
    const active = series[activeTable] ?? series[0];
    if (!active) return;
    try {
      const head = ["Class interval", "Lower class boundary", "Upper class boundary", "Midpoint", "Frequency", "Relative frequency", "Percentage", "Cumulative frequency"];
      const htmlRows = active.rows.map((r) =>
        `<tr>${[
          intervalLabel(r, decimals), fmt(r.lowerBoundary, decimals), fmt(r.upperBoundary, decimals),
          fmt(r.midpoint, decimals), r.frequency, r.relativeFrequency.toFixed(4),
          r.percentage.toFixed(2), r.cumulativeFrequency,
        ].map((v) => `<td>${v}</td>`).join("")}</tr>`,
      ).join("");
      const html = `<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:11pt"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${htmlRows}</table>`;
      const text = [head.join("\t"), ...active.rows.map((r) =>
        [intervalLabel(r, decimals), fmt(r.lowerBoundary, decimals), fmt(r.upperBoundary, decimals), fmt(r.midpoint, decimals), r.frequency, r.relativeFrequency.toFixed(4), r.percentage.toFixed(2), r.cumulativeFrequency].join("\t"),
      )].join("\n");
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" }),
        }),
      ]);
      flash("Frequency table copied ✓ — paste it into Word (Ctrl+V) and it arrives as a real table.");
    } catch {
      flash("Copy failed in this browser — use Download CSV, then open it in Excel.");
    }
  };

  const copySummary = async () => {
    const active = series[0];
    if (!active || !binning) return;
    const lines = series.map((s) => {
      const st = s.stats;
      return `${s.name}: n=${st.n}, min=${fmt(st.min, decimals)}, max=${fmt(st.max, decimals)}, range=${fmt(st.range, decimals)}, mean=${fmt(st.mean, decimals)}, median=${fmt(st.median, decimals)}, mode=${st.modes.length ? st.modes.join(", ") : "no mode"}, variance (sample)=${fmt(st.variance, decimals)}, SD (sample)=${fmt(st.sd, decimals)}`;
    });
    lines.push(`Bins: ${binning.binCount}, bin width: ${Number.isFinite(binning.binWidth) ? fmt(binning.binWidth, decimals) : "varies"}, rule: ${binning.ruleUsed}`);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      flash("Statistical summary copied ✓.");
    } catch {
      flash("Copy failed — select the summary text and copy it manually.");
    }
  };

  /* ------------------------------------------------------------- render */

  const labelsOn = showValues || assignmentMode;
  const effectiveCompare: CompareMode = histType === "cumulative" && compareMode === "stacked" ? "overlay" : compareMode;
  const multi = series.length > 1;

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-300">
        <strong className="text-slate-100">No AI on this page — every number is calculated from your data.</strong>{" "}
        The histogram, the statistics and the frequency table are computed locally in your browser with textbook
        formulas. Nothing you upload is sent to a server, and no data is invented — blank, missing and invalid
        entries are counted and left out of the calculations, and the counts are shown to you.
      </p>

      {/* ---------------------------------------------------------- upload */}
      <Card title="1 · Upload your data">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void loadFile(f);
          }}
          className={`rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${dragOver ? "border-accent bg-accent/10" : "border-white/15 bg-white/[0.02]"}`}
        >
          <p className="font-display text-lg font-semibold text-white">Drag &amp; drop your CSV or Excel file here</p>
          <p className="mt-1 text-sm text-slate-400">.csv, .xls or .xlsx — the first row is read as headers when it contains column names.</p>
          <label className={`${btnPrimary} mt-4 cursor-pointer`}>
            {busy ? "Reading file…" : "Choose a file"}
            <input
              type="file"
              accept=".csv,.xls,.xlsx"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void loadFile(f);
              }}
            />
          </label>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className={btnGhost} onClick={loadSample}>Try sample data — 50 exam marks</button>
          </div>
        </div>

        <div className="mt-5">
          <Field label="Or paste data directly from Excel (copy a block, headers included)">
            <textarea
              className={inputCls}
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"Marks\n62\n71\n58\n84\n77\n…or paste several columns, tab-separated, exactly as Excel copies them."}
            />
          </Field>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={loadPasted} disabled={!pasteText.trim()}>
            Use pasted data
          </button>
        </div>

        {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
        {status && <p className="mt-3 text-sm text-emerald-300">{status}</p>}
        {dataset && dataset.notes.length > 0 && (
          <ul className="mt-3 space-y-1 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-sm text-amber-200">
            {dataset.notes.map((n, i) => <li key={i}>• {n}</li>)}
            <li>• These entries were excluded from every calculation — the observation counts below are valid values only.</li>
          </ul>
        )}
      </Card>

      {/* --------------------------------------------------- preview / columns */}
      {dataset && (
        <Card title="2 · Preview & choose columns">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                  {dataset.headers.map((h, i) => <th key={i} className="py-2 pr-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {dataset.rows.slice(0, 8).map((row, ri) => (
                  <tr key={ri} className="border-b border-white/5 text-slate-300">
                    {dataset.headers.map((_, ci) => (
                      <td key={ci} className="py-2 pr-3">{row[ci] === null || row[ci] === "" ? <span className="text-slate-600">—</span> : String(row[ci])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Showing the first {Math.min(8, dataset.rows.length)} of {dataset.rows.length} rows
            {dataset.sheetName ? ` · Sheet: ${dataset.sheetName}` : ""} · {dataset.fileName ?? "Pasted data"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {dataset.columns.map((c) => (
              <label
                key={c.index}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs ${!c.numeric ? "cursor-not-allowed border-white/10 text-slate-600" : selected.includes(c.index) ? "border-accent/60 bg-accent/10 text-accent" : "border-white/15 bg-white/[0.03] text-slate-300"}`}
              >
                <input
                  type="checkbox"
                  className="mr-1.5 align-middle"
                  disabled={!c.numeric}
                  checked={selected.includes(c.index)}
                  onChange={() => toggleColumn(c.index)}
                />
                {c.name} — {c.numeric ? `${c.validCount} values` : "not numeric"}
                {c.numeric && c.invalidCount > 0 ? ` · ${c.invalidCount} invalid` : ""}
                {c.numeric && c.blankCount > 0 ? ` · ${c.blankCount} blank` : ""}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">Tick up to 6 numeric columns to compare them on the same bins. The histogram updates automatically.</p>
        </Card>
      )}

      {/* ------------------------------------------------------ binning */}
      {series.length > 0 && binning && (
        <Card title="3 · Bins & histogram type">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Bin rule">
              <select className={inputCls} value={binRule} onChange={(e) => setBinRule(e.target.value as BinRule)}>
                {(Object.keys(BIN_RULE_LABELS) as BinRule[]).map((r) => (
                  <option key={r} value={r}>{BIN_RULE_LABELS[r]}</option>
                ))}
              </select>
            </Field>
            {binRule === "manual-width" && (
              <Field label="Custom bin width">
                <input className={inputCls} type="number" min="0" step="any" value={binWidthStr} onChange={(e) => setBinWidthStr(e.target.value)} />
              </Field>
            )}
            {binRule === "manual-count" && (
              <Field label="Number of bins (1–200)">
                <input className={inputCls} type="number" min="1" max="200" step="1" value={binCountStr} onChange={(e) => setBinCountStr(e.target.value)} />
              </Field>
            )}
            <Field label="Histogram type">
              <select className={inputCls} value={histType} onChange={(e) => setHistType(e.target.value as HistType)}>
                <option value="frequency">Frequency</option>
                <option value="relative">Relative frequency</option>
                <option value="percentage">Percentage</option>
                <option value="cumulative">Cumulative frequency</option>
              </select>
            </Field>
            {multi && (
              <Field label="Compare multiple columns">
                <select className={inputCls} value={compareMode} onChange={(e) => setCompareMode(e.target.value as CompareMode)}>
                  <option value="overlay">Overlay (transparent bars)</option>
                  <option value="side">Side-by-side</option>
                  <option value="stacked">Stacked</option>
                </select>
              </Field>
            )}
            <Field label="Minimum (blank = automatic)">
              <input className={inputCls} type="number" step="any" value={minStr} onChange={(e) => setMinStr(e.target.value)} placeholder={fmt(binning.min, decimals)} />
            </Field>
            <Field label="Maximum (blank = automatic)">
              <input className={inputCls} type="number" step="any" value={maxStr} onChange={(e) => setMaxStr(e.target.value)} placeholder={fmt(binning.max, decimals)} />
            </Field>
          </div>
          {binRule === "manual-intervals" && (
            <div className="mt-4">
              <Field label="Manual class intervals — one per line or comma-separated, e.g. 0-10, 10-20">
                <textarea className={inputCls} rows={3} value={manualText} onChange={(e) => setManualText(e.target.value)} />
              </Field>
              {manual.error && <p className="mt-2 text-sm text-rose-300">{manual.error} — showing the Freedman–Diaconis bins instead.</p>}
            </div>
          )}
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={dropOutliers} onChange={(e) => setDropOutliers(e.target.checked)} />
            Remove outliers (Tukey fences: outside Q1 − 1.5·IQR to Q3 + 1.5·IQR)
            {totalRemoved > 0 && <span className="text-amber-300">— {totalRemoved} value{totalRemoved === 1 ? "" : "s"} removed: {seriesBase.flatMap((s) => s.removed).map((v) => fmt(v, decimals)).join(", ")}</span>}
          </label>
          <p className="mt-3 text-sm text-slate-400">
            {binning.ruleUsed} {binning.binCount} bins, bin width {Number.isFinite(binning.binWidth) ? fmt(binning.binWidth, decimals) : "varies (manual intervals)"}.
            {binning.outsideCount > 0 && <span className="text-amber-300"> {binning.outsideCount} value{binning.outsideCount === 1 ? "" : "s"} fall outside your manual intervals and are excluded from the chart.</span>}
          </p>
          {histType === "cumulative" && compareMode === "stacked" && (
            <p className="mt-2 text-xs text-slate-500">Stacked bars do not apply to cumulative histograms — showing overlay instead.</p>
          )}
          {minStr.trim() !== "" && maxStr.trim() !== "" && Number(maxStr) <= Number(minStr) && (
            <p className="mt-2 text-sm text-amber-300">Maximum must be greater than minimum — using the automatic range instead.</p>
          )}
        </Card>
      )}

      {/* --------------------------------------------------- customisation */}
      {series.length > 0 && binning && (
        <Card title="4 · Customise the chart">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Chart title">
              <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Subtitle (optional)">
              <input className={inputCls} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="e.g. Exam marks, Class 10-A, 2026" />
            </Field>
            <Field label="X-axis title (blank = column name)">
              <input className={inputCls} value={xTitle} onChange={(e) => setXTitle(e.target.value)} placeholder={autoXTitle} />
            </Field>
            <Field label="Y-axis title (blank = automatic)">
              <input className={inputCls} value={yTitle} onChange={(e) => setYTitle(e.target.value)} placeholder={autoYTitle} />
            </Field>
            <Field label="Font">
              <select className={inputCls} value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </Field>
            <Field label={`Font size (${fontSize} pt)`}>
              <input className={inputCls} type="range" min="10" max="18" step="1" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
            </Field>
            <Field label={`Bar spacing (${barGap}%)`}>
              <input className={inputCls} type="range" min="0" max="30" step="1" value={barGap} onChange={(e) => setBarGap(Number(e.target.value))} />
            </Field>
            <Field label="Decimal places (0–4)">
              <input className={inputCls} type="number" min="0" max="4" step="1" value={decimals} onChange={(e) => setDecimals(Math.max(0, Math.min(4, Number(e.target.value) || 0)))} />
            </Field>
            <Field label="Bar border colour">
              <div className="flex items-center gap-2">
                <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-white/10 bg-white/5" />
                <input className={inputCls} value={borderColor} onChange={(e) => setBorderColor(e.target.value)} />
              </div>
            </Field>
            <Field label="Bar border width (px)">
              <input className={inputCls} type="number" min="0" max="4" step="1" value={borderWidth} onChange={(e) => setBorderWidth(Number(e.target.value) || 0)} />
            </Field>
            <Field label="Background colour">
              <div className="flex items-center gap-2">
                <input type="color" value={bgColor} onChange={(e) => { setBgColor(e.target.value); setBgTransparent(false); }} className="h-10 w-12 cursor-pointer rounded-lg border border-white/10 bg-white/5" disabled={bgTransparent} />
                <input className={inputCls} value={bgTransparent ? "transparent" : bgColor} onChange={(e) => { setBgColor(e.target.value); setBgTransparent(false); }} disabled={bgTransparent} />
              </div>
            </Field>
            <div className="flex flex-wrap items-center gap-4 pt-6 text-sm text-slate-300">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={bgTransparent} onChange={(e) => setBgTransparent(e.target.checked)} /> Transparent background
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={gridlines} onChange={(e) => setGridlines(e.target.checked)} /> Gridlines
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={showLegend} onChange={(e) => setShowLegend(e.target.checked)} /> Legend
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={showValues} onChange={(e) => setShowValues(e.target.checked)} /> Values on bars
              </label>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {series.map((s) => (
              <label key={s.name} className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="color"
                  value={s.color}
                  onChange={(e) => setColorMap((prev) => ({ ...prev, [s.name]: e.target.value }))}
                  className="h-9 w-11 cursor-pointer rounded-lg border border-white/10 bg-white/5"
                />
                Bar colour — {s.name}
              </label>
            ))}
          </div>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3">
            <input type="checkbox" className="mt-1" checked={assignmentMode} onChange={(e) => {
              const on = e.target.checked;
              setAssignmentMode(on);
              if (on) { setBgColor("#ffffff"); setBgTransparent(false); setShowValues(true); setGridlines(true); setFontSize(14); }
            }} />
            <span className="text-sm leading-relaxed text-slate-200">
              <strong>Assignment mode</strong> — clean academic style: white background, frequency values above
              every bar, clear class intervals, axis labels and title. Built for copying straight into Microsoft Word.
            </span>
          </label>
        </Card>
      )}

      {/* ---------------------------------------------------------- chart */}
      {series.length > 0 && binning && (
        <Card
          title="5 · Your histogram"
          action={
            <span className="text-xs text-slate-500">
              Hover or tap any bar for exact values
            </span>
          }
        >
          <div ref={containerRef} className="relative">
            <div ref={exportRef} style={{ background: bgTransparent ? "transparent" : bgColor }}>
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                width={W}
                height={H}
                className="h-auto w-full"
                role="img"
                aria-label={`${title} — histogram of ${series.map((s) => s.name).join(", ")}`}
                style={{ fontFamily }}
              >
                <rect x={0} y={0} width={W} height={H} fill={bgTransparent ? "transparent" : bgColor} />
                {/* Title / subtitle */}
                <text x={W / 2} y={32} textAnchor="middle" fill={textColor} fontSize={19} fontWeight={700}>{title}</text>
                {subtitle.trim() && (
                  <text x={W / 2} y={56} textAnchor="middle" fill={mutedColor} fontSize={fontSize}>{subtitle}</text>
                )}
                {/* Gridlines + Y ticks */}
                {gridlines && yTicks.map((t) => (
                  <line key={t} x1={margin.left} x2={W - margin.right} y1={yScale(t)} y2={yScale(t)} stroke={gridColor} strokeWidth={1} />
                ))}
                {/* Axes */}
                <line x1={margin.left} y1={margin.top} x2={margin.left} y2={margin.top + plotH} stroke={axisColor} strokeWidth={1.5} />
                <line x1={margin.left} y1={margin.top + plotH} x2={W - margin.right} y2={margin.top + plotH} stroke={axisColor} strokeWidth={1.5} />
                {yTicks.map((t) => (
                  <text key={t} x={margin.left - 10} y={yScale(t) + 4} textAnchor="end" fill={mutedColor} fontSize={fontSize - 1}>
                    {histType === "relative" ? t.toFixed(2) : histType === "percentage" ? `${Math.round(t)}` : Math.round(t)}
                  </text>
                ))}
                {/* X ticks */}
                {edges.map((e, i) => {
                  if (i % xTickStep !== 0 && i !== edges.length - 1) return null;
                  return (
                    <text key={i} x={xScale(e)} y={margin.top + plotH + 22} textAnchor="middle" fill={mutedColor} fontSize={fontSize - 1}>
                      {tickFmt(e)}
                    </text>
                  );
                })}
                {/* Axis titles */}
                <text x={W / 2} y={H - 16} textAnchor="middle" fill={textColor} fontSize={fontSize + 1} fontWeight={600}>{displayXTitle}</text>
                <text
                  x={20}
                  y={margin.top + plotH / 2}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={fontSize + 1}
                  fontWeight={600}
                  transform={`rotate(-90 20 ${margin.top + plotH / 2})`}
                >
                  {displayYTitle}
                </text>
                {/* Click empty plot area to unpin the tooltip (under the bars, so bars keep their own clicks) */}
                <rect
                  x={margin.left}
                  y={margin.top}
                  width={plotW}
                  height={plotH}
                  fill="transparent"
                  onClick={() => setPinned(null)}
                />
                {/* Bars */}
                {binning.bins.map((bin, bi) => {
                  const x0 = xScale(bin.lowerLimit);
                  const x1 = xScale(bin.upperLimit);
                  const fullW = Math.max(x1 - x0, 0);
                  const gap = (fullW * barGap) / 100;
                  if (effectiveCompare === "stacked") {
                    let acc = 0;
                    return (
                      <g key={bi}>
                        {series.map((s, di) => {
                          const v = yValueOf(s.rows[bi], histType);
                          const yTop = yScale(acc + v);
                          const yBot = yScale(acc);
                          acc += v;
                          const isHover = hover?.ds === di && hover?.bin === bi;
                          const isPinned = pinned?.ds === di && pinned?.bin === bi;
                          return (
                            <rect
                              key={di}
                              x={x0 + gap / 2}
                              y={yTop}
                              width={Math.max(fullW - gap, 0.5)}
                              height={Math.max(yBot - yTop, 0)}
                              fill={s.color}
                              stroke={isHover || isPinned ? "#ffffff" : borderColor}
                              strokeWidth={isHover || isPinned ? 2 : borderWidth}
                              onMouseEnter={(e) => { setHover({ ds: di, bin: bi, ...relPos(e) }); setPinned(null); }}
                              onMouseMove={(e) => setHover((h) => (h ? { ...h, ...relPos(e) } : h))}
                              onMouseLeave={() => setHover(null)}
                              onClick={(e) => { e.stopPropagation(); setPinned({ ds: di, bin: bi, ...relPos(e) }); }}
                              style={{ cursor: "pointer" }}
                            />
                          );
                        })}
                        {labelsOn && (
                          <text x={(x0 + x1) / 2} y={yScale(acc) - 6} textAnchor="middle" fill={textColor} fontSize={fontSize} fontWeight={600}>
                            {histType === "relative"
                              ? series.reduce((sum, s) => sum + yValueOf(s.rows[bi], histType), 0).toFixed(2)
                              : histType === "percentage"
                                ? `${series.reduce((sum, s) => sum + yValueOf(s.rows[bi], histType), 0).toFixed(1)}%`
                                : Math.round(series.reduce((sum, s) => sum + yValueOf(s.rows[bi], histType), 0))}
                          </text>
                        )}
                      </g>
                    );
                  }
                  return (
                    <g key={bi}>
                      {series.map((s, di) => {
                        const v = yValueOf(s.rows[bi], histType);
                        const n = series.length;
                        let barX = x0 + gap / 2;
                        let barW = Math.max(fullW - gap, 0.5);
                        if (effectiveCompare === "side" && n > 1) {
                          const slot = (fullW - gap) / n;
                          barX = x0 + gap / 2 + di * slot;
                          barW = Math.max(slot - 2, 0.5);
                        }
                        const isHover = hover?.ds === di && hover?.bin === bi;
                        const isPinned = pinned?.ds === di && pinned?.bin === bi;
                        return (
                          <g key={di}>
                            <rect
                              x={barX}
                              y={yScale(v)}
                              width={barW}
                              height={Math.max(yScale(0) - yScale(v), 0)}
                              fill={s.color}
                              fillOpacity={effectiveCompare === "overlay" && n > 1 ? 0.65 : 1}
                              stroke={isHover || isPinned ? "#ffffff" : borderColor}
                              strokeWidth={isHover || isPinned ? 2 : borderWidth}
                              onMouseEnter={(e) => { setHover({ ds: di, bin: bi, ...relPos(e) }); setPinned(null); }}
                              onMouseMove={(e) => setHover((h) => (h ? { ...h, ...relPos(e) } : h))}
                              onMouseLeave={() => setHover(null)}
                              onClick={(e) => { e.stopPropagation(); setPinned({ ds: di, bin: bi, ...relPos(e) }); }}
                              style={{ cursor: "pointer" }}
                            />
                            {labelsOn && (!multi || effectiveCompare === "side") && v > 0 && (
                              <text x={barX + barW / 2} y={yScale(v) - 5} textAnchor="middle" fill={textColor} fontSize={fontSize} fontWeight={600}>
                                {histType === "relative" ? v.toFixed(2) : histType === "percentage" ? `${v.toFixed(1)}%` : Math.round(v)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
                {/* Legend */}
                {showLegend && multi && (
                  <g>
                    {series.map((s, i) => (
                      <g key={s.name} transform={`translate(${W - margin.right - 190}, ${margin.top + 10 + i * 20})`}>
                        <rect x={0} y={-10} width={12} height={12} fill={s.color} stroke={borderColor} strokeWidth={borderWidth} />
                        <text x={18} y={0} fill={textColor} fontSize={fontSize - 1}>{s.name.length > 26 ? `${s.name.slice(0, 24)}…` : s.name}</text>
                      </g>
                    ))}
                  </g>
                )}
              </svg>
            </div>

            {/* Tooltip (outside the export area so it never appears in downloads) */}
            {tooltipInfo && tooltipRow && tooltipSeries && (
              <div
                className="pointer-events-none absolute z-10 w-72 rounded-xl border border-white/15 bg-slate-900/95 px-4 py-3 text-xs leading-relaxed text-slate-200 shadow-xl"
                style={{
                  left: Math.min(Math.max(tooltipInfo.x + 16, 8), 620),
                  top: Math.max(tooltipInfo.y - 190, 8),
                }}
              >
                {multi && <p className="font-semibold text-white">{tooltipSeries.name}</p>}
                <p className="mt-1"><span className="text-slate-400">Class interval:</span> <strong className="text-white">{intervalLabel(tooltipRow, decimals)}</strong></p>
                <p><span className="text-slate-400">Lower class boundary:</span> <strong className="text-white">{fmt(tooltipRow.lowerBoundary, decimals)}</strong></p>
                <p><span className="text-slate-400">Upper class boundary:</span> <strong className="text-white">{fmt(tooltipRow.upperBoundary, decimals)}</strong></p>
                <p><span className="text-slate-400">Frequency:</span> <strong className="text-white">{tooltipRow.frequency}</strong></p>
                <p><span className="text-slate-400">Relative frequency:</span> <strong className="text-white">{tooltipRow.relativeFrequency.toFixed(4)}</strong></p>
                <p><span className="text-slate-400">Percentage:</span> <strong className="text-white">{tooltipRow.percentage.toFixed(2)}%</strong></p>
                <p><span className="text-slate-400">Cumulative frequency:</span> <strong className="text-white">{tooltipRow.cumulativeFrequency}</strong></p>
                {pinned && <p className="mt-1 text-slate-500">Pinned — tap another bar or the empty chart area to move it.</p>}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={() => void copyGraphImage()}>
              {assignmentMode ? "Copy graph for Word" : "Copy graph as image"}
            </button>
            <button type="button" className={btnGhost} onClick={() => void downloadPng()}>Download PNG (2×)</button>
            <button type="button" className={btnGhost} onClick={() => void downloadSvg()}>Download SVG</button>
            <button type="button" className={btnGhost} onClick={() => void exportPdf()}>Download PDF (chart + stats + table)</button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            On touch screens, tap a bar to pin its values; tap another bar to move the tooltip. Copied and downloaded
            graphs keep the title, axis labels and values exactly as shown above.
          </p>
        </Card>
      )}

      {/* ---------------------------------------------------------- stats */}
      {series.length > 0 && binning && (
        <Card title="6 · Statistical summary" action={<button type="button" className={btnGhost} onClick={() => void copySummary()}>Copy summary</button>}>
          <p className="mb-3 text-sm text-slate-400">
            Bins: <strong className="text-white">{binning.binCount}</strong> · Bin width:{" "}
            <strong className="text-white">{Number.isFinite(binning.binWidth) ? fmt(binning.binWidth, decimals) : "varies (manual intervals)"}</strong> ·{" "}
            {binning.ruleUsed} Variance and SD are <strong className="text-white">sample</strong> values (divided by n − 1).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Dataset</th>
                  <th className="py-2 pr-3">n</th>
                  <th className="py-2 pr-3">Min</th>
                  <th className="py-2 pr-3">Max</th>
                  <th className="py-2 pr-3">Range</th>
                  <th className="py-2 pr-3">Mean</th>
                  <th className="py-2 pr-3">Median</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Variance</th>
                  <th className="py-2">SD</th>
                </tr>
              </thead>
              <tbody>
                {series.map((s) => (
                  <tr key={s.name} className="border-b border-white/5 text-slate-300">
                    <td className="py-2.5 pr-3 font-semibold text-slate-100">{s.name}</td>
                    <td className="py-2.5 pr-3">{s.stats.n}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.min, decimals)}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.max, decimals)}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.range, decimals)}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.mean, decimals)}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.median, decimals)}</td>
                    <td className="py-2.5 pr-3">{s.stats.modes.length ? s.stats.modes.map((m) => fmt(m, decimals)).join(", ") : "No mode"}</td>
                    <td className="py-2.5 pr-3">{fmt(s.stats.variance, decimals)}</td>
                    <td className="py-2.5">{fmt(s.stats.sd, decimals)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalRemoved > 0 && (
            <p className="mt-3 text-sm text-amber-300">
              Outlier removal is on: {totalRemoved} value{totalRemoved === 1 ? "" : "s"} outside the Tukey fences were
              excluded from these statistics and from the histogram.
            </p>
          )}
        </Card>
      )}

      {/* --------------------------------------------------- frequency table */}
      {series.length > 0 && binning && (
        <Card title="7 · Frequency distribution table">
          {multi && (
            <div className="mb-4 flex flex-wrap gap-2">
              {series.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  className={`rounded-full border px-3 py-1.5 text-xs ${activeTable === i ? "border-accent/60 bg-accent/10 text-accent" : "border-white/15 text-slate-300"}`}
                  onClick={() => setActiveTable(i)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
          {(() => {
            const active = series[Math.min(activeTable, series.length - 1)];
            const total = active.rows.reduce((s, r) => s + r.frequency, 0);
            return (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                        <th className="py-2 pr-3">Class interval</th>
                        <th className="py-2 pr-3">Lower class boundary</th>
                        <th className="py-2 pr-3">Upper class boundary</th>
                        <th className="py-2 pr-3">Midpoint</th>
                        <th className="py-2 pr-3">Frequency</th>
                        <th className="py-2 pr-3">Relative freq.</th>
                        <th className="py-2 pr-3">Percentage</th>
                        <th className="py-2">Cumulative freq.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {active.rows.map((r) => (
                        <tr key={r.index} className="border-b border-white/5 text-slate-300">
                          <td className="py-2.5 pr-3 font-semibold text-slate-100">{intervalLabel(r, decimals)}</td>
                          <td className="py-2.5 pr-3">{fmt(r.lowerBoundary, decimals)}</td>
                          <td className="py-2.5 pr-3">{fmt(r.upperBoundary, decimals)}</td>
                          <td className="py-2.5 pr-3">{fmt(r.midpoint, decimals)}</td>
                          <td className="py-2.5 pr-3">{r.frequency}</td>
                          <td className="py-2.5 pr-3">{r.relativeFrequency.toFixed(4)}</td>
                          <td className="py-2.5 pr-3">{r.percentage.toFixed(2)}%</td>
                          <td className="py-2.5">{r.cumulativeFrequency}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold text-slate-100">
                        <td className="py-2.5 pr-3">Total</td>
                        <td className="py-2.5 pr-3">—</td>
                        <td className="py-2.5 pr-3">—</td>
                        <td className="py-2.5 pr-3">—</td>
                        <td className="py-2.5 pr-3">{total}</td>
                        <td className="py-2.5 pr-3">1.0000</td>
                        <td className="py-2.5 pr-3">100.00%</td>
                        <td className="py-2.5">{total}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-sm text-emerald-300">
                  Frequencies sum to {total} = {active.stats.n} valid observations ✓ — the table, the chart and the tooltip all use these same numbers.
                </p>
                {multi && (
                  <p className="mt-2 text-xs text-slate-500">
                    Comparing {series.length} columns on shared bins. Switch tabs above to see each column&apos;s full table; the
                    chart above shows every column together.
                  </p>
                )}
              </>
            );
          })()}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={exportTableCSV}>Download table (CSV)</button>
            <button type="button" className={btnGhost} onClick={exportTableXLSX}>Download table (Excel .xlsx)</button>
            <button type="button" className={btnGhost} onClick={() => void copyTableWord()}>Copy table for Word</button>
          </div>
        </Card>
      )}

      {series.length === 0 && (
        <Card title="How to start">
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
            <li>Upload a CSV or Excel file, paste data from Excel, or try the sample data — 50 exam marks.</li>
            <li>Tick the numeric column (or several columns) you want to plot. The histogram appears immediately.</li>
            <li>Pick a bin rule — Freedman–Diaconis is the default, or set your own width, count or class intervals.</li>
            <li>Hover any bar for its exact class interval, boundaries, frequency, relative frequency, percentage and cumulative frequency.</li>
            <li>Turn on Assignment mode for a clean white graph with the values on the bars, then copy it into Word.</li>
          </ol>
        </Card>
      )}
    </div>
  );
}
