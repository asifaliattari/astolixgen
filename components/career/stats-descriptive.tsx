"use client";

import { useMemo, useState } from "react";
import { Card, PrivacyNote } from "./ui";
import { CopyResults, DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import {
  coefficientOfVariation,
  fmt,
  fmtFull,
  kurtosis,
  mean,
  meanAbsoluteDeviation,
  median,
  modes,
  parseNumbers,
  quartiles,
  sd,
  sem,
  skewness,
  sortAsc,
  sum,
  variance,
} from "@/lib/stats-basics";

const SAMPLE = "12, 15, 18, 21, 22, 24, 24, 27, 29, 31, 33, 35, 38, 42, 45, 48, 52, 55, 61, 68";

/** Shared result block: input card + results card, used by the data tools. */
function DataToolShell({
  title,
  inputLabel,
  sample,
  result,
}: {
  title: string;
  inputLabel: string;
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
        <NumberDataInput label={inputLabel} value={text} onChange={setText} sample={sample} />
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>
      {values.length > 0 ? result(values, decimals) : null}
    </div>
  );
}

function sortedLine(values: number[]): string {
  return sortAsc(values).join(", ");
}

export function DescriptiveStatistics() {
  return (
    <DataToolShell
      title="Your data"
      inputLabel="Paste your data"
      sample={SAMPLE}
      result={(values, d) => {
        const s = sortAsc(values);
        const n = values.length;
        const m = mean(values);
        const med = median(values);
        const md = modes(values);
        const q = quartiles(values);
        const vS = variance(values, true);
        const sdS = sd(values, true);
        const cv = coefficientOfVariation(values, true);
        const se = sem(values);
        const sk = skewness(values);
        const ku = kurtosis(values);
        const ss = values.reduce((a, x) => a + (x - m) ** 2, 0);
        const summary = [
          `n = ${n}`,
          `Mean = ${fmt(m, d)}`,
          `Median = ${fmt(med, d)}`,
          `Mode = ${md.length ? md.map((x) => fmt(x, d)).join(", ") : "no mode (no value repeats)"}`,
          `Min = ${fmt(s[0], d)}, Max = ${fmt(s[n - 1], d)}, Range = ${fmt(s[n - 1] - s[0], d)}`,
          `Q1 = ${fmt(q.q1, d)}, Q3 = ${fmt(q.q3, d)}, IQR = ${fmt(q.iqr, d)}`,
          `Sample variance = ${fmt(vS, d)}, Sample SD = ${fmt(sdS, d)}`,
          `CV = ${fmt(cv, d)}%, SEM = ${fmt(se, d)}`,
          `Skewness = ${fmt(sk, d)}, Excess kurtosis = ${fmt(ku, d)}`,
        ].join("\n");
        return (
          <Card title="Descriptive statistics" action={<CopyResults text={summary} />}>
            <StatGrid
              rows={[
                { label: "Count (n)", value: String(n) },
                { label: "Mean (x̄)", value: fmt(m, d) },
                { label: "Median", value: fmt(med, d) },
                { label: "Mode", value: md.length ? md.map((x) => fmt(x, d)).join(", ") : "No mode" },
                { label: "Minimum", value: fmt(s[0], d) },
                { label: "Maximum", value: fmt(s[n - 1], d) },
                { label: "Range", value: fmt(s[n - 1] - s[0], d) },
                { label: "First quartile (Q1)", value: fmt(q.q1, d) },
                { label: "Third quartile (Q3)", value: fmt(q.q3, d) },
                { label: "Interquartile range (IQR)", value: fmt(q.iqr, d) },
                { label: "Sample variance (s²)", value: fmt(vS, d), note: "÷ (n − 1)" },
                { label: "Sample standard deviation (s)", value: fmt(sdS, d) },
                { label: "Coefficient of variation", value: `${fmt(cv, d)}%` },
                { label: "Standard error of the mean", value: fmt(se, d) },
                { label: "Skewness (sample)", value: fmt(sk, d) },
                { label: "Excess kurtosis (sample)", value: fmt(ku, d) },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Sorted data: {sortedLine(values)}.</>,
                <>Count n = {n}; sum Σx = {fmtFull(sum(values))}.</>,
                <>Mean x̄ = Σx / n = {fmtFull(sum(values))} / {n} = {fmt(m, d)}.</>,
                <>Median is the middle value of the sorted data = {fmt(med, d)}.</>,
                md.length
                  ? <>Mode: {md.map((x) => fmt(x, d)).join(", ")} occur(s) most often.</>
                  : <>Mode: no value repeats, so there is no mode.</>,
                <>Quartiles (linear interpolation): Q1 = {fmt(q.q1, d)}, Q3 = {fmt(q.q3, d)}, so IQR = Q3 − Q1 = {fmt(q.iqr, d)}.</>,
                <>Range = max − min = {fmt(s[n - 1], d)} − {fmt(s[0], d)} = {fmt(s[n - 1] - s[0], d)}.</>,
                <>Sample variance s² = Σ(x − x̄)² / (n − 1) = {fmtFull(ss)} / {n - 1} = {fmt(vS, d)}; SD s = √s² = {fmt(sdS, d)}.</>,
                <>Skewness and kurtosis are the sample (Fisher-adjusted) values; a skewness near 0 means roughly symmetric data.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function MeanMedianMode() {
  return (
    <DataToolShell
      title="Your data"
      inputLabel="Paste your data"
      sample={SAMPLE}
      result={(values, d) => {
        const s = sortAsc(values);
        const n = values.length;
        const m = mean(values);
        const med = median(values);
        const md = modes(values);
        const q = quartiles(values);
        return (
          <Card title="Mean, median and mode">
            <StatGrid
              rows={[
                { label: "Mean (x̄)", value: fmt(m, d) },
                { label: "Median", value: fmt(med, d) },
                { label: "Mode", value: md.length ? md.map((x) => fmt(x, d)).join(", ") : "No mode" },
                { label: "First quartile (Q1)", value: fmt(q.q1, d) },
                { label: "Third quartile (Q3)", value: fmt(q.q3, d) },
                { label: "Interquartile range (IQR)", value: fmt(q.iqr, d) },
                { label: "Range", value: fmt(s[n - 1] - s[0], d) },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Sorted data: {sortedLine(values)}.</>,
                <>Mean = Σx / n = {fmtFull(sum(values))} / {n} = {fmt(m, d)}.</>,
                <>Median = middle value of the sorted data = {fmt(med, d)}.</>,
                md.length
                  ? <>Mode = {md.map((x) => fmt(x, d)).join(", ")} (most frequent value{md.length > 1 ? "s" : ""}).</>
                  : <>Mode: no value repeats, so there is no mode.</>,
                <>Q1 = {fmt(q.q1, d)}, Q3 = {fmt(q.q3, d)}, IQR = {fmt(q.iqr, d)}; Range = {fmt(s[n - 1], d)} − {fmt(s[0], d)} = {fmt(s[n - 1] - s[0], d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

export function MeasuresOfDispersion() {
  return (
    <DataToolShell
      title="Your data"
      inputLabel="Paste your data"
      sample={SAMPLE}
      result={(values, d) => {
        const s = sortAsc(values);
        const n = values.length;
        const q = quartiles(values);
        const vS = variance(values, true);
        const vP = variance(values, false);
        const sdS = sd(values, true);
        const sdP = sd(values, false);
        const cv = coefficientOfVariation(values, true);
        const mad = meanAbsoluteDeviation(values);
        return (
          <Card title="Measures of dispersion">
            <StatGrid
              rows={[
                { label: "Range", value: fmt(s[n - 1] - s[0], d) },
                { label: "Interquartile range (IQR)", value: fmt(q.iqr, d) },
                { label: "Sample variance (s²)", value: fmt(vS, d), note: "÷ (n − 1)" },
                { label: "Population variance (σ²)", value: fmt(vP, d), note: "÷ n" },
                { label: "Sample SD (s)", value: fmt(sdS, d) },
                { label: "Population SD (σ)", value: fmt(sdP, d) },
                { label: "Coefficient of variation", value: `${fmt(cv, d)}%` },
                { label: "Mean absolute deviation", value: fmt(mad, d) },
              ]}
            />
            <Steps
              title="Step-by-step working"
              items={[
                <>Range = max − min = {fmt(s[n - 1], d)} − {fmt(s[0], d)} = {fmt(s[n - 1] - s[0], d)}.</>,
                <>IQR = Q3 − Q1 = {fmt(q.q3, d)} − {fmt(q.q1, d)} = {fmt(q.iqr, d)}.</>,
                <>Sample variance s² = Σ(x − x̄)² / (n − 1) = {fmt(vS, d)}; population variance σ² = Σ(x − μ)² / n = {fmt(vP, d)}.</>,
                <>Standard deviation is the square root of variance: s = {fmt(sdS, d)}, σ = {fmt(sdP, d)}.</>,
                <>CV = (s / x̄) × 100 = {fmt(cv, d)}% — use it to compare spread between data sets with different means.</>,
                <>Mean absolute deviation = average |x − x̄| = {fmt(mad, d)}.</>,
              ]}
            />
          </Card>
        );
      }}
    />
  );
}

const GROUP_SAMPLE = `A, 12
A, 15
A, 18
A, 21
B, 20
B, 24
B, 28
B, 31
C, 30
C, 35
C, 40`;

export function StatisticsCalculator() {
  const [text, setText] = useState("");
  const [decimals, setDecimals] = useState(2);
  const groups = useMemo(() => {
    const map = new Map<string, number[]>();
    const bad: string[] = [];
    for (const line of text.split(/\n/)) {
      const t = line.trim();
      if (!t) continue;
      const parts = t.split(/[,;\t]/).map((p) => p.trim()).filter(Boolean);
      if (parts.length < 2) {
        bad.push(t);
        continue;
      }
      const v = Number(parts[parts.length - 1]);
      if (!Number.isFinite(v)) {
        bad.push(t);
        continue;
      }
      const g = parts.slice(0, -1).join(" ");
      const arr = map.get(g) ?? [];
      arr.push(v);
      map.set(g, arr);
    }
    return { groups: [...map.entries()], bad };
  }, [text]);
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data — one group and one value per line">
        <p className="mb-3 text-sm leading-relaxed text-slate-400">
          Paste rows as <span className="font-mono text-slate-200">Group, value</span> — for example{" "}
          <span className="font-mono text-slate-200">Class A, 12</span>. Each group gets its own count, mean and
          standard deviation.
        </p>
        <NumberDataInput
          label="Grouped data"
          value={text}
          onChange={setText}
          sample={GROUP_SAMPLE}
          rows={8}
          placeholder={"Class A, 12\nClass A, 15\nClass B, 20"}
        />
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
        {groups.bad.length ? (
          <p className="mt-3 text-sm text-amber-300">
            {groups.bad.length} line{groups.bad.length === 1 ? "" : "s"} skipped (need “Group, value”):{" "}
            {groups.bad.slice(0, 3).join(" | ")}
          </p>
        ) : null}
      </Card>
      {groups.groups.length > 0 ? (
        <Card title="Statistics by group">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Group</th>
                  <th className="py-2 pr-3">n</th>
                  <th className="py-2 pr-3">Mean</th>
                  <th className="py-2 pr-3">Median</th>
                  <th className="py-2 pr-3">SD (sample)</th>
                  <th className="py-2">Min – Max</th>
                </tr>
              </thead>
              <tbody>
                {groups.groups.map(([g, vals]) => {
                  const s = sortAsc(vals);
                  return (
                    <tr key={g} className="border-b border-white/5 text-slate-300">
                      <td className="py-2.5 pr-3 font-semibold text-slate-100">{g}</td>
                      <td className="py-2.5 pr-3">{vals.length}</td>
                      <td className="py-2.5 pr-3">{fmt(mean(vals), decimals)}</td>
                      <td className="py-2.5 pr-3">{fmt(median(vals), decimals)}</td>
                      <td className="py-2.5 pr-3">{fmt(sd(vals, true), decimals)}</td>
                      <td className="py-2.5">
                        {fmt(s[0], decimals)} – {fmt(s[s.length - 1], decimals)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Steps
            title="How each group was worked out"
            items={groups.groups.map(([g, vals]) => (
              <>
                {g}: n = {vals.length}, mean = Σx / n = {fmtFull(sum(vals))} / {vals.length} ={" "}
                {fmt(mean(vals), decimals)}; sample SD = {fmt(sd(vals, true), decimals)} (÷ n − 1).
              </>
            ))}
          />
        </Card>
      ) : null}
    </div>
  );
}
