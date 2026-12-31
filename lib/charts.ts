/**
 * Pure chart maths for the AstolixGen free student visualisation tools
 * (Phase 2). Dependency-free so it can be unit-tested with plain tsc + node.
 *
 * Conventions:
 * - Quartiles use linear interpolation (Excel PERCENTILE.INC / type 7),
 *   matching lib/stats-basics.ts and lib/histogram.ts.
 * - KDE uses a Gaussian kernel with Silverman's rule-of-thumb bandwidth.
 * - AUC uses the trapezoidal rule on the ROC points.
 */

import { mean, median, modes, pearson, quantile, quartiles, sd, sortAsc, tukeyFences } from "./stats-basics";

/* ------------------------------------------------------------------ box plot */

export interface FiveNumberSummary {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  lowerWhisker: number;
  upperWhisker: number;
  outliers: number[];
  n: number;
}

export function fiveNumberSummary(values: number[]): FiveNumberSummary {
  const s = sortAsc(values);
  const { q1, q3, iqr } = quartiles(values);
  const med = median(values);
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const outliers = s.filter((v) => v < lowerFence || v > upperFence);
  const kept = s.filter((v) => v >= lowerFence && v <= upperFence);
  return {
    min: s[0],
    q1,
    median: med,
    q3,
    max: s[s.length - 1],
    iqr,
    lowerFence,
    upperFence,
    lowerWhisker: kept.length ? kept[0] : s[0],
    upperWhisker: kept.length ? kept[kept.length - 1] : s[s.length - 1],
    outliers,
    n: values.length,
  };
}

/* ------------------------------------------------------------------ KDE / violin */

export function silvermanBandwidth(values: number[]): number {
  const n = values.length;
  if (n < 2) return 1;
  const s = sd(values, true);
  const { iqr } = quartiles(values);
  const sigma = Math.min(Number.isNaN(s) ? Infinity : s, iqr / 1.34);
  const spread = Number.isFinite(sigma) && sigma > 0 ? sigma : (Math.max(...values) - Math.min(...values)) / 4 || 1;
  return 0.9 * spread * Math.pow(n, -0.2);
}

const NORMAL_PDF = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

/**
 * Gaussian kernel density estimate evaluated on a grid.
 * Returns the grid points and densities; the density integrates to ~1.
 */
export function gaussianKDE(
  values: number[],
  gridPoints = 100,
): { x: number[]; density: number[]; bandwidth: number; lo: number; hi: number } {
  const n = values.length;
  const h = silvermanBandwidth(values);
  const lo = Math.min(...values) - 3 * h;
  const hi = Math.max(...values) + 3 * h;
  const x: number[] = [];
  const density: number[] = [];
  for (let i = 0; i < gridPoints; i++) {
    const xi = lo + ((hi - lo) * i) / (gridPoints - 1);
    let sum = 0;
    for (const v of values) sum += NORMAL_PDF((xi - v) / h);
    x.push(xi);
    density.push(sum / (n * h));
  }
  return { x, density, bandwidth: h, lo, hi };
}

/* ------------------------------------------------------------------ ROC / AUC */

