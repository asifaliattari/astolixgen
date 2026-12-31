/**
 * Shared pure maths for the AstolixGen free student statistics tools.
 * Every function is exact, labelled (sample vs population where it matters),
 * and dependency-free so it can be unit-tested with plain tsc + node.
 *
 * Conventions (matching lib/histogram.ts):
 * - Quantiles use linear interpolation (Excel PERCENTILE.INC / type 7).
 * - "Sample" variance/SD divide by n - 1; "population" divide by n.
 * - Mode is reported only when some value repeats (frequency > 1).
 */

export function sortAsc(values: number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

export function sum(values: number[]): number {
  return values.reduce((s, v) => s + v, 0);
}

export function mean(values: number[]): number {
  return values.length ? sum(values) / values.length : NaN;
}

/** Linear-interpolation quantile (Excel PERCENTILE.INC / type 7). q in [0,1]. */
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

export function median(values: number[]): number {
  return quantile(sortAsc(values), 0.5);
}

/** Mode(s): value(s) with the highest frequency, only when that frequency > 1. */
export function modes(values: number[]): number[] {
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  let maxFreq = 0;
  for (const f of freq.values()) if (f > maxFreq) maxFreq = f;
  if (maxFreq <= 1) return [];
  return [...freq.entries()]
    .filter(([, f]) => f === maxFreq)
    .map(([v]) => v)
    .sort((a, b) => a - b);
}

export interface Quartiles {
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
}

export function quartiles(values: number[]): Quartiles {
  const s = sortAsc(values);
  const q1 = quantile(s, 0.25);
  const q2 = quantile(s, 0.5);
  const q3 = quantile(s, 0.75);
  return { q1, q2, q3, iqr: q3 - q1 };
}

export function variance(values: number[], sample = true): number {
  const n = values.length;
  if (n === 0 || (sample && n < 2)) return NaN;
  const m = mean(values);
  const ss = values.reduce((s, v) => s + (v - m) * (v - m), 0);
  return ss / (sample ? n - 1 : n);
}

export function sd(values: number[], sample = true): number {
  const v = variance(values, sample);
  return Number.isNaN(v) ? NaN : Math.sqrt(v);
}

/** Coefficient of variation, as a percentage. NaN when the mean is 0. */
export function coefficientOfVariation(values: number[], sample = true): number {
  const m = mean(values);
  if (!m) return NaN;
  return (sd(values, sample) / m) * 100;
}

/** Standard error of the mean (sample SD / sqrt(n)). */
export function sem(values: number[]): number {
  if (values.length < 2) return NaN;
  return sd(values, true) / Math.sqrt(values.length);
}

/** Mean absolute deviation from the mean. */
export function meanAbsoluteDeviation(values: number[]): number {
  if (!values.length) return NaN;
  const m = mean(values);
  return values.reduce((s, v) => s + Math.abs(v - m), 0) / values.length;
}

/** Median absolute deviation from the median (raw, unscaled). */
export function medianAbsoluteDeviation(values: number[]): number {
  if (!values.length) return NaN;
  const med = median(values);
  return median(values.map((v) => Math.abs(v - med)));
}

/** Sample skewness (Fisher's adjusted G1). Needs n >= 3. */
export function skewness(values: number[]): number {
  const n = values.length;
  if (n < 3) return NaN;
  const m = mean(values);
  const m2 = values.reduce((s, v) => s + (v - m) ** 2, 0) / n;
  const m3 = values.reduce((s, v) => s + (v - m) ** 3, 0) / n;
  if (m2 === 0) return NaN;
  return (Math.sqrt(n * (n - 1)) / (n - 2)) * (m3 / m2 ** 1.5);
}

/** Population skewness (moment ratio, no sample correction). */
export function skewnessPopulation(values: number[]): number {
  const n = values.length;
  if (n < 2) return NaN;
  const m = mean(values);
  const m2 = values.reduce((s, v) => s + (v - m) ** 2, 0) / n;
  const m3 = values.reduce((s, v) => s + (v - m) ** 3, 0) / n;
  if (m2 === 0) return NaN;
  return m3 / m2 ** 1.5;
}

/** Sample excess kurtosis (Fisher's adjusted G2). Needs n >= 4. */
export function kurtosis(values: number[]): number {
  const n = values.length;
  if (n < 4) return NaN;
  const s = sd(values, true);
  if (!s) return NaN;
  const m = mean(values);
  const m4 = values.reduce((a, v) => a + (v - m) ** 4, 0) / n;
  const g2 =
    (n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3)) * (m4 / s ** 4) -
    (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
  return g2;
}

/** Population excess kurtosis (m4 / m2^2 - 3). */
export function kurtosisPopulation(values: number[]): number {
  const n = values.length;
  if (n < 2) return NaN;
  const m = mean(values);
  const m2 = values.reduce((s, v) => s + (v - m) ** 2, 0) / n;
  const m4 = values.reduce((s, v) => s + (v - m) ** 4, 0) / n;
  if (m2 === 0) return NaN;
  return m4 / m2 ** 2 - 3;
}

/** Value at percentile p (0–100), type-7 interpolation. */
export function percentileValue(values: number[], p: number): number {
  return quantile(sortAsc(values), p / 100);
}

/**
 * Percentile rank of x: (values below x + 0.5 × values equal to x) / n × 100.
 * The standard textbook definition, stated on the tool page.
 */
export function percentileRank(values: number[], x: number): number {
  const n = values.length;
  if (!n) return NaN;
  let below = 0;
  let equal = 0;
  for (const v of values) {
    if (v < x) below++;
    else if (v === x) equal++;
  }
  return ((below + 0.5 * equal) / n) * 100;
}

/** Geometric mean. Returns null when any value is <= 0 (undefined there). */
export function geometricMean(values: number[]): number | null {
  if (!values.length || values.some((v) => v <= 0)) return null;
  return Math.exp(values.reduce((s, v) => s + Math.log(v), 0) / values.length);
}

/** Harmonic mean. Returns null when any value is <= 0 (undefined there). */
export function harmonicMean(values: number[]): number | null {
  if (!values.length || values.some((v) => v <= 0)) return null;
  return values.length / values.reduce((s, v) => s + 1 / v, 0);
}

/* ------------------------------------------------------------------ correlation */

export function pearson(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return NaN;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  if (sxx === 0 || syy === 0) return NaN;
  return sxy / Math.sqrt(sxx * syy);
}

function ranks(values: number[]): number[] {
  const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const r = new Array<number>(values.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
    const avg = (i + j) / 2 + 1; // 1-based average rank for the tied block
    for (let k = i; k <= j; k++) r[indexed[k].i] = avg;
    i = j + 1;
  }
  return r;
}

export function spearman(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return NaN;
  return pearson(ranks(x.slice(0, n)), ranks(y.slice(0, n)));
}

export function correlationStrength(r: number): string {
  const a = Math.abs(r);
  if (Number.isNaN(r)) return "Cannot be calculated";
  if (a >= 0.9) return "Very strong";
  if (a >= 0.7) return "Strong";
  if (a >= 0.5) return "Moderate";
  if (a >= 0.3) return "Weak";
  if (a > 0.05) return "Very weak";
  return "Essentially no linear relationship";
}

/* ------------------------------------------------------------------ counting */

export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) return NaN;
  if (n > 170) return Infinity; // 171! overflows a double
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

