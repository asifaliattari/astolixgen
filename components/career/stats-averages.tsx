"use client";

import { useMemo, useState } from "react";
import { Card, PrivacyNote } from "./ui";
import { CopyResults, DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import {
  coefficientOfVariation,
  fmt,
  fmtFull,
  geometricMean,
  harmonicMean,
  mean,
  meanAbsoluteDeviation,
  parseNumbers,
  sd,
  sem,
  sortAsc,
  sum,
  variance,
} from "@/lib/stats-basics";

const SAMPLE = "12, 15, 18, 21, 22, 24, 24, 27, 29, 31, 33, 35, 38, 42, 45, 48, 52, 55, 61, 68";
const POSITIVE_SAMPLE = "4, 8, 15, 16, 23, 42";

/** Small shell for the single-number tools: input + live result. */
export function SingleToolShell({
  title,
  sample,
  result,
}: {
  title: string;
  sample: string;
  result: (values: number[], decimals: number) => React.ReactNode;
}) {
  const [text, setText] = useState("");
  const [decimals, setDecimals] = useState(2);
  const { values } = useMemo(() => parseNumbers(text), [text]);
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title={title}>
        <NumberDataInput label="Paste your data" value={text} onChange={setText} sample={sample} />
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>
      {values.length > 0 ? result(values, decimals) : null}
    </div>
  );
}