export interface RocPoint {
  threshold: number;
  tpr: number;
  fpr: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface RocResult {
  points: RocPoint[];
  auc: number;
  bestThreshold: number;
  bestYouden: number;
  nPos: number;
  nNeg: number;
}

/** Trapezoidal AUC from ROC points (x = FPR, y = TPR, ascending FPR). */
export function aucFromPoints(points: { fpr: number; tpr: number }[]): number {
  const pts = [...points].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
  let auc = 0;
  for (let i = 1; i < pts.length; i++) {
    auc += (pts[i].fpr - pts[i - 1].fpr) * ((pts[i].tpr + pts[i - 1].tpr) / 2);
  }
  return auc;
}

/**
 * ROC curve from classifier scores and true labels (1 = positive, 0 = negative).
 * Thresholds are the distinct scores, plus +Infinity (nothing predicted
 * positive) and -Infinity (everything predicted positive).
 */
export function rocFromScores(scores: number[], labels: number[]): RocResult {
  const nPos = labels.filter((l) => l === 1).length;
  const nNeg = labels.length - nPos;
  const thresholds = [...new Set(scores)].sort((a, b) => b - a);
  const points: RocPoint[] = [];
  const evalAt = (t: number): RocPoint => {
    let tp = 0;
    let fp = 0;
    for (let i = 0; i < scores.length; i++) {
      if (scores[i] >= t) {
        if (labels[i] === 1) tp++;
        else fp++;
      }
    }
    const fn = nPos - tp;
    const tn = nNeg - fp;
    return {
      threshold: t,
      tpr: nPos ? tp / nPos : 0,
      fpr: nNeg ? fp / nNeg : 0,
      tp,
      fp,
      tn,
      fn,
    };
  };
  points.push({ ...evalAt(Infinity), threshold: Infinity });
  for (const t of thresholds) points.push(evalAt(t));
  points.push({ ...evalAt(-Infinity), threshold: -Infinity });
  const auc = aucFromPoints(points);
  let best = points[0];
  let bestYouden = -Infinity;
  for (const p of points) {
    const j = p.tpr - p.fpr;
    if (j > bestYouden) {
      bestYouden = j;
      best = p;
    }
  }
  return { points, auc, bestThreshold: best.threshold, bestYouden, nPos, nNeg };
}

/** AUC from pasted TPR/FPR pairs (endpoints (0,0) and (1,1) added if missing). */
export function rocFromPairs(pairs: { tpr: number; fpr: number }[]): { auc: number; points: { tpr: number; fpr: number }[] } {
  const pts = [...pairs].sort((a, b) => a.fpr - b.fpr);
  if (pts.length === 0 || pts[0].fpr !== 0 || pts[0].tpr !== 0) pts.unshift({ tpr: 0, fpr: 0 });
  const last = pts[pts.length - 1];
  if (last.fpr !== 1 || last.tpr !== 1) pts.push({ tpr: 1, fpr: 1 });
  return { auc: aucFromPoints(pts), points: pts };
}

/* ------------------------------------------------------------------ least squares */

export interface TrendLine {
  slope: number;
  intercept: number;
  r: number;
}

export function leastSquares(x: number[], y: number[]): TrendLine {
  const n = Math.min(x.length, y.length);
  const xs = x.slice(0, n);
  const ys = y.slice(0, n);
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
  }
  const slope = sxx === 0 ? NaN : sxy / sxx;
  return { slope, intercept: my - slope * mx, r: pearson(xs, ys) };
}

/* ------------------------------------------------------------------ sets / Venn */

export function setOps<T extends string | number>(listA: T[], listB: T[]) {
  const setA = new Set(listA);
  const setB = new Set(listB);
  const onlyA = [...setA].filter((v) => !setB.has(v));
  const onlyB = [...setB].filter((v) => !setA.has(v));
  const both = [...setA].filter((v) => setB.has(v));
  const union = [...new Set([...listA, ...listB])];
  return {
    onlyA,
    onlyB,
    both,
    union,
    aMinusB: onlyA,
    bMinusA: onlyB,
    symmetricDifference: [...onlyA, ...onlyB],
  };
}

export interface Venn2Counts {
  onlyA: number;
  onlyB: number;
  both: number;
}

export interface Venn3Counts {
  onlyA: number;
  onlyB: number;
  onlyC: number;
  abOnly: number;
  acOnly: number;
  bcOnly: number;
  all: number;
}

export function venn3Total(c: Venn3Counts): number {
  return c.onlyA + c.onlyB + c.onlyC + c.abOnly + c.acOnly + c.bcOnly + c.all;
}

/* ------------------------------------------------------------------ stem and leaf */

export interface StemLeaf {
  stem: number;
  leaves: number[];
  key: string;
  scale: number;
}

/**
 * Stem-and-leaf display. Values are scaled so every leaf is a single digit
 * (up to 3 decimal places kept). Stem = the scaled value without its last
 * digit; leaf = that last digit.
 */
