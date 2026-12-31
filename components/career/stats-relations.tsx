"use client";

import { useMemo, useState } from "react";
import { Card, Field, PrivacyNote, inputCls } from "./ui";
import { CopyResults, DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import { SingleToolShell } from "./stats-averages";
import {
  correlationStrength,
  fmt,
  fmtFull,
  isStochastic,
  kurtosis,
  kurtosisPopulation,
  markovNthStep,
  markovSteadyState,
  mean,
  meanAbsoluteDeviation,
  median,
  medianAbsoluteDeviation,
  parseNumbers,
  pearson,
  skewness,
  skewnessPopulation,
  sortAsc,
  spearman,
  tukeyFences,
  zScores,
} from "@/lib/stats-basics";

const SAMPLE = "12, 15, 18, 21, 22, 24, 24, 27, 29, 31, 33, 35, 38, 42, 45, 48, 52, 55, 61, 68";
const X_SAMPLE = "10, 20, 30, 40, 50, 60, 70, 80";
const Y_SAMPLE = "12, 25, 29, 41, 48, 63, 69, 84";

export function Correlation() {
  const [xText, setXText] = useState("");
  const [yText, setYText] = useState("");
  const [decimals, setDecimals] = useState(2);
  const { values: xs } = useMemo(() => parseNumbers(xText), [xText]);
  const { values: ys } = useMemo(() => parseNumbers(yText), [yText]);
  const n = Math.min(xs.length, ys.length);
  const paired = n >= 2 && xs.length === ys.length;
  const r = paired ? pearson(xs, ys) : NaN;
  const rho = paired ? spearman(xs, ys) : NaN;
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your two variables — one value per line, paired in order">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberDataInput label="Variable X" value={xText} onChange={setXText} sample={X_SAMPLE} />
          <NumberDataInput label="Variable Y" value={yText} onChange={setYText} sample={Y_SAMPLE} />
        </div>
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
        {xs.length > 0 && ys.length > 0 && xs.length !== ys.length ? (
          <p className="mt-3 text-sm text-amber-300">
            X has {xs.length} values and Y has {ys.length} — paired correlation needs the same number of values in
            each. The first {n} pairs are used below.
          </p>
        ) : null}
      </Card>
      {n >= 2 ? (
        <Card
          title="Correlation"
          action={
            <CopyResults
              text={`Pearson r = ${fmt(r, decimals)}\nSpearman's rho = ${fmt(rho, decimals)}\nInterpretation: ${correlationStrength(r)} (${r >= 0 ? "positive" : "negative"})`}
            />
          }
        >
          <StatGrid
            rows={[
              { label: "Pearson r", value: fmt(r, decimals), note: "linear relationship" },
              { label: "Spearman's rho (ρ)", value: fmt(rho, decimals), note: "rank relationship" },
              { label: "r² (variance explained)", value: fmt(r * r, decimals) },
              {
                label: "Interpretation",
                value: `${correlationStrength(r)}${r >= 0 ? " positive" : " negative"}`,
              },
            ]}
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Pearson&apos;s r measures a straight-line relationship; Spearman&apos;s rho measures any monotonic
            relationship by ranking the data first, so it is safer when the relationship is curved or the data has
            outliers. Correlation never proves causation — two variables can move together because both depend on a
            third factor.
          </p>
          <Steps
            title="Step-by-step working (Pearson)"
            items={[
              <>Paired values (n = {n}): X = {xs.slice(0, n).join(", ")}; Y = {ys.slice(0, n).join(", ")}.</>,
              <>Means: x̄ = {fmt(mean(xs.slice(0, n)), decimals)}, ȳ = {fmt(mean(ys.slice(0, n)), decimals)}.</>,
              <>
                r = Σ(x − x̄)(y − ȳ) / √(Σ(x − x̄)² × Σ(y − ȳ)²) = {fmt(r, decimals)}. r² = {fmt(r * r, decimals)},
                so about {fmt(r * r * 100, 1)}% of the variation in Y is explained by its linear relationship with X.
              </>,
              <>Spearman&apos;s rho ranks both variables (average ranks for ties) and applies the same formula to the ranks: ρ = {fmt(rho, decimals)}.</>,
            ]}
          />
        </Card>
      ) : null}
    </div>
  );
}