/** nCr by the multiplicative formula (avoids factorial overflow). */
export function combinations(n: number, r: number, repetition = false): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) return NaN;
  if (repetition) return combinations(n + r - 1, r, false);
  if (r > n) return 0;
  const k = Math.min(r, n - r);
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return Math.round(c);
}

/** nPr by the multiplicative formula. */
export function permutations(n: number, r: number, repetition = false): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) return NaN;
  if (repetition) return n ** r;
  if (r > n) return 0;
  let p = 1;
  for (let i = 0; i < r; i++) p *= n - i;
  return p;
}

/* ------------------------------------------------------------------ probability & odds */

export function probUnion(pA: number, pB: number, pBoth: number): number {
  return pA + pB - pBoth;
}

export function probIntersectionIndependent(pA: number, pB: number): number {
  return pA * pB;
}

export function probConditional(pBoth: number, pB: number): number {
  return pB === 0 ? NaN : pBoth / pB;
}

/** Bayes: P(A|B) = P(B|A)·P(A) / P(B). */
export function bayes(pBgivenA: number, pA: number, pB: number): number {
  return pB === 0 ? NaN : (pBgivenA * pA) / pB;
}

/** Odds as a decimal (a/b) from probability p. */
export function probToOddsDecimal(p: number): number {
  return p >= 1 ? Infinity : p <= 0 ? 0 : p / (1 - p);
}