export function stemAndLeaf(values: number[]): StemLeaf[] {
  let scale = 1;
  while (values.some((v) => !Number.isInteger(v * scale)) && scale < 1000) scale *= 10;
  const scaled = values.map((v) => Math.round(v * scale)).sort((a, b) => a - b);
  const groups = new Map<number, number[]>();
  for (const v of scaled) {
    const stem = Math.floor(v / 10);
    const leaf = ((v % 10) + 10) % 10;
    if (!groups.has(stem)) groups.set(stem, []);
    groups.get(stem)!.push(leaf);
  }
  const stems = [...groups.entries()].sort((a, b) => a[0] - b[0]);
  const keyExample = scaled.length ? scaled[0] : 0;
  const keyStem = Math.floor(keyExample / 10);
  const keyLeaf = ((keyExample % 10) + 10) % 10;
  const key = `${keyStem} | ${keyLeaf} means ${keyExample / scale}`;
  return stems.map(([stem, leaves]) => ({ stem, leaves, key, scale }));
}

/* ------------------------------------------------------------------ parsing */

/** Parse "label, value" lines (comma, tab or semicolon separated). */
export function parseLabeledValues(text: string): { rows: { label: string; value: number }[]; invalid: string[] } {
  const rows: { label: string; value: number }[] = [];
  const invalid: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((p) => p.trim()).filter((p) => p.length > 0);
    if (parts.length < 2) {
      invalid.push(line);
      continue;
    }
    const value = Number(parts[parts.length - 1]);
    if (!Number.isFinite(value)) {
      invalid.push(line);
      continue;
    }
    rows.push({ label: parts.slice(0, -1).join(", "), value });
  }
  return { rows, invalid };
}

/** Parse "x, y" numeric pairs, one per line. */
export function parsePairs(text: string): { rows: { x: number; y: number }[]; invalid: string[] } {
  const rows: { x: number; y: number }[] = [];
  const invalid: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((p) => p.trim()).filter((p) => p.length > 0);
    if (parts.length < 2) {
      invalid.push(line);
      continue;
    }
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      invalid.push(line);
      continue;
    }
    rows.push({ x, y });
  }
  return { rows, invalid };
}

/** Parse "x, y, size" numeric triples, one per line. */
export function parseTriples(text: string): { rows: { x: number; y: number; size: number }[]; invalid: string[] } {
  const rows: { x: number; y: number; size: number }[] = [];
  const invalid: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((p) => p.trim()).filter((p) => p.length > 0);
    if (parts.length < 3) {
      invalid.push(line);
      continue;
    }
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    const size = Number(parts[2]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(size)) {
      invalid.push(line);
      continue;
    }
    rows.push({ x, y, size });
  }
  return { rows, invalid };
}

/** Parse "score, label" lines. Label: 1/0, yes/no, true/false, positive/negative. */
export function parseScoreLabels(text: string): { rows: { score: number; label: number }[]; invalid: string[] } {
  const rows: { score: number; label: number }[] = [];
  const invalid: string[] = [];
  const positive = new Set(["1", "yes", "true", "positive", "pos", "y"]);
  const negative = new Set(["0", "no", "false", "negative", "neg", "n"]);
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((p) => p.trim()).filter((p) => p.length > 0);
    if (parts.length < 2) {
      invalid.push(line);
      continue;
    }
    const score = Number(parts[0]);
    const lab = parts[1].toLowerCase();
    if (!Number.isFinite(score) || (!positive.has(lab) && !negative.has(lab))) {
      invalid.push(line);
      continue;
    }
    rows.push({ score, label: positive.has(lab) ? 1 : 0 });
  }
  return { rows, invalid };
}

/** Parse a list of items, one per line or comma separated (for Venn / sets). */
export function parseItems(text: string): string[] {
  return text
    .split(/[\r\n,;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

/** Format a number to the chosen decimals; NaN renders as an em dash. */
export function fmtChart(v: number, decimals = 2): string {
  if (Number.isNaN(v) || !Number.isFinite(v)) return "—";
  return v.toFixed(decimals);
}

export { mean, median, modes, quantile, quartiles, tukeyFences };
