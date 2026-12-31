"use client";

import { fmt } from "@/lib/stats-basics";
import { binomCdf, binomMean, binomPmf, binomVariance, poissonCdf, poissonPmf } from "@/lib/distributions";
import { DiscreteConfig, DiscreteDistTool } from "./dist-shared";

export const BINOMIAL_CONFIG: DiscreteConfig = {
  key: "Binomial Distribution",
  fileBase: "binomial-distribution",
  params: [
    { key: "n", label: "Number of trials n", def: 10, min: 0, step: 1, hint: "whole number, above 0" },
    { key: "p", label: "Success probability p", def: 0.5, minIn: 0, maxIn: 1, step: 0.05, hint: "between 0 and 1" },
  ],
  sampleParams: { n: 10, p: 0.5 },
  sampleK: 2,
  pmf: (k, p) => binomPmf(k, p.n, p.p),
  cdf: (k, p) => binomCdf(k, p.n, p.p),
  kMax: (p) => Math.min(Math.max(p.n, 1), 60),
  stats: (p, d) => [
    { label: "Mean np", value: fmt(binomMean(p.n, p.p), d) },
    { label: "Variance np(1−p)", value: fmt(binomVariance(p.n, p.p), d) },
    { label: "Standard deviation", value: fmt(Math.sqrt(binomVariance(p.n, p.p)), d) },
  ],
  steps: ({ mode, k, a, b, result, params, d }) => {
    const { n, p } = params;
    const comb = (nn: number, kk: number) => {
      if (kk < 0 || kk > nn) return 0;
      let c = 1;
      const kk2 = Math.min(kk, nn - kk);
      for (let i = 0; i < kk2; i++) c = (c * (nn - i)) / (i + 1);
      return Math.round(c);
    };
    if (mode === "exact") return [
      <>Use P(X = k) = C(n, k) · p^k · (1−p)^(n−k) with n = {n}, k = {k}, p = {fmt(p, d)}.</>,
      <>C({n}, {k}) = {fmt(comb(n, k), 0)}, so P(X = {k}) = {fmt(comb(n, k), 0)} × {fmt(p, d)}^{k} × {fmt(1 - p, d)}^{n - k} = {fmt(result, d)}.</>,
      <>About {fmt(result * 100, 2)}% of the time you get exactly {k} successes.</>,
    ];
    if (mode === "le") return [
      <>Add the exact probabilities from 0 up to {k}: P(X ≤ {k}) = Σ P(X = i) for i = 0…{k}.</>,
      <>P(X ≤ {k}) = {fmt(result, d)}.</>,
    ];
    if (mode === "ge") return [
      <>Use the complement: P(X ≥ {k}) = 1 − P(X ≤ {k - 1}) = 1 − {fmt(1 - result, d)} = {fmt(result, d)}.</>,
    ];
    return [
      <>Add the exact probabilities from {a} to {b}: P({a} ≤ X ≤ {b}) = Σ P(X = i) for i = {a}…{b}.</>,
      <>P({a} ≤ X ≤ {b}) = {fmt(result, d)}.</>,
    ];
  },
  note: "Each trial is independent with the same success probability p. The chart shows one bar per possible number of successes.",
};

export const POISSON_CONFIG: DiscreteConfig = {
  key: "Poisson Distribution",
  fileBase: "poisson-distribution",
  params: [
    { key: "lambda", label: "Mean λ (events per interval)", def: 2, min: 0, step: 0.5, hint: "above 0" },
  ],
  sampleParams: { lambda: 2 },
  sampleK: 3,
  pmf: (k, p) => poissonPmf(k, p.lambda),
  cdf: (k, p) => poissonCdf(k, p.lambda),
  kMax: (p) => {
    // Smallest k with CDF >= 0.999, capped at 40.
    let k = 0;
    while (poissonCdf(k, p.lambda) < 0.999 && k < 40) k++;
    return Math.max(k, 6);
  },
  stats: (p, d) => [
    { label: "Mean λ", value: fmt(p.lambda, d) },
    { label: "Variance λ", value: fmt(p.lambda, d) },
    { label: "Standard deviation √λ", value: fmt(Math.sqrt(p.lambda), d) },
  ],
  steps: ({ mode, k, a, b, result, params, d }) => {
    const lam = params.lambda;
    if (mode === "exact") return [
      <>Use P(X = k) = e^(−λ) · λ^k / k! with λ = {fmt(lam, d)} and k = {k}.</>,
      <>P(X = {k}) = e^(−{fmt(lam, d)}) × {fmt(lam, d)}^{k} / {k}! = {fmt(result, d)}.</>,
      <>About {fmt(result * 100, 2)}% of intervals contain exactly {k} events.</>,
    ];
    if (mode === "le") return [
      <>Add the exact probabilities from 0 up to {k}: P(X ≤ {k}) = Σ P(X = i) for i = 0…{k}.</>,
      <>P(X ≤ {k}) = {fmt(result, d)}.</>,
    ];
    if (mode === "ge") return [
      <>Use the complement: P(X ≥ {k}) = 1 − P(X ≤ {k - 1}) = 1 − {fmt(1 - result, d)} = {fmt(result, d)}.</>,
    ];
    return [
      <>Add the exact probabilities from {a} to {b}: P({a} ≤ X ≤ {b}) = Σ P(X = i) for i = {a}…{b}.</>,
      <>P({a} ≤ X ≤ {b}) = {fmt(result, d)}.</>,
    ];
  },
  note: "The Poisson counts events in a fixed interval when events happen independently at a constant average rate. Its mean and its variance are both λ.",
};

export const DISCRETE_CONFIGS: Record<string, DiscreteConfig> = {
  binomial: BINOMIAL_CONFIG,
  poisson: POISSON_CONFIG,
};

export function BinomialDistribution() {
  return <DiscreteDistTool config={BINOMIAL_CONFIG} />;
}
export function PoissonDistribution() {
  return <DiscreteDistTool config={POISSON_CONFIG} />;
}
