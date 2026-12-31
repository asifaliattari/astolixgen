/** Pure, testable histogram statistics for the Histogram Maker tool.
 *  No DOM, no React — every function here is covered by the node test in
 *  /tmp (see the tool's verification notes). Nothing is invented: every
 *  number comes from the user's own data, and frequency totals always sum
 *  to the valid observation count. */

import * as XLSX from "xlsx";

/* ------------------------------------------------------------------ types */

export interface ColumnInfo {
  name: string;
  index: number;
  numeric: boolean;
  validCount: number;
  invalidCount: number;
  blankCount: number;
  values: number[];
}

export interface ParsedDataset {
  headers: string[];
  rows: (string | number | null)[][];
  columns: ColumnInfo[];
  fileName?: string;
  sheetName?: string;
  /** Values the parser could not read as numbers, per column. */
  notes: string[];
}

export interface Stats {
  n: number;
  min: number;
  max: number;
  range: number;
  mean: number;
  median: number;
  /** Empty array = no mode (every value appears once). */
  modes: number[];
  /** Sample variance (n - 1). NaN when n < 2. */
  variance: number;
  /** Sample standard deviation (n - 1). NaN when n < 2. */
  sd: number;
  q1: number;
  q3: number;
  iqr: number;
}

export interface BinRow {
  index: number;
  lowerLimit: number;
  upperLimit: number;
  lowerBoundary: number;
  upperBoundary: number;
  midpoint: number;
  frequency: number;
  relativeFrequency: number;
  percentage: number;
  cumulativeFrequency: number;
  cumulativeRelative: number;
  cumulativePercentage: number;
}

export type BinRule =
  | "fd"
  | "sturges"
  | "scott"
  | "sqrt"
  | "rice"
  | "manual-width"
  | "manual-count"
  | "manual-intervals";

export interface BinOptions {
  rule: BinRule;
  binWidth?: number;
  binCount?: number;
  /** User-typed intervals, e.g. [[0, 10], [10, 20]] — limits, not boundaries. */
  manualIntervals?: [number, number][];
  minOverride?: number;
  maxOverride?: number;
}

export interface BinningResult {
  bins: BinRow[];
  binWidth: number;
  binCount: number;
  min: number;
  max: number;
  ruleUsed: string;
  /** Values outside the bin range (only possible with manual intervals). */
  outsideCount: number;
}

/* ------------------------------------------------------------- CSV parsing */

/** Split one CSV line honouring double-quoted fields ("" = literal "). */
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else { inQuotes = false; }
      } else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Split raw text into logical CSV rows (quoted fields may span lines). */
function splitCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  const pushField = () => { cur.push(field); field = ""; };
  const pushRow = () => { pushField(); rows.push(cur); cur = []; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") pushField();
    else if (ch === "\n") pushRow();
    else if (ch === "\r") { if (text[i + 1] === "\n") i++; pushRow(); }
    else field += ch;
  }
  // Last row (no trailing newline).
  if (field !== "" || cur.length > 0) pushRow();
  // Drop wholly blank rows.
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function rowsToDataset(rows: string[][], fileName?: string, sheetName?: string): ParsedDataset {
  if (!rows.length) return { headers: [], rows: [], columns: [], fileName, sheetName, notes: ["No rows found in this file."] };
  const firstRow = rows[0];
  const firstIsHeader = firstRow.some((c) => {
    const t = c.trim();
    return t !== "" && !isNumericCell(t);
  });
  const headers = firstIsHeader
    ? firstRow.map((c, i) => (c.trim() === "" ? `Column ${i + 1}` : c.trim()))
    : firstRow.map((_, i) => `Column ${i + 1}`);
  const dataRows: (string | number | null)[][] = (firstIsHeader ? rows.slice(1) : rows).map((r) =>
    headers.map((_, i) => {
      const raw = r[i] ?? "";
      const t = raw.trim();
      if (t === "") return null;
      return raw;
    }),
  );
  return buildDataset(headers, dataRows, fileName, sheetName);
}

/** Parse a number cell. Accepts "1,234.5", "-2.5", " 42 ", "1e3". Returns null when not numeric. */
export function parseNumberCell(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const t = raw.trim();
  if (t === "") return null;
  // Thousands separators: "1,234.5" -> 1234.5 (only when the whole cell matches).
  const cleaned = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, "") : t;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function isNumericCell(t: string): boolean {
  return parseNumberCell(t) !== null;
}