export function StandardDeviation() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const n = values.length;
        const m = mean(values);
        const ss = values.reduce((a, x) => a + (x - m) ** 2, 0);
        const vS = variance(values, true);
        const vP = variance(values, false);
        const sdS = sd(values, true);
        const sdP = sd(values, false);
        return (
          <Card title="Standard deviation" action={<CopyResults text={`Sample SD (s) = ${fmt(sdS, d)}\nPopulation SD (σ) = ${fmt(sdP, d)}\nMean = ${fmt(m, d)}, n = ${n}`} />}>
            <StatGrid
              rows={[
                { label: "Mean", value: fmt(m, d) },
                { label: "Sample SD (s)", value: fmt(sdS, d), note: "÷ (n − 1) — use for samples" },
                { label: "Population SD (σ)", value: fmt(sdP, d), note: "÷ n — use when you have the whole population" },
                { label: "Sample variance (s²)", value: fmt(vS, d) },
                { label: "Population variance (σ²)", value: fmt(vP, d) },
              ]}
            />
            <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm text-slate-300">
              APA style: <span className="font-mono text-slate-100">M = {fmt(m, d)}, SD = {fmt(sdS, d)}</span>{" "}
              (report the sample SD for a sample, the population SD only when the data are the whole population).
            </p>
            <Steps
              title="Step-by-step working"
              items={[
                <>Mean x̄ = Σx / n = {fmtFull(sum(values))} / {n} = {fmt(m, d)}.</>,
                <>Sum of squared deviations Σ(x − x̄)² = {fmtFull(ss)}.</>,
                <>Sample variance s² = Σ(x − x̄)² / (n − 1) = {fmtFull(ss)} / {n - 1} = {fmt(vS, d)}; s = √s² = {fmt(sdS, d)}.</>,
                <>Population variance σ² = Σ(x − μ)² / n = {fmtFull(ss)} / {n} = {fmt(vP, d)}; σ = √σ² = {fmt(sdP, d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function Variance() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const n = values.length;
        const m = mean(values);
        const ss = values.reduce((a, x) => a + (x - m) ** 2, 0);
        return (
          <Card title="Variance">
            <StatGrid
              rows={[
                { label: "Mean", value: fmt(m, d) },
                { label: "Sample variance (s²)", value: fmt(variance(values, true), d), note: "÷ (n − 1)" },
                { label: "Population variance (σ²)", value: fmt(variance(values, false), d), note: "÷ n" },
                { label: "Sample SD (s)", value: fmt(sd(values, true), d) },
                { label: "Standard error of the mean", value: fmt(sem(values), d) },
                { label: "Mean absolute deviation", value: fmt(meanAbsoluteDeviation(values), d) },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Mean x̄ = {fmt(m, d)}.</>,
                <>Sum of squared deviations Σ(x − x̄)² = {fmtFull(ss)}.</>,
                <>Sample variance s² = {fmtFull(ss)} / ({n} − 1) = {fmt(variance(values, true), d)}.</>,
                <>Population variance σ² = {fmtFull(ss)} / {n} = {fmt(variance(values, false), d)}.</>,
                <>SEM = s / √n = {fmt(sem(values), d)}; MAD = average |x − x̄| = {fmt(meanAbsoluteDeviation(values), d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function CoefficientOfVariation() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const m = mean(values);
        const s = sd(values, true);
        const cv = coefficientOfVariation(values, true);
        return (
          <Card title="Coefficient of variation">
            <StatGrid
              rows={[
                { label: "Mean (x̄)", value: fmt(m, d) },
                { label: "Sample SD (s)", value: fmt(s, d) },
                { label: "Coefficient of variation", value: `${fmt(cv, d)}%`, note: "CV = (s / x̄) × 100" },
              ]}
            />
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              The CV has no unit, so it lets you compare the relative variability of data sets measured on different
              scales. A CV under about 10% is usually called low variability; above 30% is high — but always compare
              within your own field&apos;s norms.
            </p>
            <Steps
              title="Step-by-step working"
              items={[
                <>Mean x̄ = {fmt(m, d)}; sample SD s = {fmt(s, d)}.</>,
                <>CV = (s / x̄) × 100 = ({fmt(s, d)} / {fmt(m, d)}) × 100 = {fmt(cv, d)}%.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function Average() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const n = values.length;
        const s = sum(values);
        return (
          <Card title="Average (arithmetic mean)">
            <StatGrid
              rows={[
                { label: "Count (n)", value: String(n) },
                { label: "Sum (Σx)", value: fmt(s, d) },
                { label: "Average (x̄)", value: fmt(mean(values), d) },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Add all values: Σx = {sortAsc(values).join(" + ")} = {fmtFull(s)}.</>,
                <>Divide by the count: x̄ = Σx / n = {fmtFull(s)} / {n} = {fmt(mean(values), d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function SampleMean() {
  return (
    <SingleToolShell
      title="Your sample data"
      sample={SAMPLE}
      result={(values, d) => {
        const n = values.length;
        const s = sum(values);
        const m = mean(values);
        return (
          <Card title="Sample mean">
            <StatGrid
              rows={[
                { label: "Sample size (n)", value: String(n) },
                { label: "Sum (Σx)", value: fmt(s, d) },
                { label: "Sample mean (x̄)", value: fmt(m, d) },
                { label: "Standard error (SEM)", value: fmt(sem(values), d), note: "s / √n" },
              ]}
            />
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              The sample mean x̄ estimates the population mean μ. The standard error tells you how far x̄ typically
              sits from μ: about 68% of samples land within one SEM of the true mean.
            </p>
            <Steps
              title="Step-by-step working"
              items={[
                <>Sample size n = {n}; sum Σx = {fmtFull(s)}.</>,
                <>Sample mean x̄ = Σx / n = {fmtFull(s)} / {n} = {fmt(m, d)}.</>,
                <>SEM = s / √n = {fmt(sd(values, true), d)} / √{n} = {fmt(sem(values), d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function GeometricMean() {
  return (
    <SingleToolShell
      title="Your data (all values must be positive)"
      sample={POSITIVE_SAMPLE}
      result={(values, d) => {
        const gm = geometricMean(values);
        const n = values.length;
        const product = values.reduce((a, x) => a * x, 1);
        return (
          <Card title="Geometric mean">
            {gm === null ? (
              <p className="text-sm text-amber-300">
                The geometric mean is only defined for positive values — your data contains a zero or a negative
                number. Remove those values and try again.
              </p>
            ) : (
              <>
                <StatGrid
                  rows={[
                    { label: "Count (n)", value: String(n) },
                    { label: "Product (Πx)", value: fmtFull(product) },
                    { label: "Geometric mean", value: fmt(gm, d) },
                    { label: "Arithmetic mean (for comparison)", value: fmt(mean(values), d) },
                  ]}
                />
                <Steps
                  title="Step-by-step working"
                  items={[
                    <>Multiply all values: Πx = {values.join(" × ")} = {fmtFull(product)}.</>,
                    <>Take the n-th root: GM = (Πx)^(1/n) = ({fmtFull(product)})^(1/{n}) = {fmt(gm, d)}.</>,
                    <>Equivalently, GM = exp(average of ln x). The geometric mean is always ≤ the arithmetic mean.</>,
                  ]}
                />
              </>
            )}
          </Card>
        );
      }}
    />
  );
}

export function HarmonicMean() {
  return (
    <SingleToolShell
      title="Your data (all values must be positive)"
      sample={POSITIVE_SAMPLE}
      result={(values, d) => {
        const hm = harmonicMean(values);
        const n = values.length;
        const recipSum = values.reduce((a, x) => a + 1 / x, 0);
        return (
          <Card title="Harmonic mean">
            {hm === null ? (
              <p className="text-sm text-amber-300">
                The harmonic mean is only defined for positive values — your data contains a zero or a negative
                number. Remove those values and try again.
              </p>
            ) : (
              <>
                <StatGrid
                  rows={[
                    { label: "Count (n)", value: String(n) },
                    { label: "Sum of reciprocals (Σ 1/x)", value: fmt(recipSum, d) },
                    { label: "Harmonic mean", value: fmt(hm, d) },
                    { label: "Arithmetic mean (for comparison)", value: fmt(mean(values), d) },
                  ]}
                />
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Use the harmonic mean for rates and ratios — for example the average speed over equal distances, or
                  the average price per unit. It is always ≤ the geometric mean ≤ the arithmetic mean.
                </p>
                <Steps
                  title="Step-by-step working"
                  items={[
                    <>Add the reciprocals: Σ(1/x) = {values.map((x) => `1/${fmtFull(x)}`).join(" + ")} = {fmt(recipSum, d)}.</>,
                    <>Harmonic mean H = n / Σ(1/x) = {n} / {fmt(recipSum, d)} = {fmt(hm, d)}.</>,
                  ]}
                />
              </>
            )}
          </Card>
        );
      }}
    />
  );
}