/** Odds "a to b" as a simplified integer pair, from probability p. */
export function probToOddsPair(p: number): { a: number; b: number } | null {
  if (p <= 0 || p >= 1) return null;
  const scale = 10000;
  let a = Math.round(p * scale);
  let b = Math.round((1 - p) * scale);
  const g = gcd(a, b);
  return { a: a / g, b: b / g };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

/** Probability from odds given as a:b (a wins for every b losses). */
export function oddsToProb(a: number, b: number): number {
  return a + b === 0 ? NaN : a / (a + b);
}

/* ------------------------------------------------------------------ outliers */

export interface TukeyResult {
  q1: number;
  q3: number;
  iqr: number;
  lower: number;
  upper: number;
  outliers: number[];
  kept: number[];
}

export function tukeyFences(values: number[]): TukeyResult {
  const { q1, q3, iqr } = quartiles(values);
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;
  const outliers: number[] = [];
  const kept: number[] = [];
  for (const v of values) (v < lower || v > upper ? outliers : kept).push(v);
  return { q1, q3, iqr, lower, upper, outliers, kept };
}

export function zScores(values: number[]): { value: number; z: number }[] {
  const m = mean(values);
  const s = sd(values, true);
  if (!s) return values.map((v) => ({ value: v, z: NaN }));
  return values.map((v) => ({ value: v, z: (v - m) / s }));
}

/* ------------------------------------------------------------------ Markov chains */

/** Multiply a row vector by a transition matrix (v · P). */
export function markovStep(P: number[][], v: number[]): number[] {
  const n = P.length;
  const out = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) out[j] += v[i] * P[i][j];
  }
  return out;
}

/** v0 · P^n, with the intermediate vectors for step-by-step display. */
export function markovNthStep(
  P: number[][],
  v0: number[],
  n: number,
): { vector: number[]; trace: number[][] } {
  const trace: number[][] = [v0];
  let v = [...v0];
  for (let k = 0; k < n; k++) {
    v = markovStep(P, v);
    trace.push([...v]);
  }
  return { vector: v, trace };
}

/**
 * Steady-state vector by power iteration from a uniform start.
 * Returns null when the chain does not converge (e.g. periodic).
 */
export function markovSteadyState(P: number[][], maxIter = 5000, tol = 1e-12): number[] | null {
  const n = P.length;
  let v = new Array<number>(n).fill(1 / n);
  for (let k = 0; k < maxIter; k++) {
    const next = markovStep(P, v);
    const diff = Math.max(...next.map((x, i) => Math.abs(x - v[i])));
    v = next;
    if (diff < tol) return v;
  }
  return null;
}

/** Check each row of P sums to 1 (within tolerance) — a valid transition matrix. */
export function isStochastic(P: number[][], tol = 1e-6): boolean {
  return P.every((row) => Math.abs(row.reduce((s, v) => s + v, 0) - 1) <= tol);
}

/* ------------------------------------------------------------------ input parsing & formatting */

/** Split pasted/typed text into numbers. Returns values plus the tokens that were not numbers. */
export function parseNumbers(text: string): { values: number[]; invalid: string[] } {
  const tokens = text.split(/[\s,;]+/).filter((t) => t.length > 0);
  const values: number[] = [];
  const invalid: string[] = [];
  for (const t of tokens) {
    const v = Number(t);
    if (Number.isFinite(v)) values.push(v);
    else invalid.push(t);
  }
  return { values, invalid };
}

/** Format a number to the chosen decimals; NaN renders as an em dash. */
export function fmt(v: number, decimals = 2): string {
  if (Number.isNaN(v) || !Number.isFinite(v)) return "—";
  return v.toFixed(decimals);
}

/** Format a number with full precision for step-by-step working (trims trailing zeros). */
export function fmtFull(v: number): string {
  if (Number.isNaN(v) || !Number.isFinite(v)) return "—";
  const s = v.toPrecision(10);
  return String(Number(s));
}
