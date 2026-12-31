/**
 * Shery ResearchHub AI — methods & statistics library (Phase 3).
 * Pure functions, no network. Every number here is computed from inputs
 * the student provides — nothing is invented. Formulas are standard and
 * shown with the result so a supervisor can check them.
 */

/* ---------------- Sample size (Cochran) ---------------- */

export function cochranSampleSize(opts: {
  confidence: 95 | 99;
  marginPercent: number;
  population?: number | null;
  proportion?: number;
}): { n0Exact: number; n0: number; n: number; z: number; formula: string } {
  const z = opts.confidence === 99 ? 2.58 : 1.96;
  const p = opts.proportion ?? 0.5;
  const e = opts.marginPercent / 100;
  const n0Exact = (z * z * p * (1 - p)) / (e * e);
  const n0 = Math.ceil(n0Exact);
  const n = opts.population && opts.population > 0
    ? Math.ceil(n0Exact / (1 + (n0Exact - 1) / opts.population))
    : n0;
  return {
    n0Exact,
    n0,
    n,
    z,
    formula: `n₀ = Z²·p·(1−p) / e² = ${z}² × ${p} × ${1 - p} / ${e}² = ${n0Exact.toFixed(1)}${
      opts.population ? `, then n = n₀ / (1 + (n₀−1)/N) for N = ${opts.population.toLocaleString()}` : ""
    }`,
  };
}

/* ---------------- Test chooser (variable types → suitable tests) ---------------- */

export type VarKind = "numeric" | "categorical" | "ordinal";
export type AnalysisGoal = "compare-groups" | "relationship" | "association";

export function suggestTests(args: {
  goal: AnalysisGoal;
  iv: VarKind;
  dv: VarKind;
  groups?: number;
}): { test: string; note: string }[] {
  const { goal, iv, dv } = args;
  const groups = args.groups ?? 2;
  if (goal === "compare-groups" || (goal === "relationship" && iv === "categorical")) {
    if (dv === "numeric") {
      return groups > 2
        ? [
            { test: "One-way ANOVA", note: "Compares means across 3+ groups. Check normality and equal variances first." },
            { test: "Kruskal–Wallis test", note: "Use this instead if the data are not normally distributed or are ordinal." },
          ]
        : [
            { test: "Independent-samples t-test", note: "Compares the means of 2 groups. Check normality first." },
            { test: "Mann–Whitney U test", note: "Use this instead if the data are not normally distributed or are ordinal." },
          ];
    }
    return [{ test: "Chi-square test of independence", note: "Tests whether two categorical variables are associated. Needs expected counts of 5+ in most cells." }];
  }
  if (goal === "relationship") {
    if (iv === "numeric" && dv === "numeric") {
      return [
        { test: "Pearson correlation (r)", note: "Measures the linear relationship between two numeric variables. It does not prove causation." },
        { test: "Spearman rank correlation", note: "Use this instead if the data are ordinal or not normally distributed." },
      ];
    }
    return [{ test: "Simple linear regression", note: "Predicts a numeric outcome from a numeric predictor. Check linearity and residuals." }];
  }
  // association: both categorical
  return [{ test: "Chi-square test of independence", note: "Tests whether two categorical variables are associated. Needs expected counts of 5+ in most cells." }];
}

/* ---------------- Research-question quality checks (rule-based) ---------------- */

const QUESTION_POP_WORDS = [
  "student", "teacher", "patient", "child", "adolescent", "adult", "women", "men",
  "nurse", "doctor", "parent", "learner", "employee", "farmer", "user", "participant",
];

export function checkQuestion(q: string): { label: string; pass: boolean; hint: string }[] {
  const text = q.trim();
  const words = text.split(/\s+/).filter(Boolean);
  const lower = text.toLowerCase();
  const questionMarks = (text.match(/\?/g) ?? []).length;
  const startsWith = /^(what|how|why|which|to what extent|in what ways)\b/.test(lower);
  const measurable = /\b(effect|relationship|difference|predict|improve|reduce|increase|decrease|factors|influence|experience|perception|attitude|outcome|performance)\b/.test(lower);
  return [
    {
      label: "Starts with What, How or Why",
      pass: startsWith,
      hint: startsWith ? "Good — this asks an open question." : "Start with What, How or Why. Yes/no questions (Do/Is/Can) are usually too narrow for research.",
    },
    {
      label: "Names who is being studied",
      pass: QUESTION_POP_WORDS.some((w) => lower.includes(w)),
      hint: "Name the group (students, teachers, patients…) so the question has a clear population.",
    },
    {
      label: "Specific and measurable",
      pass: measurable,
      hint: "Include what you will measure or compare — an effect, a relationship, a difference, a factor.",
    },
    {
      label: "One question, not several",
      pass: questionMarks === 1,
      hint: "One question mark only. Two questions in one sentence should be split into two research questions.",
    },
    {
      label: "Reasonable length (8–40 words)",
      pass: words.length >= 8 && words.length <= 40,
      hint: `This question has ${words.length} words. Under 8 is usually too vague; over 40 is usually two questions joined together.`,
    },
  ];
}

