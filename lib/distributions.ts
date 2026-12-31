/**
 * Pure distribution maths for the AstolixGen free student statistics tools
 * (Phase 3: distributions, p-values, tables). Dependency-free so it can be
 * unit-tested with plain tsc + node.
 *
 * Methods (all labelled where they are shown to students):
 * - Normal CDF via the error function (Abramowitz & Stegun 7.1.26,
 *   |error| < 1.5e-7). Normal quantiles via Acklam's rational approximation
 *   with one Newton polish step.
 * - t, chi-square and F CDFs via the regularised incomplete beta function
 *   (continued fraction, Numerical Recipes betacf); chi-square also via the
 *   regularised incomplete gamma (series / continued fraction).
 * - Quantiles for t, chi-square, F, Weibull and exponential by bisection
 *   on the CDF (monotone), tolerance 1e-10 on the CDF value, max 200 steps.
 * - Binomial PMF via log-gamma; binomial CDF via the incomplete-beta
 *   identity P(X<=k) = I_{1-p}(n-k, k+1). Poisson PMF/CDF by stable
 *   iterative summation. Weibull / exponential closed form.
 * - Lognormal via the normal CDF on log x.
 * - Distribution fitting by maximum likelihood; AIC = 2k - 2 ln L,
 *   BIC = k ln n - 2 ln L. Kolmogorov-Smirnov D and p-value via the
 *   standard asymptotic series (Numerical Recipes probks).
 */

import { mean, sortAsc } from "./stats-basics";

/* ------------------------------------------------------------------ helpers */

export function logGamma(z: number): number {
  // Lanczos approximation (g = 7, 9 coefficients).
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const zz = z - 1;
  let x = c[0];
  for (let i = 1; i < 9; i++) x += c[i] / (zz + i);
  const t = zz + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (zz + 0.5) * Math.log(t) - t + Math.log(x);
}

/** Error function (Abramowitz & Stegun 7.1.26). */
export function erf(x: number): number {
  if (x === 0) return 0; // the A&S polynomial sums to 0.999999999, not 1, at 0
  const s = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax));
  return s * y;
}

/** Continued fraction for the incomplete beta function (Lentz's method). */
function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-14;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularised incomplete beta function I_x(a, b). */
export function regBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** Regularised lower incomplete gamma P(a, x) = gamma(a, x) / Gamma(a). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    // Series representation.
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 500; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
  }
  return 1 - gammaQ(a, x);
}

/** Regularised upper incomplete gamma Q(a, x) = 1 - P(a, x). */
export function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) return 1 - gammaP(a, x);
  // Continued fraction representation.
  const FPMIN = 1e-300;
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
}

/**
 * Invert a CDF by bisection. `lo`/`hi` are expanded until they bracket p.
 * Tolerance: |CDF(q) - p| < 1e-10 or 200 iterations.
 */
export function invertCdf(
  cdf: (x: number) => number,
  p: number,
  lo: number,
  hi: number,
): number {
  if (!(p > 0 && p < 1)) return NaN;
  let a = lo;
  let b = hi;
  let fa = cdf(a);
  let fb = cdf(b);
  let guard = 0;
  while (fa > p && guard < 100) {
    b = a;
    fb = fa;
    a = a - Math.max(1, Math.abs(a));
    fa = cdf(a);
    guard++;
  }
  guard = 0;
  while (fb < p && guard < 100) {
    a = b;
    fa = fb;
    b = b + Math.max(1, Math.abs(b));
    fb = cdf(b);
    guard++;
  }
  for (let i = 0; i < 200; i++) {
    const mid = (a + b) / 2;
    if (cdf(mid) < p) a = mid;
    else b = mid;
    if (b - a < 1e-12) break;
  }
  return (a + b) / 2;
}

/* ------------------------------------------------------------------ normal */

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCdf(x: number, mu = 0, sigma = 1): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