export function Outliers() {
  return (
    <SingleToolShell
      title="Your data"
      sample={"12, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 95"}
      result={(values, d) => {
        const t = tukeyFences(values);
        const zs = zScores(values);
        const flagged = zs.filter((z) => Math.abs(z.z) >= 3);
        return (
          <Card title="Outliers — Tukey fences and Z-scores">
            <StatGrid
              rows={[
                { label: "Q1", value: fmt(t.q1, d) },
                { label: "Q3", value: fmt(t.q3, d) },
                { label: "IQR", value: fmt(t.iqr, d) },
                { label: "Lower fence (Q1 − 1.5×IQR)", value: fmt(t.lower, d) },
                { label: "Upper fence (Q3 + 1.5×IQR)", value: fmt(t.upper, d) },
                {
                  label: "Outliers (Tukey)",
                  value: t.outliers.length ? t.outliers.map((v) => fmt(v, d)).join(", ") : "None",
                },
                {
                  label: "Outliers (|z| ≥ 3)",
                  value: flagged.length ? flagged.map((z) => `${fmt(z.value, d)} (z = ${fmt(z.z, d)})`).join(", ") : "None",
                },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Quartiles: Q1 = {fmt(t.q1, d)}, Q3 = {fmt(t.q3, d)}, IQR = {fmt(t.iqr, d)}.</>,
                <>Fences: lower = Q1 − 1.5 × IQR = {fmt(t.lower, d)}; upper = Q3 + 1.5 × IQR = {fmt(t.upper, d)}.</>,
                t.outliers.length
                  ? <>Values outside the fences — {t.outliers.map((v) => fmt(v, d)).join(", ")} — are flagged as outliers by Tukey&apos;s rule.</>
                  : <>No value falls outside the fences, so Tukey&apos;s rule flags no outliers.</>,
                <>Z-scores use the sample mean and SD: z = (x − x̄) / s. Values with |z| ≥ 3 are far from the mean and are listed above.</>,
              ]}
            />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-3">Value</th>
                    <th className="py-2 pr-3">Z-score</th>
                    <th className="py-2">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {zs.map((z, i) => (
                    <tr key={i} className="border-b border-white/5 text-slate-300">
                      <td className="py-2 pr-3">{fmt(z.value, d)}</td>
                      <td className="py-2 pr-3">{fmt(z.z, d)}</td>
                      <td className="py-2">
                        {Math.abs(z.z) >= 3 ? (
                          <span className="text-rose-300">Outlier (|z| ≥ 3)</span>
                        ) : Math.abs(z.z) >= 2 ? (
                          <span className="text-amber-300">Unusual (|z| ≥ 2)</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        );
      }}
    />
  );
}

export function MeanAbsoluteDeviation() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const m = mean(values);
        const mad = meanAbsoluteDeviation(values);
        return (
          <Card title="Mean absolute deviation">
            <StatGrid
              rows={[
                { label: "Mean (x̄)", value: fmt(m, d) },
                { label: "Mean absolute deviation", value: fmt(mad, d), note: "average |x − x̄|" },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Mean x̄ = {fmt(m, d)}.</>,
                <>For each value, find |x − x̄| and add them: Σ|x − x̄| = {fmtFull(values.reduce((a, x) => a + Math.abs(x - m), 0))}.</>,
                <>Divide by n: MAD = {fmtFull(values.reduce((a, x) => a + Math.abs(x - m), 0))} / {values.length} = {fmt(mad, d)}.</>,
                <>Unlike the standard deviation, the MAD is in the same units as the data and is not inflated by squaring — it is the average distance of a value from the mean.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function MedianAbsoluteDeviation() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const med = median(values);
        const mad = medianAbsoluteDeviation(values);
        const devs = sortAsc(values.map((v) => Math.abs(v - med)));
        return (
          <Card title="Median absolute deviation">
            <StatGrid
              rows={[
                { label: "Median", value: fmt(med, d) },
                { label: "Median absolute deviation", value: fmt(mad, d), note: "median |x − median|" },
                { label: "Scaled MAD (× 1.4826)", value: fmt(mad * 1.4826, d), note: "robust SD estimate for normal data" },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Median = {fmt(med, d)}.</>,
                <>Absolute deviations |x − median|, sorted: {devs.map((x) => fmt(x, d)).join(", ")}.</>,
                <>The median of those deviations is {fmt(mad, d)} — that is the median absolute deviation.</>,
                <>For roughly normal data, MAD × 1.4826 ≈ {fmt(mad * 1.4826, d)} estimates the standard deviation, robustly — a few wild values barely move it.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function SkewnessKurtosis() {
  return (
    <SingleToolShell
      title="Your data"
      sample={SAMPLE}
      result={(values, d) => {
        const sk = skewness(values);
        const skP = skewnessPopulation(values);
        const ku = kurtosis(values);
        const kuP = kurtosisPopulation(values);
        const skewWord = Number.isNaN(sk) ? "—" : sk > 0.5 ? "Right-skewed (long right tail)" : sk < -0.5 ? "Left-skewed (long left tail)" : "Roughly symmetric";
        const kurtWord = Number.isNaN(ku) ? "—" : ku > 1 ? "Heavy tails (leptokurtic)" : ku < -1 ? "Light tails (platykurtic)" : "Near-normal tail weight (mesokurtic)";
        return (
          <Card title="Skewness and kurtosis">
            <StatGrid
              rows={[
                { label: "Skewness (sample, G1)", value: fmt(sk, d) },
                { label: "Skewness (population)", value: fmt(skP, d) },
                { label: "Shape", value: skewWord },
                { label: "Excess kurtosis (sample, G2)", value: fmt(ku, d) },
                { label: "Excess kurtosis (population)", value: fmt(kuP, d) },
                { label: "Tail weight", value: kurtWord },
              ]}
            />
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Skewness measures asymmetry: positive means the right tail is longer (mean &gt; median). Excess kurtosis
              measures tail weight against the normal distribution (0): positive means heavier tails and more outliers.
              Both need at least 3 (skewness) and 4 (kurtosis) values, and both are very sensitive to outliers.
            </p>
            <Steps
              title="Step-by-step working"
              items={[
                <>Sample skewness G1 uses the adjusted Fisher formula with n = {values.length}; population skewness is the plain moment ratio m₃ / m₂^(3/2).</>,
                <>Sample excess kurtosis G2 is the adjusted Fisher formula; population excess kurtosis is m₄ / m₂² − 3.</>,
                <>Rule of thumb: |skewness| under 0.5 is roughly symmetric; |excess kurtosis| under 1 is near-normal tails.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

const MARKOV_MATRIX_SAMPLE = `0.7, 0.3
0.4, 0.6`;
const MARKOV_VECTOR_SAMPLE = "1, 0";

export function MarkovChain() {
  const [matrixText, setMatrixText] = useState("");
  const [vectorText, setVectorText] = useState("");
  const [steps, setSteps] = useState("5");
  const P = useMemo(() => {
    return matrixText
      .split(/\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) =>
        l
          .split(/[\s,;]+/)
          .filter(Boolean)
          .map((t) => Number(t)),
      );
  }, [matrixText]);
  const v0 = useMemo(() => parseNumbers(vectorText).values, [vectorText]);
  const nSteps = Number(steps);
  const shapeOk =
    P.length >= 2 &&
    P.every((row) => row.length === P.length && row.every((v) => Number.isFinite(v) && v >= 0 && v <= 1));
  const stochastic = shapeOk && isStochastic(P);
  const vecOk = v0.length === P.length && v0.every((v) => v >= 0) && Math.abs(v0.reduce((a, b) => a + b, 0) - 1) < 1e-6;
  const canCompute = shapeOk && stochastic && vecOk && Number.isInteger(nSteps) && nSteps >= 0 && nSteps <= 50;
  const nth = canCompute ? markovNthStep(P, v0, nSteps) : null;
  const steady = canCompute ? markovSteadyState(P) : null;
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Transition matrix — one row per line, probabilities separated by commas">
        <Field label="Matrix P (each row must add to 1)">
          <textarea
            className={inputCls}
            rows={4}
            value={matrixText}
            onChange={(e) => setMatrixText(e.target.value)}
            placeholder={"0.7, 0.3\n0.4, 0.6"}
          />
        </Field>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="Starting vector v₀ (probabilities, must add to 1)">
            <input className={inputCls} value={vectorText} onChange={(e) => setVectorText(e.target.value)} placeholder="1, 0" />
          </Field>
          <Field label="Steps n">
            <input type="number" className={inputCls} value={steps} min={0} max={50} step={1} onChange={(e) => setSteps(e.target.value)} />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
            onClick={() => {
              setMatrixText(MARKOV_MATRIX_SAMPLE);
              setVectorText(MARKOV_VECTOR_SAMPLE);
            }}
          >
            Try sample data
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
            onClick={() => {
              setMatrixText("");
              setVectorText("");
            }}
          >
            Clear
          </button>
        </div>
        {matrixText && !shapeOk ? (
          <p className="mt-3 text-sm text-amber-300">
            The matrix must be square (same number of rows and columns), with every entry a probability between 0 and 1.
          </p>
        ) : null}
        {shapeOk && !stochastic ? (
          <p className="mt-3 text-sm text-amber-300">Every row of the matrix must add to 1 — check the row sums.</p>
        ) : null}
        {shapeOk && stochastic && vectorText && !vecOk ? (
          <p className="mt-3 text-sm text-amber-300">
            The starting vector must have one probability per state, all ≥ 0, adding to 1.
          </p>
        ) : null}
      </Card>
      {nth ? (
        <Card
          title={`${nSteps}-step probability vector`}
          action={
            <CopyResults
              text={`v${nSteps} = (${nth.vector.map((v) => fmt(v, 4)).join(", ")})\nSteady state = ${steady ? `(${steady.map((v) => fmt(v, 4)).join(", ")})` : "did not converge"}`}
            />
          }
        >
          <p className="font-display text-xl font-bold text-white">
            v<sub>{nSteps}</sub> = ({nth.vector.map((v) => fmt(v, 4)).join(", ")})
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Steady-state vector:{" "}
            {steady ? (
              <strong className="text-white">({steady.map((v) => fmt(v, 4)).join(", ")})</strong>
            ) : (
              "did not converge in 5000 iterations (the chain may be periodic — try more steps or a different matrix)"
            )}
          </p>
          <Steps
            title="Step-by-step working"
            items={nth.trace.map((v, k) => (
              <>
                Step {k}: v<sub>{k}</sub> = ({v.map((x) => fmt(x, 4)).join(", ")})
                {k > 0 ? " — each entry is the previous vector times the matching column of P." : " — your starting vector."}
              </>
            ))}
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            The steady state is the vector π with π·P = π: in the long run the chain spends that fraction of its time
            in each state, whatever state it started in. It is found here by repeating v·P until the vector stops
            changing.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
