"use client";

import { fmt } from "@/lib/stats-basics";
import {
  chiSqCdf, chiSqPdf, chiSqQuantile, expCdf, expPdf, expQuantile, fCdf, fPdf, fQuantile,
  logGamma, normalCdf, normalPdf, normalQuantile, tCdf, tPdf, tQuantile,
  weibullCdf, weibullPdf, weibullQuantile,
} from "@/lib/distributions";
import { ContinuousConfig, ContinuousDistTool, StepCtx } from "./dist-shared";

/** Generic CDF steps for distributions without a z-substitution. */
function cdfSteps(label: string, ctx: StepCtx, extra?: string): React.ReactNode[] {
  const { mode, a, b, p, result, d } = ctx;
  if (mode === "lt") return [
    <>The CDF gives the area to the left: P(X &lt; {fmt(a, d)}) = F({fmt(a, d)}) = {fmt(result, d)}.</>,
    <>About {fmt(result * 100, 2)}% of values fall below {fmt(a, d)}.</>,
  ];
  if (mode === "gt") return [
    <>The CDF gives the area to the left, so subtract from 1: P(X &gt; {fmt(a, d)}) = 1 − F({fmt(a, d)}) = 1 − {fmt(1 - result, d)} = {fmt(result, d)}.</>,
    <>About {fmt(result * 100, 2)}% of values fall above {fmt(a, d)}.</>,
  ];
  if (mode === "between") return [
    <>Subtract the two CDF values: P({fmt(a, d)} &lt; X &lt; {fmt(b, d)}) = F({fmt(b, d)}) − F({fmt(a, d)}) = {fmt(result, d)}.</>,
    <>About {fmt(result * 100, 2)}% of values fall between {fmt(a, d)} and {fmt(b, d)}.</>,
  ];
  return [
    <>The quantile is the value x with F(x) = {fmt(p, d)} — found by numerical inversion of the CDF (bisection, tolerance 1e-10).</>,
    <>x = {fmt(result, d)}.</>,
    ...(extra ? [<>{extra}</>] : []),
  ];
}

export const NORMAL_CONFIG: ContinuousConfig = {
  key: "Normal Distribution",
  fileBase: "normal-distribution",
  params: [
    { key: "mu", label: "Mean μ", def: 0, step: 1 },
    { key: "sigma", label: "Standard deviation σ", def: 1, min: 0, step: 0.5, hint: "above 0" },
  ],
  sampleParams: { mu: 170, sigma: 10 },
  sampleMode: "lt",
  sampleA: 180,
  sampleB: 190,
  sampleP: 0.95,
  pdf: (x, p) => normalPdf(x, p.mu, p.sigma),
  cdf: (x, p) => normalCdf(x, p.mu, p.sigma),
  quantile: (q, p) => normalQuantile(q, p.mu, p.sigma),
  range: (p) => [p.mu - 4 * p.sigma, p.mu + 4 * p.sigma],
  stats: (p, d) => [
    { label: "Mean", value: fmt(p.mu, d) },
    { label: "Variance σ²", value: fmt(p.sigma * p.sigma, d) },
    { label: "Standard deviation σ", value: fmt(p.sigma, d) },
  ],
  steps: ({ mode, a, b, p, result, params, d }) => {
    const mu = params.mu;
    const sd = params.sigma;
    const z = (x: number) => (x - mu) / sd;
    if (mode === "lt") return [
      <>Convert to a z-score: z = (x − μ) / σ = ({fmt(a, d)} − {fmt(mu, d)}) / {fmt(sd, d)} = {fmt(z(a), d)}.</>,
      <>P(X &lt; {fmt(a, d)}) = P(Z &lt; {fmt(z(a), d)}) = Φ({fmt(z(a), d)}) = {fmt(result, d)}.</>,
      <>About {fmt(result * 100, 2)}% of values fall below {fmt(a, d)}.</>,
    ];
    if (mode === "gt") return [
      <>Convert to a z-score: z = (x − μ) / σ = ({fmt(a, d)} − {fmt(mu, d)}) / {fmt(sd, d)} = {fmt(z(a), d)}.</>,
      <>P(X &gt; {fmt(a, d)}) = 1 − Φ({fmt(z(a), d)}) = 1 − {fmt(1 - result, d)} = {fmt(result, d)}.</>,
      <>About {fmt(result * 100, 2)}% of values fall above {fmt(a, d)}.</>,
    ];
    if (mode === "between") return [
      <>Convert both ends to z-scores: z₁ = {fmt(z(a), d)} and z₂ = {fmt(z(b), d)}.</>,
      <>P({fmt(a, d)} &lt; X &lt; {fmt(b, d)}) = Φ({fmt(z(b), d)}) − Φ({fmt(z(a), d)}) = {fmt(result, d)}.</>,
      <>About {fmt(result * 100, 2)}% of values fall between {fmt(a, d)} and {fmt(b, d)}.</>,
    ];
    const zp = normalQuantile(p);
    return [
      <>Find the standard normal quantile first: z = {fmt(zp, d)} has Φ(z) = {fmt(p, d)}.</>,
      <>Then un-standardise: x = μ + σ·z = {fmt(mu, d)} + {fmt(sd, d)} × {fmt(zp, d)} = {fmt(result, d)}.</>,
    ];
  },
};