/* ---------------- CSV parsing & descriptive statistics ---------------- */

export type ParsedCsv = {
  headers: string[];
  rows: Record<string, string>[];
  warnings: string[];
};

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

export function parseCsv(text: string): ParsedCsv {
  const warnings: string[] = [];
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { headers: [], rows: [], warnings: ["The file needs a header row and at least one data row."] };
  }
  const headers = splitCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    if (cells.length < headers.length) warnings.push(`Row ${i + 1} has fewer cells than the header — missing cells were left blank.`);
    const row: Record<string, string> = {};
    headers.forEach((h, j) => { row[h] = cells[j] ?? ""; });
    rows.push(row);
  }
  if (rows.length > 5000) warnings.push("Only the first 5,000 rows were analysed — the file is very large.");
  return { headers, rows: rows.slice(0, 5000), warnings: [...new Set(warnings)] };
}

export function isNumericColumn(rows: Record<string, string>[], header: string): boolean {
  const values = rows.map((r) => r[header]).filter((v) => v !== "" && v !== undefined);
  if (values.length === 0) return false;
  const numeric = values.filter((v) => !Number.isNaN(Number(v)));
  return numeric.length / values.length >= 0.8;
}

function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * p;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

export type NumericSummary = {
  column: string; count: number; missing: number;
  mean: number; median: number; min: number; max: number; range: number;
  sd: number; variance: number; q1: number; q3: number;
};

export function numericSummary(column: string, values: number[]): NumericSummary {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const variance = n > 1 ? sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0;
  return {
    column,
    count: n,
    missing: 0,
    mean,
    median: quantile(sorted, 0.5),
    min: sorted[0],
    max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0],
    sd: Math.sqrt(variance),
    variance,
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
  };
}

export function frequencyTable(values: string[], top = 10): { value: string; count: number; percent: number }[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    const key = v === "" ? "(blank)" : v;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = values.length;
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count, percent: total ? (count / total) * 100 : 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, top);
}

export function pearson(xs: number[], ys: number[]): { r: number; n: number } | { error: string } {
  const pairs = xs.map((x, i) => [x, ys[i]] as const).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  const n = pairs.length;
  if (n < 3) return { error: "Pearson needs at least 3 complete pairs of numbers." };
  const mx = pairs.reduce((a, [x]) => a + x, 0) / n;
  const my = pairs.reduce((a, [, y]) => a + y, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of pairs) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  if (sxx === 0 || syy === 0) return { error: "One column does not vary, so a correlation cannot be computed." };
  return { r: sxy / Math.sqrt(sxx * syy), n };
}

export function groupMeans(rows: Record<string, string>[], catCol: string, numCol: string): { group: string; count: number; mean: number }[] {
  const groups = new Map<string, number[]>();
  for (const r of rows) {
    const g = r[catCol] === "" ? "(blank)" : r[catCol];
    const v = Number(r[numCol]);
    if (!Number.isFinite(v)) continue;
    const list = groups.get(g) ?? [];
    list.push(v);
    groups.set(g, list);
  }
  return [...groups.entries()]
    .map(([group, vals]) => ({ group, count: vals.length, mean: vals.reduce((a, b) => a + b, 0) / vals.length }))
    .sort((a, b) => b.count - a.count);
}

/** Small labelled sample (20 fictional students) so visitors can try the
 * analysis without a file. Clearly labelled SAMPLE — never real data. */
export const SAMPLE_CSV = [
  "student_id,gender,study_hours_per_week,attendance_percent,final_marks",
  "1,female,12,92,78",
  "2,male,6,75,54",
  "3,female,15,96,88",
  "4,male,4,68,41",
  "5,female,10,88,72",
  "6,male,9,81,65",
  "7,female,14,94,85",
  "8,male,7,77,58",
  "9,female,11,90,76",
  "10,male,5,70,47",
  "11,female,13,93,82",
  "12,male,8,84,63",
  "13,female,16,97,90",
  "14,male,3,62,38",
  "15,female,10,89,74",
  "16,male,9,83,66",
  "17,female,12,91,79",
  "18,male,6,73,52",
  "19,female,15,95,87",
  "20,male,8,80,61",
].join("\n");