/** Acklam's rational approximation + one Newton polish step. */
export function normalQuantile(p: number, mu = 0, sigma = 1): number {
  if (!(p > 0 && p < 1)) return NaN;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239e0];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
  const plow = 0.02425;
  const phigh = 1 - plow;
  let z: number;
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p > phigh) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else {
    const q = p - 0.5;
    const r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  // One Newton polish step using the CDF.
  const pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  if (pdf > 0 && Number.isFinite(pdf)) {
    const z1 = z - (normalCdf(z) - p) / pdf;
    if (Number.isFinite(z1)) z = z1;
  }
  return mu + sigma * z;
}

/* ------------------------------------------------------------------ Student's t */

export function tPdf(x: number, df: number): number {
  return (
    Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) /
    Math.sqrt(df * Math.PI) *
    Math.pow(1 + (x * x) / df, -(df + 1) / 2)
  );
}

export function tCdf(x: number, df: number): number {
  const xb = df / (df + x * x);
  const ib = regBeta(xb, df / 2, 0.5);
  return x >= 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

export function tQuantile(p: number, df: number): number {
  return invertCdf((x) => tCdf(x, df), p, -10, 10);
}

/* ------------------------------------------------------------------ chi-square */

export function chiSqPdf(x: number, df: number): number {
  if (x <= 0) return 0;
  return Math.exp(
    -x / 2 + (df / 2 - 1) * Math.log(x) - (df / 2) * Math.log(2) - logGamma(df / 2),
  );
}

export function chiSqCdf(x: number, df: number): number {
  if (x <= 0) return 0;
  return gammaP(df / 2, x / 2);
}

export function chiSqQuantile(p: number, df: number): number {
  return invertCdf((x) => chiSqCdf(x, df), p, 0, Math.max(10, df * 2));
}

/* ------------------------------------------------------------------ F */

export function fPdf(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  return Math.exp(
    logGamma((d1 + d2) / 2) - logGamma(d1 / 2) - logGamma(d2 / 2) +
    (d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(x) -
    ((d1 + d2) / 2) * Math.log(1 + (d1 * x) / d2),
  );
}

export function fCdf(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  return regBeta((d1 * x) / (d1 * x + d2), d1 / 2, d2 / 2);
}

export function fQuantile(p: number, d1: number, d2: number): number {
  return invertCdf((x) => fCdf(x, d1, d2), p, 0, 10);
}

/* ------------------------------------------------------------------ binomial */

export function binomPmf(k: number, n: number, p: number): number {
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(
    logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1) +
    k * Math.log(p) + (n - k) * Math.log(1 - p),
  );
}

/** P(X <= k) via the incomplete-beta identity I_{1-p}(n-k, k+1). */
export function binomCdf(k: number, n: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  return regBeta(1 - p, n - k, k + 1);
}

export function binomMean(n: number, p: number): number {
  return n * p;
}

export function binomVariance(n: number, p: number): number {
  return n * p * (1 - p);
}

/* ------------------------------------------------------------------ Poisson */

export function poissonPmf(k: number, lam: number): number {
  if (!Number.isInteger(k) || k < 0 || lam <= 0) return 0;
  return Math.exp(-lam + k * Math.log(lam) - logGamma(k + 1));
}

/** P(X <= k) by stable iterative summation. */
export function poissonCdf(k: number, lam: number): number {
  if (k < 0) return 0;
  let term = Math.exp(-lam);
  let sum = term;
  for (let i = 1; i <= Math.floor(k); i++) {
    term *= lam / i;
    sum += term;
  }
  return Math.min(1, sum);
}

/* ------------------------------------------------------------------ Weibull */

export function weibullPdf(x: number, shape: number, scale: number): number {
  if (x < 0) return 0;
  if (x === 0) return shape === 1 ? 1 / scale : shape > 1 ? 0 : Infinity;
  const z = x / scale;
  return (shape / scale) * Math.pow(z, shape - 1) * Math.exp(-Math.pow(z, shape));
}

export function weibullCdf(x: number, shape: number, scale: number): number {
  if (x <= 0) return 0;
  return 1 - Math.exp(-Math.pow(x / scale, shape));
}

export function weibullQuantile(p: number, shape: number, scale: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  return scale * Math.pow(-Math.log(1 - p), 1 / shape);
}

/* ------------------------------------------------------------------ exponential */

export function expPdf(x: number, rate: number): number {
  if (x < 0) return 0;
  return rate * Math.exp(-rate * x);
}

export function expCdf(x: number, rate: number): number {
  if (x <= 0) return 0;
  return 1 - Math.exp(-rate * x);
}

export function expQuantile(p: number, rate: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  return -Math.log(1 - p) / rate;
}

/* ------------------------------------------------------------------ lognormal */

export function lognormalPdf(x: number, mu: number, sigma: number): number {
  if (x <= 0) return 0;
  const z = (Math.log(x) - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (x * sigma * Math.sqrt(2 * Math.PI));
}

export function lognormalCdf(x: number, mu: number, sigma: number): number {
  if (x <= 0) return 0;
  return normalCdf((Math.log(x) - mu) / sigma);
}

export function lognormalQuantile(p: number, mu: number, sigma: number): number {
  return Math.exp(mu + sigma * normalQuantile(p));
}

/* ------------------------------------------------------------------ Kolmogorov–Smirnov */

/** D = max |F_empirical(x) - F_theoretical(x)|. */
export function ksD(values: number[], cdf: (x: number) => number): number {
  const s = sortAsc(values);
  const n = s.length;
  let d = 0;
  for (let i = 0; i < n; i++) {
    const f = cdf(s[i]);
    d = Math.max(d, Math.abs((i + 1) / n - f), Math.abs(f - i / n));
  }
  return d;
}

/**
 * KS p-value via the standard asymptotic series (Numerical Recipes probks).
 * lam = (sqrt(n) + 0.12 + 0.11/sqrt(n)) * D.
 */
export function ksPValue(n: number, d: number): number {
  if (d <= 0) return 1;
  const lam = (Math.sqrt(n) + 0.12 + 0.11 / Math.sqrt(n)) * d;
  const a2 = -2 * lam * lam;
  let fac = 2;
  let sum = 0;
  let termbf = 0;
  for (let j = 1; j <= 100; j++) {
    const term = fac * Math.exp(a2 * j * j);
    sum += term;
    if (Math.abs(term) <= 0.001 * termbf || Math.abs(term) <= 1e-8 * Math.abs(sum)) {
      return Math.min(1, Math.max(0, sum));
    }
    fac = -fac;
    termbf = Math.abs(term);
  }
  return 1;
}

/* ------------------------------------------------------------------ distribution fitting */

export interface FitCandidate {
  name: string;
  params: { label: string; value: number }[];
  logLik: number;
  k: number;
  aic: number;
  bic: number;
  ksD: number;
  ksP: number;
  skipped?: string;
}

function logLikNormal(values: number[], mu: number, sigma: number): number {
  const n = values.length;
  return (-n / 2) * (Math.log(2 * Math.PI * sigma * sigma) + 1);
}

function logLikExponential(values: number[], rate: number): number {
  const n = values.length;
  return n * Math.log(rate) - rate * values.reduce((s, v) => s + v, 0);
}

function logLikPoisson(values: number[], lam: number): number {
  let ll = 0;
  for (const k of values) ll += k * Math.log(lam) - lam - logGamma(k + 1);
  return ll;
}

function logLikLognormal(values: number[], mu: number, sigma: number): number {
  const n = values.length;
  const sumLog = values.reduce((s, v) => s + Math.log(v), 0);
  return -sumLog - (n / 2) * (Math.log(2 * Math.PI * sigma * sigma) + 1);
}

/**
 * Fit candidate distributions by maximum likelihood. Candidates tried:
 * Normal, Exponential (needs all values >= 0 and mean > 0), Poisson (needs
 * non-negative integers), Lognormal (needs all values > 0). Ranked by AIC.
 * The KS p-value uses the standard asymptotic approximation; because the
 * parameters were estimated from the same data it is a rough guide, not an
 * exact test — the tool page says so.
 */
export function fitDistributions(values: number[]): { candidates: FitCandidate[]; best: FitCandidate | null; n: number } {
  const n = values.length;
  const m = mean(values);
  const varPop = values.reduce((s, v) => s + (v - m) * (v - m), 0) / n;
  const sdPop = Math.sqrt(varPop);
  const candidates: FitCandidate[] = [];

  const finish = (c: FitCandidate): FitCandidate => {
    c.aic = 2 * c.k - 2 * c.logLik;
    c.bic = c.k * Math.log(n) - 2 * c.logLik;
    return c;
  };

  // Normal — always fits (needs n >= 2 and some spread).
  if (n >= 2 && sdPop > 0) {
    const ll = logLikNormal(values, m, sdPop);
    candidates.push(finish({
      name: "Normal",
      params: [{ label: "μ (mean)", value: m }, { label: "σ (SD)", value: sdPop }],
      logLik: ll, k: 2, aic: 0, bic: 0,
      ksD: ksD(values, (x) => normalCdf(x, m, sdPop)),
      ksP: 0,
    }));
  } else {
    candidates.push({
      name: "Normal", params: [], logLik: NaN, k: 2, aic: NaN, bic: NaN, ksD: NaN, ksP: NaN,
      skipped: "Needs at least 2 values with some spread.",
    });
  }

  // Exponential — needs all values >= 0 and mean > 0.
  if (values.every((v) => v >= 0) && m > 0) {
    const rate = 1 / m;
    const ll = logLikExponential(values, rate);
    candidates.push(finish({
      name: "Exponential",
      params: [{ label: "rate λ", value: rate }, { label: "mean 1/λ", value: m }],
      logLik: ll, k: 1, aic: 0, bic: 0,
      ksD: ksD(values, (x) => expCdf(x, rate)),
      ksP: 0,
    }));
  } else {
    candidates.push({
      name: "Exponential", params: [], logLik: NaN, k: 1, aic: NaN, bic: NaN, ksD: NaN, ksP: NaN,
      skipped: "Needs all values ≥ 0 with a positive mean.",
    });
  }

  // Poisson — needs non-negative integers.
  if (values.every((v) => Number.isInteger(v) && v >= 0) && m > 0) {
    const ll = logLikPoisson(values, m);
    candidates.push(finish({
      name: "Poisson",
      params: [{ label: "λ (mean)", value: m }],
      logLik: ll, k: 1, aic: 0, bic: 0,
      ksD: ksD(values, (x) => poissonCdf(Math.floor(x), m)),
      ksP: 0,
    }));
  } else {
    candidates.push({
      name: "Poisson", params: [], logLik: NaN, k: 1, aic: NaN, bic: NaN, ksD: NaN, ksP: NaN,
      skipped: "Needs non-negative whole numbers (counts).",
    });
  }

  // Lognormal — needs all values > 0.
  if (values.every((v) => v > 0) && n >= 2) {
    const logs = values.map((v) => Math.log(v));
    const muL = mean(logs);
    const sdL = Math.sqrt(logs.reduce((s, v) => s + (v - muL) * (v - muL), 0) / n);
    if (sdL > 0) {
      const ll = logLikLognormal(values, muL, sdL);
      candidates.push(finish({
        name: "Lognormal",
        params: [{ label: "μ (of ln x)", value: muL }, { label: "σ (of ln x)", value: sdL }],
        logLik: ll, k: 2, aic: 0, bic: 0,
        ksD: ksD(values, (x) => lognormalCdf(x, muL, sdL)),
        ksP: 0,
      }));
    } else {
      candidates.push({
        name: "Lognormal", params: [], logLik: NaN, k: 2, aic: NaN, bic: NaN, ksD: NaN, ksP: NaN,
        skipped: "Needs some spread in ln(x).",
      });
    }
  } else {
    candidates.push({
      name: "Lognormal", params: [], logLik: NaN, k: 2, aic: NaN, bic: NaN, ksD: NaN, ksP: NaN,
      skipped: "Needs all values > 0.",
    });
  }

  // KS p-values for the fitted candidates.
  for (const c of candidates) {
    if (!c.skipped) c.ksP = ksPValue(n, c.ksD);
  }
  const fitted = candidates.filter((c) => !c.skipped).sort((a, b) => a.aic - b.aic);
  const best = fitted.length ? fitted[0] : null;
  // Keep the original candidate order for display; the page sorts by AIC.
  return { candidates, best, n };
}