export const T_CONFIG: ContinuousConfig = {
  key: "Student's t Distribution",
  fileBase: "t-distribution",
  params: [
    { key: "df", label: "Degrees of freedom ν", def: 10, min: 0, step: 1, hint: "whole number, above 0" },
  ],
  sampleParams: { df: 10 },
  sampleMode: "lt",
  sampleA: 2.228,
  sampleB: 3,
  sampleP: 0.975,
  pdf: (x, p) => tPdf(x, p.df),
  cdf: (x, p) => tCdf(x, p.df),
  quantile: (q, p) => tQuantile(q, p.df),
  range: (p) => [tQuantile(0.001, p.df), tQuantile(0.999, p.df)],
  stats: (p, d) => [
    { label: "Mean", value: p.df > 1 ? "0" : "— (needs df > 1)" },
    { label: "Variance", value: p.df > 2 ? fmt(p.df / (p.df - 2), d) : "— (needs df > 2)" },
  ],
  steps: (ctx) => cdfSteps("t", ctx),
  overlay: { label: "Standard normal", color: "#f472b6", pdf: (x) => normalPdf(x, 0, 1) },
  note: "With few degrees of freedom the t curve has heavier tails than the normal curve (shown dashed). As the degrees of freedom grow, the t distribution approaches the standard normal.",
};

export const CHISQ_CONFIG: ContinuousConfig = {
  key: "Chi-Squared Distribution",
  fileBase: "chi-squared-distribution",
  params: [
    { key: "df", label: "Degrees of freedom", def: 5, min: 0, step: 1, hint: "whole number, above 0" },
  ],
  sampleParams: { df: 5 },
  sampleMode: "gt",
  sampleA: 11.07,
  sampleB: 15,
  sampleP: 0.95,
  pdf: (x, p) => (x <= 0 ? 0 : Math.exp(-x / 2 + (p.df / 2 - 1) * Math.log(x) - (p.df / 2) * Math.log(2) - logGamma(p.df / 2))),
  cdf: (x, p) => chiSqCdf(x, p.df),
  quantile: (q, p) => chiSqQuantile(q, p.df),
  range: (p) => [0, chiSqQuantile(0.999, p.df)],
  stats: (p, d) => [
    { label: "Mean", value: fmt(p.df, d) },
    { label: "Variance", value: fmt(2 * p.df, d) },
    { label: "Mode", value: p.df >= 2 ? fmt(p.df - 2, d) : "0" },
  ],
  steps: (ctx) => cdfSteps("chi-square", ctx),
};