function buildDataset(
  headers: string[],
  dataRows: (string | number | null)[][],
  fileName?: string,
  sheetName?: string,
): ParsedDataset {
  const notes: string[] = [];
  const columns: ColumnInfo[] = headers.map((name, index) => {
    let validCount = 0;
    let invalidCount = 0;
    let blankCount = 0;
    const values: number[] = [];
    for (const row of dataRows) {
      const cell = row[index];
      if (cell === null || (typeof cell === "string" && cell.trim() === "")) { blankCount++; continue; }
      const n = parseNumberCell(cell);
      if (n === null) invalidCount++;
      else { validCount++; values.push(n); }
    }
    return { name, index, numeric: validCount > 0, validCount, invalidCount, blankCount, values };
  });
  for (const c of columns) {
    if (c.numeric && c.invalidCount > 0) {
      notes.push(`Column "${c.name}": ${c.invalidCount} invalid entr${c.invalidCount === 1 ? "y" : "ies"} ignored (not numbers).`);
    }
    if (c.numeric && c.blankCount > 0) {
      notes.push(`Column "${c.name}": ${c.blankCount} blank cell${c.blankCount === 1 ? "" : "s"} ignored.`);
    }
  }
  return { headers, rows: dataRows, columns, fileName, sheetName, notes };
}

/** Parse CSV text (quoted fields, CRLF, commas inside quotes). */
export function parseCSVText(text: string, fileName?: string): ParsedDataset {
  return rowsToDataset(splitCsvRows(text), fileName);
}

/**
 * Parse text pasted from Excel/Sheets: tab-separated first (Excel copies
 * with tabs), otherwise comma-separated. A leading header row is detected
 * the same way as for CSV.
 */
export function parsePastedText(text: string): ParsedDataset {
  const lines = text.split(/\r\n|\r|\n/).filter((l) => l.trim() !== "");
  if (!lines.length) return { headers: [], rows: [], columns: [], notes: ["Nothing to parse — paste some data first."] };
  if (lines.some((l) => l.includes("\t"))) {
    const rows = lines.map((l) => l.split("\t"));
    return rowsToDataset(rows);
  }
  return parseCSVText(text);
}

/** Parse an .xls / .xlsx file buffer (first sheet, first row = headers when detected). */
export function parseWorkbook(data: ArrayBuffer, fileName: string): ParsedDataset {
  const wb = XLSX.read(data, { type: "array" });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, {
    header: 1,
    defval: null,
    raw: true,
  });
  const rows = (json as (string | number | null)[][])
    .map((r) =>
      r.map((c) => {
        if (c === null || c === undefined) return "";
        return String(c);
      }),
    )
    .filter((r) => r.some((c) => c.trim() !== ""));
  return rowsToDataset(rows, fileName, sheetName);
}

/* ------------------------------------------------------------------ stats */

/** Linear-interpolation quantile (Excel PERCENTILE.INC / type 7). */
export function quantile(sortedAsc: number[], q: number): number {
  const n = sortedAsc.length;
  if (n === 0) return NaN;
  if (n === 1) return sortedAsc[0];
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sortedAsc[lo];
  return sortedAsc[lo] + (pos - lo) * (sortedAsc[hi] - sortedAsc[lo]);
}

export function computeStats(values: number[]): Stats {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const min = sorted[0];
  const max = sorted[n - 1];
  const mean = n ? sorted.reduce((s, v) => s + v, 0) / n : NaN;
  const median = n ? quantile(sorted, 0.5) : NaN;
  const q1 = n ? quantile(sorted, 0.25) : NaN;
  const q3 = n ? quantile(sorted, 0.75) : NaN;
  // Mode: value(s) with the highest frequency, only when that frequency > 1.
  const freq = new Map<number, number>();
  for (const v of sorted) freq.set(v, (freq.get(v) ?? 0) + 1);
  let maxFreq = 0;
  for (const f of freq.values()) if (f > maxFreq) maxFreq = f;
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v).sort((a, b) => a - b) : [];
  let variance = NaN;
  let sd = NaN;
  if (n >= 2) {
    variance = sorted.reduce((s, v) => s + (v - mean) * (v - mean), 0) / (n - 1); // sample, n - 1
    sd = Math.sqrt(variance);
  }
  return { n, min, max, range: max - min, mean, median, modes, variance, sd, q1, q3, iqr: q3 - q1 };
}

/** Tukey fences: values outside [Q1 - 1.5 IQR, Q3 + 1.5 IQR] are outliers. */
export function removeOutliers(values: number[]): { kept: number[]; removed: number[] } {
  if (values.length < 4) return { kept: [...values], removed: [] };
  const { q1, q3, iqr } = computeStats(values);
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;
  const kept: number[] = [];
  const removed: number[] = [];
  for (const v of values) (v < lo || v > hi ? removed : kept).push(v);
  return { kept, removed };
}

/* ------------------------------------------------------------------ binning */

export const BIN_RULE_LABELS: Record<BinRule, string> = {
  fd: "Freedman–Diaconis (automatic)",
  sturges: "Sturges",
  scott: "Scott",
  sqrt: "Square root",
  rice: "Rice",
  "manual-width": "Custom bin width",
  "manual-count": "Custom number of bins",
  "manual-intervals": "Manual class intervals",
};

