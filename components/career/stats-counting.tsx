"use client";

import { useMemo, useState } from "react";
import { Card, Field, PrivacyNote, inputCls } from "./ui";
import { CopyResults, DecimalsControl, NumberDataInput, StatGrid, Steps } from "./stats-shared";
import {
  bayes,
  combinations,
  factorial,
  fmt,
  fmtFull,
  gcd,
  oddsToProb,
  parseNumbers,
  percentileRank,
  percentileValue,
  permutations,
  probConditional,
  probIntersectionIndependent,
  probToOddsDecimal,
  probToOddsPair,
  probUnion,
  sortAsc,
} from "@/lib/stats-basics";

const SAMPLE = "12, 15, 18, 21, 22, 24, 24, 27, 29, 31, 33, 35, 38, 42, 45, 48, 52, 55, 61, 68";

function NumField({
  label,
  value,
  onChange,
  min,
  max,
  step = "any",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: string;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        className={inputCls}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Percentile() {
  const [text, setText] = useState("");
  const [decimals, setDecimals] = useState(2);
  const [p, setP] = useState("75");
  const [x, setX] = useState("30");
  const { values } = useMemo(() => parseNumbers(text), [text]);
  const pNum = Number(p);
  const xNum = Number(x);
  const val = values.length && pNum >= 0 && pNum <= 100 ? percentileValue(values, pNum) : NaN;
  const rank = values.length && Number.isFinite(xNum) ? percentileRank(values, xNum) : NaN;
  const below = values.filter((v) => v < xNum).length;
  const equal = values.filter((v) => v === xNum).length;
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Your data">
        <NumberDataInput label="Paste your data" value={text} onChange={setText} sample={SAMPLE} />
        <div className="mt-3">
          <DecimalsControl decimals={decimals} onChange={setDecimals} />
        </div>
      </Card>
      {values.length > 0 ? (
        <>
          <Card title="Value at a percentile">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumField label="Percentile p (0–100)" value={p} onChange={setP} min={0} max={100} />
              <div className="flex items-end">
                <p className="text-sm text-slate-300">
                  The {pNum}th percentile is{" "}
                  <strong className="font-display text-lg text-white">{fmt(val, decimals)}</strong>
                </p>
              </div>
            </div>
            <Steps
              title="Step-by-step working"
              items={[
                <>Sorted data: {sortAsc(values).join(", ")}.</>,
                <>A percentile is found by linear interpolation (the same method as Excel&apos;s PERCENTILE.INC): position = (n − 1) × p/100 = ({values.length} − 1) × {fmtFull(pNum / 100)} = {fmtFull((values.length - 1) * (pNum / 100))}.</>,
                <>Interpolating between the values at that position gives {fmt(val, decimals)} — about {pNum}% of the data lies at or below it.</>,
              ]}
            />
          </Card>
          <Card title="Percentile rank of a value" action={<CopyResults text={`The ${pNum}th percentile is ${fmt(val, decimals)}.\n${fmt(xNum, decimals)} is at the ${fmt(rank, decimals)}th percentile.`} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumField label="Value x" value={x} onChange={setX} />
              <div className="flex items-end">
                <p className="text-sm text-slate-300">
                  <strong className="font-display text-lg text-white">{fmt(xNum, decimals)}</strong> is at the{" "}
                  <strong className="font-display text-lg text-white">{fmt(rank, decimals)}th percentile</strong>
                </p>
              </div>
            </div>
            <Steps
              title="Step-by-step working"
              items={[
                <>Values below {fmt(xNum, decimals)}: {below}; values equal to it: {equal}; total n = {values.length}.</>,
                <>Percentile rank = (below + 0.5 × equal) / n × 100 = ({below} + 0.5 × {equal}) / {values.length} × 100 = {fmt(rank, decimals)}%.</>,
                <>So about {fmt(rank, decimals)}% of the data is at or below {fmt(xNum, decimals)}.</>,
              ]}
            />
          </Card>
        </>
      ) : null}
    </div>
  );
}

export function Probability() {
  const [pA, setPA] = useState("0.4");
  const [pB, setPB] = useState("0.3");
  const [pBoth, setPBoth] = useState("0.12");
  const [pBgivenA, setPBgivenA] = useState("0.3");
  const a = Number(pA);
  const b = Number(pB);
  const both = Number(pBoth);
  const bgA = Number(pBgivenA);
  const union = probUnion(a, b, both);
  const inter = probIntersectionIndependent(a, b);
  const cond = probConditional(both, b);
  const bayesRes = bayes(bgA, a, b);
  const valid = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1;
  const allValid = [a, b, both, bgA].every(valid);
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Probabilities — enter values between 0 and 1">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumField label="P(A)" value={pA} onChange={setPA} min={0} max={1} step="0.01" />
          <NumField label="P(B)" value={pB} onChange={setPB} min={0} max={1} step="0.01" />
          <NumField label="P(A ∩ B) — both happen" value={pBoth} onChange={setPBoth} min={0} max={1} step="0.01" />
          <NumField label="P(B | A) — for Bayes' theorem" value={pBgivenA} onChange={setPBgivenA} min={0} max={1} step="0.01" />
        </div>
        {!allValid ? (
          <p className="mt-3 text-sm text-amber-300">All probabilities must be between 0 and 1.</p>
        ) : null}
      </Card>
      {allValid ? (
        <Card title="Results">
          <StatGrid
            rows={[
              { label: "P(A ∪ B) — A or B", value: fmt(union, 4), note: "P(A) + P(B) − P(A ∩ B)" },
              { label: "P(A ∩ B) if independent", value: fmt(inter, 4), note: "P(A) × P(B)" },
              { label: "P(A | B) — A given B", value: fmt(cond, 4), note: "P(A ∩ B) / P(B)" },
              { label: "P(not A)", value: fmt(1 - a, 4), note: "1 − P(A)" },
              { label: "P(not B)", value: fmt(1 - b, 4), note: "1 − P(B)" },
              { label: "Bayes: P(A | B) from P(B | A)", value: fmt(bayesRes, 4), note: "P(B|A)·P(A) / P(B)" },
            ]}
          />
          <Steps
            title="Step-by-step working"
            items={[
              <>Union: P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = {a} + {b} − {both} = {fmt(union, 4)}.</>,
              <>If A and B are independent, P(A ∩ B) = P(A) × P(B) = {a} × {b} = {fmt(inter, 4)}. (Your entered P(A ∩ B) is {both} — if it differs, the events are not independent.)</>,
              <>Conditional: P(A | B) = P(A ∩ B) / P(B) = {both} / {b} = {fmt(cond, 4)}.</>,
              <>Bayes&apos; theorem: P(A | B) = P(B | A) × P(A) / P(B) = {bgA} × {a} / {b} = {fmt(bayesRes, 4)}.</>,
              <>Complements: P(not A) = 1 − {a} = {fmt(1 - a, 4)}; P(not B) = 1 − {b} = {fmt(1 - b, 4)}.</>,
            ]}
          />
        </Card>
      ) : null}
    </div>
  );
}

function countingSteps(n: number, r: number, rep: boolean, kind: "C" | "P"): string[] {
  if (kind === "C") {
    if (rep) {
      return [
        `With repetition, choose r from n types: C(n + r − 1, r) = C(${n} + ${r} − 1, ${r}) = C(${n + r - 1}, ${r}).`,
        `C(${n + r - 1}, ${r}) = ${n + r - 1}! / (${r}! × ${n - 1}!) = ${fmtFull(combinations(n, r, true))}.`,
      ];
    }
    const top = Array.from({ length: Math.min(r, 5) }, (_, i) => n - i).join(" × ");
    return [
      `Without repetition: C(n, r) = n! / (r! × (n − r)!) = ${n}! / (${r}! × ${n - r}!).`,
      r <= 5
        ? `Cancelling: (${top}) / ${r}! = ${fmtFull(combinations(n, r))}.`
        : `Evaluating the cancelled product gives ${fmtFull(combinations(n, r))}.`,
    ];
  }
  if (rep) {
    return [
      `With repetition, order matters: P = n^r = ${n}^${r} = ${fmtFull(permutations(n, r, true))}.`,
    ];
  }
  const top = Array.from({ length: Math.min(r, 5) }, (_, i) => n - i).join(" × ");
  return [
    `Without repetition: P(n, r) = n! / (n − r)! = ${n}! / ${n - r}!.`,
    r <= 5
      ? `Cancelling: ${top} = ${fmtFull(permutations(n, r))}.`
      : `Evaluating the product gives ${fmtFull(permutations(n, r))}.`,
  ];
}

export function Combinations() {
  const [n, setN] = useState("10");
  const [r, setR] = useState("3");
  const [rep, setRep] = useState(false);
  const nN = Number(n);
  const rN = Number(r);
  const ok = Number.isInteger(nN) && Number.isInteger(rN) && nN >= 0 && rN >= 0 && nN <= 1000;
  const value = ok ? combinations(nN, rN, rep) : NaN;
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Choose r from n — order does not matter">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumField label="n — total items" value={n} onChange={setN} min={0} step="1" />
          <NumField label="r — items chosen" value={r} onChange={setR} min={0} step="1" />
          <label className="flex items-end gap-2 pb-2 text-sm text-slate-300">
            <input type="checkbox" checked={rep} onChange={(e) => setRep(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
            With repetition
          </label>
        </div>
        {!ok ? (
          <p className="mt-3 text-sm text-amber-300">Enter whole numbers for n and r (n up to 1000).</p>
        ) : null}
      </Card>
      {ok ? (
        <Card title="Result" action={<CopyResults text={`C(${nN}, ${rN})${rep ? " with repetition" : ""} = ${fmtFull(value)}`} />}>
          <p className="font-display text-2xl font-bold text-white">
            C({nN}, {rN}){rep ? " with repetition" : ""} = {fmtFull(value)}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {rep
              ? "Repetition allowed: the same item can be picked more than once, and order still does not matter."
              : "Each item can be picked at most once, and the order of picking does not matter."}
          </p>
          <Steps title="Step-by-step working" items={countingSteps(nN, rN, rep, "C")} />
        </Card>
      ) : null}
    </div>
  );
}

export function Permutations() {
  const [n, setN] = useState("10");
  const [r, setR] = useState("3");
  const [rep, setRep] = useState(false);
  const nN = Number(n);
  const rN = Number(r);
  const ok = Number.isInteger(nN) && Number.isInteger(rN) && nN >= 0 && rN >= 0 && nN <= 1000;
  const value = ok ? permutations(nN, rN, rep) : NaN;
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Arrange r from n — order matters">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumField label="n — total items" value={n} onChange={setN} min={0} step="1" />
          <NumField label="r — items arranged" value={r} onChange={setR} min={0} step="1" />
          <label className="flex items-end gap-2 pb-2 text-sm text-slate-300">
            <input type="checkbox" checked={rep} onChange={(e) => setRep(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
            With repetition
          </label>
        </div>
        {!ok ? (
          <p className="mt-3 text-sm text-amber-300">Enter whole numbers for n and r (n up to 1000).</p>
        ) : null}
      </Card>
      {ok ? (
        <Card title="Result" action={<CopyResults text={`P(${nN}, ${rN})${rep ? " with repetition" : ""} = ${fmtFull(value)}`} />}>
          <p className="font-display text-2xl font-bold text-white">
            P({nN}, {rN}){rep ? " with repetition" : ""} = {fmtFull(value)}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {rep
              ? "Repetition allowed: each of the r positions can be any of the n items."
              : "Each item can be used at most once, and different orders count as different arrangements."}
          </p>
          <Steps title="Step-by-step working" items={countingSteps(nN, rN, rep, "P")} />
          <p className="mt-3 text-xs text-slate-500">
            For reference: {nN}! = {fmtFull(factorial(nN))}; {rN}! = {fmtFull(factorial(rN))}.
          </p>
        </Card>
      ) : null}
    </div>
  );
}

export function Odds() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("2");
  const [p, setP] = useState("0.6");
  const aN = Number(a);
  const bN = Number(b);
  const pN = Number(p);
  const prob = aN >= 0 && bN >= 0 && aN + bN > 0 ? oddsToProb(aN, bN) : NaN;
  const pair = pN > 0 && pN < 1 ? probToOddsPair(pN) : null;
  const dec = pN > 0 && pN < 1 ? probToOddsDecimal(pN) : NaN;
  const g = gcd(aN, bN);
  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Odds to probability">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumField label="Odds for (a)" value={a} onChange={setA} min={0} step="1" />
          <NumField label="Odds against (b)" value={b} onChange={setB} min={0} step="1" />
          <div className="flex items-end">
            <p className="text-sm text-slate-300">
              Odds {aN}:{bN} (simplified {aN / g}:{bN / g}) mean a probability of{" "}
              <strong className="font-display text-lg text-white">{fmt(prob, 4)}</strong> ({fmt(prob * 100, 2)}
              %).
            </p>
          </div>
        </div>
        <Steps
          title="Step-by-step working"
          items={[
            <>Probability = a / (a + b) = {aN} / ({aN} + {bN}) = {aN} / {aN + bN} = {fmt(prob, 4)}.</>,
            <>As a percentage: {fmt(prob, 4)} × 100 = {fmt(prob * 100, 2)}%.</>,
          ]}
        />
      </Card>
      <Card title="Probability to odds">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumField label="Probability p (0–1)" value={p} onChange={setP} min={0} max={1} step="0.01" />
          <div className="flex items-end">
            <p className="text-sm text-slate-300">
              {pair ? (
                <>
                  A probability of <strong className="text-white">{pN}</strong> is odds of{" "}
                  <strong className="font-display text-lg text-white">
                    {pair.a} to {pair.b}
                  </strong>{" "}
                  (decimal odds {fmt(dec, 4)}).
                </>
              ) : (
                "Enter a probability strictly between 0 and 1."
              )}
            </p>
          </div>
        </div>
        <Steps
          title="Step-by-step working"
          items={[
            <>Decimal odds = p / (1 − p) = {pN} / {fmt(1 - pN, 4)} = {fmt(dec, 4)}.</>,
            pair ? (
              <>As a ratio, {fmt(dec, 4)} to 1 simplifies to {pair.a} to {pair.b}.</>
            ) : (
              <>Odds are only defined for probabilities strictly between 0 and 1.</>
            ),
          ]}
        />
      </Card>
    </div>
  );
}
