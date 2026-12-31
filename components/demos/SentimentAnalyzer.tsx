"use client";

import { useMemo, useState } from "react";

const POSITIVE_WORDS: string[] = [
  "great", "love", "amazing", "excellent", "happy", "fantastic", "wonderful",
  "best", "awesome", "brilliant", "perfect", "outstanding", "superb",
  "delightful", "pleased", "thrilled", "incredible", "beautiful", "nice",
  "good", "positive", "win", "success", "recommend", "enjoy", "excited",
  "glad", "lucky", "proud", "satisfied", "smooth", "fast", "helpful",
  "kind", "smart", "easy", "clean", "fresh", "bright", "strong",
];

const NEGATIVE_WORDS: string[] = [
  "terrible", "hate", "awful", "horrible", "worst", "bad", "poor",
  "disappointing", "sad", "angry", "frustrating", "broken", "slow", "ugly",
  "stupid", "dumb", "useless", "waste", "fail", "failed", "failure",
  "boring", "annoying", "disgusting", "painful", "problem", "issue", "bug",
  "crash", "error", "wrong", "late", "expensive", "cheap", "rude", "weak",
  "dirty", "dark", "cold", "fear", "worry",
];

const SAMPLES: { label: string; text: string }[] = [
  {
    label: "Positive sample",
    text: "I absolutely love this product! The setup was smooth and fast, the support team was kind and helpful, and the results are simply amazing. Highly recommend to anyone looking for an excellent experience.",
  },
  {
    label: "Negative sample",
    text: "This was a terrible experience. The app kept crashing, the interface is slow and broken, and the error messages were frustrating. A complete waste of money and a painful problem to deal with.",
  },
  {
    label: "Mixed sample",
    text: "The design looks beautiful and the onboarding was easy, which I loved. But the sync feature is slow and buggy, and customer support was rude when I reported the issue. Great potential, disappointing execution.",
  },
];

type Token = { text: string; polarity: 0 | 1 | -1 };

type Verdict = "Positive" | "Negative" | "Neutral";

function tokenize(text: string): Token[] {
  const words = text.match(/[a-zA-Z]+/g) ?? [];
  return words.map((w) => {
    const lower = w.toLowerCase();
    if (POSITIVE_WORDS.includes(lower)) return { text: w, polarity: 1 as const };
    if (NEGATIVE_WORDS.includes(lower)) return { text: w, polarity: -1 as const };
    return { text: w, polarity: 0 as const };
  });
}

export default function SentimentAnalyzer() {
  const [input, setInput] = useState<string>("");
  const [analyzed, setAnalyzed] = useState<string>("");

  const tokens = useMemo<Token[]>(() => tokenize(analyzed), [analyzed]);

  const result = useMemo(() => {
    const pos = tokens.filter((t) => t.polarity === 1).length;
    const neg = tokens.filter((t) => t.polarity === -1).length;
    const score = (pos - neg) / Math.max(1, pos + neg);
    const label: Verdict = score > 0.15 ? "Positive" : score < -0.15 ? "Negative" : "Neutral";
    const confidence = Math.min(100, Math.round(Math.abs(score) * 100));
    return { pos, neg, score, label, confidence };
  }, [tokens]);

  const labelColor =
    result.label === "Positive"
      ? "text-emerald-400"
      : result.label === "Negative"
        ? "text-rose-400"
        : "text-slate-400";

  const barGradient =
    result.label === "Positive"
      ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
      : result.label === "Negative"
        ? "bg-gradient-to-r from-rose-500 to-orange-400"
        : "bg-gradient-to-r from-slate-500 to-slate-400";

  const hasAnalysis = analyzed.trim().length > 0;

  return (
    <>
      <label htmlFor="sentiment-input" className="mb-2 block text-sm font-semibold text-white">
        Text to analyze
      </label>
      <textarea
        id="sentiment-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type something to analyze..."
        rows={5}
        className="w-full resize-y rounded-2xl border border-slate-800 bg-ink p-4 text-slate-300 placeholder:text-slate-600 focus:border-accent focus:outline-none"
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setAnalyzed(input)}
          disabled={input.trim().length === 0}
          className="rounded-xl bg-accent px-6 py-2.5 font-semibold text-ink transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Analyze
        </button>
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setInput(s.text);
              setAnalyzed(s.text);
            }}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-accent hover:text-accent"
          >
            {s.label}
          </button>
        ))}
      </div>

      {hasAnalysis && (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-ink p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">Verdict</p>
                <p className={`mt-1 text-3xl font-bold ${labelColor}`}>{result.label}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-slate-400">Confidence</p>
                <p className="mt-1 text-3xl font-bold text-white">{result.confidence}%</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="relative h-3 overflow-hidden rounded-full bg-slate-800">
                <div className="absolute inset-y-0 left-1/2 w-px bg-slate-600" aria-hidden="true" />
                <div
                  className={`absolute inset-y-0 h-full rounded-full transition-all duration-700 ${barGradient}`}
                  style={
                    result.score >= 0
                      ? { left: "50%", width: `${result.score * 50}%` }
                      : { right: "50%", width: `${Math.abs(result.score) * 50}%` }
                  }
                />
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>-1 Negative</span>
                <span>0 Neutral</span>
                <span>+1 Positive</span>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-400">
              {result.pos} positive word{result.pos === 1 ? "" : "s"}, {result.neg} negative word
              {result.neg === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-ink p-5">
            <p className="mb-3 text-xs uppercase tracking-widest text-slate-400">
              Word-level highlights
            </p>
            <p className="leading-loose text-slate-300">
              {tokens.map((t, i) => (
                <span key={i}>
                  <span
                    className={
                      t.polarity === 1
                        ? "rounded bg-emerald-500/20 px-1 text-emerald-300"
                        : t.polarity === -1
                          ? "rounded bg-rose-500/20 px-1 text-rose-300"
                          : ""
                    }
                  >
                    {t.text}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