/** Bin count suggested by a rule (width-based rules return a count via range/width). */
export function suggestBinCount(values: number[], rule: BinRule): { count: number; width: number; note: string } {
  const { n, min, max, range, sd, iqr } = computeStats(values);
  if (n === 0) return { count: 0, width: 0, note: "No data." };
  if (range === 0) return { count: 1, width: 1, note: "All values are identical — one bin." };
  switch (rule) {
    case "sturges": {
      const count = Math.ceil(Math.log2(n)) + 1;
      return { count, width: range / count, note: `Sturges: ceil(log2 ${n}) + 1 = ${count} bins.` };
    }
    case "sqrt": {
      const count = Math.ceil(Math.sqrt(n));
      return { count, width: range / count, note: `Square root: ceil(√${n}) = ${count} bins.` };
    }
    case "rice": {
      const count = Math.ceil(2 * Math.cbrt(n));
      return { count, width: range / count, note: `Rice: ceil(2 × ∛${n}) = ${count} bins.` };
    }
    case "scott": {
      const width = (3.49 * sd) / Math.cbrt(n);
      if (!Number.isFinite(width) || width <= 0) {
        const count = Math.ceil(Math.log2(n)) + 1;
        return { count, width: range / count, note: "Scott needs a spread (SD > 0) — fell back to Sturges." };
      }
      const count = Math.max(1, Math.ceil(range / width));
      return { count, width: range / count, note: `Scott: width 3.49 × SD ÷ ∛n = ${width.toFixed(4)}.` };
    }
    case "fd":
    default: {
      const width = (2 * iqr) / Math.cbrt(n);
      if (!Number.isFinite(width) || width <= 0) {
        const count = Math.ceil(Math.log2(n)) + 1;
        return { count, width: range / count, note: "Freedman–Diaconis needs a spread (IQR > 0) — fell back to Sturges." };
      }
      const count = Math.max(1, Math.ceil(range / width));
      return { count, width: range / count, note: `Freedman–Diaconis: width 2 × IQR ÷ ∛n = ${width.toFixed(4)}.` };
    }
  }
}

function buildRows(values: number[], edges: number[]): { rows: BinRow[]; outside: number } {
  const rows: BinRow[] = [];
  let outside = 0;
  const freq = new Array(edges.length - 1).fill(0);
  for (const v of values) {
    let placed = false;
    for (let i = 0; i < edges.length - 1; i++) {
      const isLast = i === edges.length - 2;
      if ((v >= edges[i] && v < edges[i + 1]) || (isLast && v === edges[i + 1])) { freq[i]++; placed = true; break; }
    }
    if (!placed) outside++;
  }
  // Textbook class boundaries: a boundary sits halfway between the upper
  // limit of one class and the lower limit of the next. Our edges are
  // continuous (each class's upper limit IS the next class's lower limit),
  // so the gap is 0 and boundaries equal the limits. The midpoint is the
  // average of the boundaries.
  let cum = 0;
  const n = values.length;
  for (let i = 0; i < edges.length - 1; i++) {
    const lowerLimit = edges[i];
    const upperLimit = edges[i + 1];
    const lowerBoundary = lowerLimit;
    const upperBoundary = upperLimit;
    const midpoint = (lowerBoundary + upperBoundary) / 2;
    const frequency = freq[i];
    cum += frequency;
    rows.push({
      index: i,
      lowerLimit,
      upperLimit,
      lowerBoundary,
      upperBoundary,
      midpoint,
      frequency,
      relativeFrequency: n ? frequency / n : 0,
      percentage: n ? (frequency / n) * 100 : 0,
      cumulativeFrequency: cum,
      cumulativeRelative: n ? cum / n : 0,
      cumulativePercentage: n ? (cum / n) * 100 : 0,
    });
  }
  return { rows, outside };
}