export const F_CONFIG: ContinuousConfig = {
  key: "F Distribution",
  fileBase: "f-distribution",
  params: [
    { key: "df1", label: "Numerator df (df₁)", def: 5, min: 0, step: 1, hint: "whole number, above 0" },
    { key: "df2", label: "Denominator df (df₂)", def: 10, min: 0, step: 1, hint: "whole number, above 0" },
  ],
  sampleParams: { df1: 5, df2: 10 },
  sampleMode: "gt",
  sampleA: 3.326,
  sampleB: 5,
  sampleP: 0.95,
  pdf: (x, p) => {
    if (x <= 0) return 0;
    const { df1: d1, df2: d2 } = p;
    return Math.exp(
      logGamma((d1 + d2) / 2) - logGamma(d1 / 2) - logGamma(d2 / 2) +
      (d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(x) -
      ((d1 + d2) / 2) * Math.log(1 + (d1 * x) / d2),
    );
  },
  cdf: (x, p) => fCdf(x, p.df1, p.df2),
  quantile: (q, p) => fQuantile(q, p.df1, p.df2),
  range: (p) => [0, fQuantile(0.999, p.df1, p.df2)],
  stats: (p, d) => [
    { label: "Mean", value: p.df2 > 2 ? fmt(p.df2 / (p.df2 - 2), d) : "— (needs df₂ > 2)" },
    {
      label: "Variance",
      value: p.df2 > 4
        ? fmt((2 * p.df2 * p.df2 * (p.df1 + p.df2 - 2)) / (p.df1 * (p.df2 - 2) * (p.df2 - 2) * (p.df2 - 4)), d)
        : "— (needs df₂ > 4)",
    },
  ],
  steps: (ctx) => cdfSteps("F", ctx),
};

export const WEIBULL_CONFIG: ContinuousConfig = {
  key: "Weibull Distribution",
  fileBase: "weibull-distribution",
  params: [
    { key: "shape", label: "Shape k", def: 1.5, min: 0, step: 0.1, hint: "above 0" },
    { key: "scale", label: "Scale λ", def: 2, min: 0, step: 0.1, hint: "above 0" },
  ],
  sampleParams: { shape: 1.5, scale: 2 },
  sampleMode: "lt",
  sampleA: 2,
  sampleB: 4,
  sampleP: 0.9,
  pdf: (x, p) => weibullPdf(x, p.shape, p.scale),
  cdf: (x, p) => weibullCdf(x, p.shape, p.scale),
  quantile: (q, p) => weibullQuantile(q, p.shape, p.scale),
  range: (p) => [0, weibullQuantile(0.999, p.shape, p.scale)],
  stats: (p, d) => [
    { label: "Mean", value: fmt(p.scale * Math.exp(logGamma(1 + 1 / p.shape)), d) },
    { label: "Median", value: fmt(p.scale * Math.pow(Math.log(2), 1 / p.shape), d) },
  ],
  steps: (ctx) => cdfSteps("Weibull", ctx),
  note: "At the scale value itself the CDF is always 1 − e⁻¹ ≈ 0.6321 — about 63% of lifetimes fall below the scale. When the shape is 1, the Weibull is the exponential distribution.",
};

export const EXP_CONFIG: ContinuousConfig = {
  key: "Exponential Distribution",
  fileBase: "exponential-distribution",
  params: [
    { key: "rate", label: "Rate λ", def: 1, min: 0, step: 0.1, hint: "above 0" },
  ],
  sampleParams: { rate: 2 },
  sampleMode: "lt",
  sampleA: 1,
  sampleB: 2,
  sampleP: 0.9,
  pdf: (x, p) => expPdf(x, p.rate),
  cdf: (x, p) => expCdf(x, p.rate),
  quantile: (q, p) => expQuantile(q, p.rate),
  range: (p) => [0, expQuantile(0.999, p.rate)],
  stats: (p, d) => [
    { label: "Mean 1/λ", value: fmt(1 / p.rate, d) },
    { label: "Variance 1/λ²", value: fmt(1 / (p.rate * p.rate), d) },
    { label: "Median ln 2 / λ", value: fmt(Math.log(2) / p.rate, d) },
  ],
  steps: (ctx) => cdfSteps("exponential", ctx),
  note: "Memoryless: P(X > s + t | X > s) = P(X > t). How long you have already waited tells you nothing about how much longer you will wait.",
};

export const CONTINUOUS_CONFIGS: Record<string, ContinuousConfig> = {
  normal: NORMAL_CONFIG,
  t: T_CONFIG,
  "chi-squared": CHISQ_CONFIG,
  f: F_CONFIG,
  weibull: WEIBULL_CONFIG,
  exponential: EXP_CONFIG,
};

export function NormalDistribution() {
  return <ContinuousDistTool config={NORMAL_CONFIG} />;
}
export function TDistribution() {
  return <ContinuousDistTool config={T_CONFIG} />;
}
export function ChiSquaredDistribution() {
  return <ContinuousDistTool config={CHISQ_CONFIG} />;
}
export function FDistribution() {
  return <ContinuousDistTool config={F_CONFIG} />;
}
export function WeibullDistribution() {
  return <ContinuousDistTool config={WEIBULL_CONFIG} />;
}
export function ExponentialDistribution() {
  return <ContinuousDistTool config={EXP_CONFIG} />;
}