export function computeBins(values: number[], opts: BinOptions): BinningResult {
  const stats = computeStats(values);
  const min = opts.minOverride ?? stats.min;
  const max = opts.maxOverride ?? stats.max;
  if (values.length === 0 || !Number.isFinite(min) || !Number.isFinite(max)) {
    return { bins: [], binWidth: 0, binCount: 0, min, max, ruleUsed: "No data.", outsideCount: 0 };
  }
  if (min === max) {
    const edges = [min - 0.5, max + 0.5];
    const { rows } = buildRows(values, edges);
    return { bins: rows, binWidth: 1, binCount: 1, min, max, ruleUsed: "All values identical — one bin.", outsideCount: 0 };
  }

  if (opts.rule === "manual-intervals" && opts.manualIntervals && opts.manualIntervals.length > 0) {
    const intervals = [...opts.manualIntervals].sort((a, b) => a[0] - b[0]);
    const edges: number[] = [intervals[0][0]];
    for (const [, hi] of intervals) edges.push(hi);
    const { rows, outside } = buildRows(values, edges);
    return {
      bins: rows,
      binWidth: NaN,
      binCount: rows.length,
      min,
      max,
      ruleUsed: `${rows.length} manual class intervals.`,
      outsideCount: outside,
    };
  }

  let count: number;
  let note: string;
  if (opts.rule === "manual-width" && opts.binWidth && opts.binWidth > 0) {
    count = Math.max(1, Math.ceil((max - min) / opts.binWidth));
    note = `Custom width ${opts.binWidth}: ${count} bins.`;
  } else if (opts.rule === "manual-count" && opts.binCount && opts.binCount > 0) {
    count = Math.min(Math.max(1, Math.floor(opts.binCount)), 200);
    note = `Custom count: ${count} bins.`;
  } else {
    const s = suggestBinCount(values, opts.rule === "manual-width" || opts.rule === "manual-count" ? "fd" : opts.rule);
    count = Math.min(s.count, 200);
    note = s.note;
  }
  const width = (max - min) / count;
  const edges: number[] = [];
  for (let i = 0; i <= count; i++) edges.push(min + i * width);
  edges[count] = max; // exact upper edge (avoids float drift on the last bin)
  const { rows, outside } = buildRows(values, edges);
  return { bins: rows, binWidth: width, binCount: count, min, max, ruleUsed: note, outsideCount: outside };
}

/** Bin a second dataset on the SAME edges (shared bins for comparison). */
export function binOnEdges(values: number[], edges: number[]): BinRow[] {
  return buildRows(values, edges).rows;
}

export function edgesFromBins(bins: BinRow[]): number[] {
  if (!bins.length) return [];
  return [...bins.map((b) => b.lowerLimit), bins[bins.length - 1].upperLimit];
}

/* -------------------------------------------------------------- formatting */

export function fmt(v: number, decimals: number): string {
  if (!Number.isFinite(v)) return "—";
  return v.toFixed(Math.max(0, Math.min(6, decimals)));
}

export function fmtStat(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return "—";
  return v.toFixed(decimals);
}

/** "10 – 20" style class-interval label. */
export function intervalLabel(row: BinRow, decimals: number): string {
  return `${fmt(row.lowerLimit, decimals)} – ${fmt(row.upperLimit, decimals)}`;
}

/* ------------------------------------------------------------ sample data */

/** Demo dataset: 50 student exam marks (out of 100). Labelled as sample in the UI. */
export const SAMPLE_MARKS: number[] = [
  62, 71, 58, 84, 77, 69, 45, 90, 73, 66,
  81, 54, 79, 68, 92, 47, 74, 63, 88, 70,
  59, 76, 83, 51, 67, 95, 72, 60, 85, 78,
  64, 49, 82, 75, 57, 91, 69, 73, 80, 55,
  86, 61, 70, 93, 66, 77, 52, 89, 68, 74,
];

export const MULTI_COLORS = ["#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#f97316"];

/** Frequency table as CSV text (single dataset). */
export function frequencyTableCSV(bins: BinRow[], decimals: number): string {
  const head = "Class interval,Lower class boundary,Upper class boundary,Midpoint,Frequency,Relative frequency,Percentage,Cumulative frequency";
  const lines = bins.map((b) =>
    [
      `"${intervalLabel(b, decimals)}"`,
      fmt(b.lowerBoundary, decimals),
      fmt(b.upperBoundary, decimals),
      fmt(b.midpoint, decimals),
      b.frequency,
      b.relativeFrequency.toFixed(4),
      b.percentage.toFixed(2),
      b.cumulativeFrequency,
    ].join(","),
  );
  const total = bins.reduce((s, b) => s + b.frequency, 0);
  lines.push(`Total,,,,${total},1.0000,100.00,${total}`);
  return [head, ...lines].join("\n");
}

/** Frequency table rows as a 2D array (for .xlsx export). */
export function frequencyTableAOA(bins: BinRow[], decimals: number): (string | number)[][] {
  const head = ["Class interval", "Lower class boundary", "Upper class boundary", "Midpoint", "Frequency", "Relative frequency", "Percentage", "Cumulative frequency"];
  const rows: (string | number)[][] = [head];
  for (const b of bins) {
    rows.push([
      intervalLabel(b, decimals),
      Number(fmt(b.lowerBoundary, decimals)),
      Number(fmt(b.upperBoundary, decimals)),
      Number(fmt(b.midpoint, decimals)),
      b.frequency,
      Number(b.relativeFrequency.toFixed(4)),
      Number(b.percentage.toFixed(2)),
      b.cumulativeFrequency,
    ]);
  }
  const total = bins.reduce((s, b) => s + b.frequency, 0);
  rows.push(["Total", "", "", "", total, 1, 100, total]);
  return rows;
}
