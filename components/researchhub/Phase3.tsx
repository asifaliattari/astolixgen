"use client";

import { useMemo, useState } from "react";
import { Card, btnPrimary, btnGhost, inputCls, labelCls, downloadFile } from "@/components/career/ui";
import { updateProject } from "@/lib/researchhub/store";
import { uid } from "@/lib/researchhub/types";
import type { HubProject, HubDataset, HubMethodology } from "@/lib/researchhub/types";
import { checkQuestion, cochranSampleSize, suggestTests, parseCsv, isNumericColumn, numericSummary, frequencyTable, pearson, groupMeans, SAMPLE_CSV, type ParsedCsv, type AnalysisGoal, type VarKind } from "@/lib/researchhub/methods";
import { analyseReferences } from "./Phase2";

/* ---------------- Module 8a: Research Question Builder ---------------- */

const QUESTION_TYPES = [
  { id: "descriptive", label: "Descriptive", example: "What is the level of awareness of cyberbullying among secondary school students in Karachi?" },
  { id: "relationship", label: "Relationship", example: "What is the relationship between study hours and exam marks among undergraduate students in Pakistan?" },
  { id: "comparison", label: "Comparison", example: "How does exam performance differ between groups based on attendance among undergraduate students in Karachi?" },
  { id: "causal", label: "Causal", example: "Does peer tutoring improve mathematics scores among secondary school students in Karachi?" },
  { id: "exploratory", label: "Exploratory", example: "How do first-year university students experience online learning in Pakistan?" },
] as const;

type QuestionType = (typeof QUESTION_TYPES)[number]["id"];

function buildDraft(type: QuestionType, p: { phenomenon: string; population: string; context: string; outcome: string }): string {
  const { phenomenon, population, context, outcome } = p;
  switch (type) {
    case "descriptive": return `What is the level of ${phenomenon} among ${population} in ${context}?`;
    case "relationship": return `What is the relationship between ${phenomenon} and ${outcome} among ${population} in ${context}?`;
    case "comparison": return `How does ${outcome} differ between groups based on ${phenomenon} among ${population} in ${context}?`;
    case "causal": return `Does ${phenomenon} affect ${outcome} among ${population} in ${context}?`;
    case "exploratory": return `How do ${population} experience ${phenomenon} in ${context}?`;
  }
}

export function QuestionBuilder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [qType, setQType] = useState<QuestionType>("relationship");
  const [phenomenon, setPhenomenon] = useState("");
  const [population, setPopulation] = useState("");
  const [context, setContext] = useState("");
  const [outcome, setOutcome] = useState("");
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const checks = draft.trim() ? checkQuestion(draft) : [];
  const example = QUESTION_TYPES.find((t) => t.id === qType)?.example ?? "";

  const build = () => {
    if (!phenomenon.trim() || !population.trim() || !context.trim() || (qType !== "exploratory" && qType !== "descriptive" && !outcome.trim())) {
      setNotice("Fill in the phenomenon, population and context first — and the outcome, for relationship, comparison and causal questions.");
      return;
    }
    setNotice("");
    setDraft(buildDraft(qType, { phenomenon, population, context, outcome }));
  };

  const save = () => {
    const q = draft.trim();
    if (!q) return;
    const list = project.researchQuestions ?? [];
    if (list.includes(q)) { setNotice("That question is already saved."); return; }
    updateProject(project.id, { researchQuestions: [...list, q] });
    onProjectChange();
    setNotice("Research question saved.");
  };

  const remove = (q: string) => {
    updateProject(project.id, { researchQuestions: (project.researchQuestions ?? []).filter((x) => x !== q) });
    onProjectChange();
  };

  return (
    <Card title="Research Question Builder">
      <p className="mb-2 text-sm leading-relaxed text-slate-400">
        Choose a question type, fill the slots, then edit the draft in your own words. The checks below
        are rules, not a judgement — they flag what is usually missing.
      </p>
      {project.topic && <p className="mb-4 text-xs text-slate-500">Your topic: {project.topic}</p>}
      {project.researchGap && <p className="mb-4 text-xs text-slate-500">Your gap: {project.researchGap}</p>}

      <div className="mb-4 flex flex-wrap gap-2">
        {QUESTION_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setQType(t.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${qType === t.id ? "bg-accent text-white" : "border border-white/15 text-slate-300 hover:border-accent/50"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="mb-4 text-xs leading-relaxed text-slate-500">Example (not your question): {example}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelCls}>Phenomenon / topic<input className={inputCls} value={phenomenon} onChange={(e) => setPhenomenon(e.target.value)} placeholder="e.g. study hours" /></label>
        <label className={labelCls}>Population<input className={inputCls} value={population} onChange={(e) => setPopulation(e.target.value)} placeholder="e.g. undergraduate students" /></label>
        <label className={labelCls}>Context / setting<input className={inputCls} value={context} onChange={(e) => setContext(e.target.value)} placeholder="e.g. public universities in Pakistan" /></label>
        <label className={labelCls}>Outcome (if your type needs one)<input className={inputCls} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="e.g. exam marks" /></label>
      </div>

      <div className="mt-4">
        <button type="button" className={btnPrimary} onClick={build}>Build draft question</button>
      </div>

      {draft && (
        <div className="mt-4">
          <label className={labelCls}>Your question — edit it in your own words
            <textarea className={inputCls} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <ul className="mt-3 space-y-2">
            {checks.map((c) => (
              <li key={c.label} className="text-xs leading-relaxed">
                <span className={c.pass ? "text-emerald-300" : "text-amber-300"}>{c.pass ? "✓" : "✗"} {c.label}</span>
                {!c.pass && <span className="block text-slate-400">{c.hint}</span>}
              </li>
            ))}
          </ul>
          <button type="button" className={btnGhost + " mt-3"} onClick={save}>Save this question</button>
        </div>
      )}
      {notice && <p className="mt-4 text-xs text-slate-300">{notice}</p>}

      {(project.researchQuestions ?? []).length > 0 && (
        <div className="mt-5">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Saved research questions</h4>
          <ul className="mt-2 space-y-2">
            {(project.researchQuestions ?? []).map((q) => (
              <li key={q} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
                <span>{q}</span>
                <button type="button" className="shrink-0 text-rose-300 hover:text-rose-200" onClick={() => remove(q)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

/* ---------------- Module 8b: Hypothesis Builder ---------------- */

export function HypothesisBuilder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [iv, setIv] = useState("");
  const [dv, setDv] = useState("");
  const [population, setPopulation] = useState("");
  const [kind, setKind] = useState<"relationship" | "difference">("relationship");
  const [direction, setDirection] = useState<"positive" | "negative" | "unstated">("unstated");
  const [notice, setNotice] = useState("");

  const pop = population.trim() || "the study population";
  const h0 = kind === "relationship"
    ? `There is no significant relationship between ${iv || "[independent variable]"} and ${dv || "[dependent variable]"} among ${pop}.`
    : `There is no significant difference in ${dv || "[dependent variable]"} between groups based on ${iv || "[independent variable]"} among ${pop}.`;
  const dirWord = direction === "unstated" ? "significant" : `significant ${direction}`;
  const h1 = kind === "relationship"
    ? `There is a ${dirWord} relationship between ${iv || "[independent variable]"} and ${dv || "[dependent variable]"} among ${pop}.`
    : `There is a ${dirWord} difference in ${dv || "[dependent variable]"} between groups based on ${iv || "[independent variable]"} among ${pop}.`;

  const save = () => {
    if (!iv.trim() || !dv.trim()) { setNotice("Name the independent variable and the dependent variable first."); return; }
    const list = project.hypotheses ?? [];
    updateProject(project.id, { hypotheses: [...list, { id: uid(), nullHypothesis: h0, alternativeHypothesis: h1 }] });
    onProjectChange();
    setNotice("Hypothesis pair saved.");
  };

  const remove = (id: string) => {
    updateProject(project.id, { hypotheses: (project.hypotheses ?? []).filter((h) => h.id !== id) });
    onProjectChange();
  };

  return (
    <Card title="Hypothesis Builder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Name your two variables and the tool writes the null (H₀) and alternative (H₁) hypotheses in
        standard form. A hypothesis must be testable with your data — discuss it with your supervisor.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelCls}>Independent variable (what you change / group by)<input className={inputCls} value={iv} onChange={(e) => setIv(e.target.value)} placeholder="e.g. study hours" /></label>
        <label className={labelCls}>Dependent variable (what you measure)<input className={inputCls} value={dv} onChange={(e) => setDv(e.target.value)} placeholder="e.g. exam marks" /></label>
        <label className={labelCls}>Population<input className={inputCls} value={population} onChange={(e) => setPopulation(e.target.value)} placeholder="e.g. undergraduate students" /></label>
        <label className={labelCls}>Type
          <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as "relationship" | "difference")}>
            <option value="relationship">Relationship between two variables</option>
            <option value="difference">Difference between groups</option>
          </select>
        </label>
        <label className={labelCls}>Direction
          <select className={inputCls} value={direction} onChange={(e) => setDirection(e.target.value as "positive" | "negative" | "unstated")}>
            <option value="unstated">No direction stated (two-tailed)</option>
            <option value="positive">Positive (higher / more)</option>
            <option value="negative">Negative (lower / less)</option>
          </select>
        </label>
      </div>
      <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm leading-relaxed">
        <p><span className="font-semibold text-white">H₀: </span><span className="text-slate-200">{h0}</span></p>
        <p><span className="font-semibold text-white">H₁: </span><span className="text-slate-200">{h1}</span></p>
      </div>
      <button type="button" className={btnPrimary + " mt-4"} onClick={save}>Save this hypothesis pair</button>
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}
      {(project.hypotheses ?? []).length > 0 && (
        <ul className="mt-5 space-y-2">
          {(project.hypotheses ?? []).map((h) => (
            <li key={h.id} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm leading-relaxed text-slate-200">
              <p><strong>H₀:</strong> {h.nullHypothesis}</p>
              <p className="mt-1"><strong>H₁:</strong> {h.alternativeHypothesis}</p>
              <button type="button" className="mt-2 text-xs text-rose-300 hover:text-rose-200" onClick={() => remove(h.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ---------------- Module 9: Methodology Builder ---------------- */

const DESIGNS = ["Survey", "Experiment", "Case study", "Correlational study", "Action research", "Ethnography", "Systematic review", "Mixed-methods design"];
const SAMPLING = ["Simple random", "Stratified random", "Convenience", "Purposive", "Snowball"];
const INSTRUMENTS = ["Questionnaire", "Interview", "Focus group", "Observation", "Existing records / documents"];
const ETHICS = ["Informed consent from participants", "Anonymity / confidentiality", "Supervisor or ethics-board approval", "Secure storage of data"];

export function MethodologyBuilder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const m = project.methodology;
  const [approach, setApproach] = useState(m?.approach ?? "Quantitative");
  const [design, setDesign] = useState(m?.design ?? "Survey");
  const [population, setPopulation] = useState(m?.population ?? "");
  const [sampling, setSampling] = useState(m?.sampling ?? "Simple random");
  const [confidence, setConfidence] = useState<95 | 99>(95);
  const [margin, setMargin] = useState("5");
  const [popSize, setPopSize] = useState("");
  const [instruments, setInstruments] = useState<string[]>(m?.instruments ?? []);
  const [goal, setGoal] = useState<AnalysisGoal>("compare-groups");
  const [ivKind, setIvKind] = useState<VarKind>("categorical");
  const [dvKind, setDvKind] = useState<VarKind>("numeric");
  const [groups, setGroups] = useState("2");
  const [ethics, setEthics] = useState<string[]>(m?.ethics ?? []);
  const [notice, setNotice] = useState("");
  const [savedMethods, setSavedMethods] = useState<string[] | null>(null);

  const marginNum = Number(margin);
  const popNum = popSize.trim() === "" ? null : Number(popSize);
  const sample = marginNum >= 1 && marginNum <= 20 && (popNum === null || popNum > 0)
    ? cochranSampleSize({ confidence, marginPercent: marginNum, population: popNum })
    : null;
  const tests = suggestTests({ goal, iv: ivKind, dv: dvKind, groups: Number(groups) || 2 });

  const toggle = (list: string[], set: (v: string[]) => void, item: string) =>
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  const checkSavedMethods = async () => {
    if (project.references.length === 0) { setNotice("No saved references to check — save papers from the Discover tab first."); return; }
    setNotice("Reading your saved papers…");
    const analysed = await analyseReferences(project.references);
    const counts = new Map<string, number>();
    for (const p of analysed) for (const meth of p.signals?.methods ?? []) counts.set(meth, (counts.get(meth) ?? 0) + 1);
    setSavedMethods([...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label, n]) => `${label} (${n})`));
    setNotice("");
  };

  const save = () => {
    const record: HubMethodology = {
      approach, design, population, sampling,
      sampleSize: sample?.n,
      instruments, analysisGoal: goal,
      analysisTests: tests.map((t) => t.test),
      ethics, savedAt: new Date().toISOString(),
    };
    updateProject(project.id, { methodology: record });
    onProjectChange();
    setNotice("Methodology saved to this project.");
  };

  const download = () => {
    const lines = [
      `# Methodology — ${project.title}`,
      "",
      "Draft — review with your supervisor before finalising. Built from your own choices in the Methodology Builder.",
      "",
      `**Approach:** ${approach}`,
      `**Design:** ${design}`,
      `**Population:** ${population || "(not stated yet)"}`,
      `**Sampling:** ${sampling}`,
      sample ? `**Sample size:** ${sample.n} respondents (${sample.formula})` : "**Sample size:** not calculated yet",
      `**Instruments:** ${instruments.length ? instruments.join(", ") : "(not chosen yet)"}`,
      "",
      "## Analysis plan",
      ...tests.map((t) => `- **${t.test}** — ${t.note}`),
      "",
      "## Ethics",
      ...(ethics.length ? ethics.map((e) => `- ${e}`) : ["- (no ethics items ticked yet)"]),
      "",
      "## Research questions",
      ...((project.researchQuestions ?? []).map((q) => `- ${q}`)),
      "",
      "## Hypotheses",
      ...((project.hypotheses ?? []).map((h) => `- H₀: ${h.nullHypothesis}\n  - H₁: ${h.alternativeHypothesis}`)),
    ];
    downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-methodology.md`, lines.join("\n"), "text/markdown");
  };

  return (
    <Card title="Methodology Builder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Answer the design questions, calculate your sample size with the real formula, and get a
        methodology outline you can take to your supervisor. Nothing here is submitted for you.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelCls}>Approach
          <select className={inputCls} value={approach} onChange={(e) => setApproach(e.target.value)}>
            <option>Quantitative</option><option>Qualitative</option><option>Mixed methods</option>
          </select>
        </label>
        <label className={labelCls}>Design
          <select className={inputCls} value={design} onChange={(e) => setDesign(e.target.value)}>
            {DESIGNS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label className={labelCls}>Population<input className={inputCls} value={population} onChange={(e) => setPopulation(e.target.value)} placeholder="e.g. undergraduate students at public universities in Karachi" /></label>
        <label className={labelCls}>Sampling method
          <select className={inputCls} value={sampling} onChange={(e) => setSampling(e.target.value)}>
            {SAMPLING.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Sample size calculator (Cochran&apos;s formula)</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className={labelCls}>Confidence
            <select className={inputCls} value={confidence} onChange={(e) => setConfidence(Number(e.target.value) as 95 | 99)}>
              <option value={95}>95%</option><option value={99}>99%</option>
            </select>
          </label>
          <label className={labelCls}>Margin of error (%)<input className={inputCls} type="number" min={1} max={20} value={margin} onChange={(e) => setMargin(e.target.value)} /></label>
          <label className={labelCls}>Population size (optional)<input className={inputCls} type="number" min={0} value={popSize} onChange={(e) => setPopSize(e.target.value)} placeholder="leave blank if unknown" /></label>
        </div>
        {sample ? (
          <p className="mt-3 text-sm leading-relaxed text-slate-200">
            You need <strong className="text-white">{sample.n} respondents</strong> (exact {sample.n0Exact.toFixed(1)}).
            <span className="mt-1 block text-xs text-slate-400">{sample.formula}</span>
          </p>
        ) : (
          <p className="mt-3 text-xs text-amber-300">Enter a margin of error between 1 and 20, and a population size above 0 if you give one.</p>
        )}
      </div>

      <div className="mt-5">
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Instruments</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {INSTRUMENTS.map((item) => (
            <button key={item} type="button" onClick={() => toggle(instruments, setInstruments, item)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${instruments.includes(item) ? "bg-accent text-white" : "border border-white/15 text-slate-300 hover:border-accent/50"}`}>{item}</button>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Which test fits your analysis?</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={labelCls}>Goal
            <select className={inputCls} value={goal} onChange={(e) => setGoal(e.target.value as AnalysisGoal)}>
              <option value="compare-groups">Compare groups</option>
              <option value="relationship">Relationship between variables</option>
              <option value="association">Association between categories</option>
            </select>
          </label>
          <label className={labelCls}>Independent variable type
            <select className={inputCls} value={ivKind} onChange={(e) => setIvKind(e.target.value as VarKind)}>
              <option value="numeric">Numeric (age, marks, hours)</option>
              <option value="categorical">Categorical (gender, group, yes/no)</option>
              <option value="ordinal">Ordinal (low / medium / high)</option>
            </select>
          </label>
          <label className={labelCls}>Dependent variable type
            <select className={inputCls} value={dvKind} onChange={(e) => setDvKind(e.target.value as VarKind)}>
              <option value="numeric">Numeric (age, marks, hours)</option>
              <option value="categorical">Categorical (gender, group, yes/no)</option>
              <option value="ordinal">Ordinal (low / medium / high)</option>
            </select>
          </label>
          <label className={labelCls}>Number of groups (if comparing)<input className={inputCls} type="number" min={2} max={10} value={groups} onChange={(e) => setGroups(e.target.value)} /></label>
        </div>
        <ul className="mt-3 space-y-2">
          {tests.map((t) => (
            <li key={t.test} className="text-sm leading-relaxed text-slate-200">
              <strong className="text-white">{t.test}</strong> — <span className="text-slate-400">{t.note}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-slate-500">A guide, not a decision — confirm the test with your supervisor or statistician before you run it.</p>
      </div>

      <div className="mt-5">
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Ethics</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {ETHICS.map((item) => (
            <button key={item} type="button" onClick={() => toggle(ethics, setEthics, item)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${ethics.includes(item) ? "bg-accent text-white" : "border border-white/15 text-slate-300 hover:border-accent/50"}`}>{item}</button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <button type="button" className={btnGhost} onClick={() => void checkSavedMethods()}>Check methods in my saved papers</button>
        {savedMethods && (
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            {savedMethods.length
              ? `Methods detected in your saved papers: ${savedMethods.join(", ")}.`
              : "No method was detected in your saved papers' abstracts — check the papers themselves."}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={save}>Save methodology</button>
        <button type="button" className={btnGhost} onClick={download}>Download outline (.md)</button>
      </div>
      {m?.savedAt && <p className="mt-2 text-xs text-slate-500">Saved {new Date(m.savedAt).toLocaleString()}.</p>}
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}
    </Card>
  );
}

/* ---------------- Module 10: Dataset Finder ---------------- */

type FoundDataset = {
  id: string;
  name: string;
  url: string;
  source: string;
  description?: string;
  downloads?: number;
};

const STARTER_DATASETS: FoundDataset[] = [
  { id: "kaggle-xapi", name: "xAPI Education Data (480 students)", url: "https://www.kaggle.com/datasets/aljarah/xAPI-Edu-Data", source: "Kaggle", description: "480 students, 16 features — behaviour, attendance and grades. A standard teaching dataset for at-risk student work. Link verified.", downloads: 0 },
  { id: "hf-mstz", name: "Student Performance — mstz/student_performance", url: "https://huggingface.co/datasets/mstz/student_performance", source: "Hugging Face", description: "Student performance records, free to download. Link verified.", downloads: 228 },
  { id: "hf-delmazi", name: "Student Performance — DElmazi/Student_Performance", url: "https://huggingface.co/datasets/DElmazi/Student_Performance", source: "Hugging Face", description: "Student performance records, free to download. Link verified.", downloads: 1038 },
];

export function DatasetFinder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<FoundDataset[] | null>(null);
  const [notice, setNotice] = useState("");

  const search = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setNotice("");
    const settled = await Promise.allSettled([
      fetch(`https://zenodo.org/api/records?q=${encodeURIComponent(q)}&type=dataset&size=8`).then((r) => r.json()),
      fetch(`/api/datasets?q=${encodeURIComponent(q)}`).then((r) => r.json()),
    ]);
    const found: FoundDataset[] = [];
    const [zen, hf] = settled;
    if (zen.status === "fulfilled") {
      const hits = (zen.value as { hits?: { hits?: { id?: unknown; metadata?: { title?: unknown; description?: unknown }; links?: { html?: unknown } }[] } }).hits?.hits ?? [];
      for (const h of hits) {
        const title = typeof h.metadata?.title === "string" ? h.metadata.title : "Untitled dataset";
        const id = String(h.id ?? title);
        found.push({
          id: `zenodo-${id}`, name: title,
          url: typeof h.links?.html === "string" ? h.links.html : `https://zenodo.org/records/${id}`,
          source: "Zenodo",
          description: typeof h.metadata?.description === "string" ? h.metadata.description.replace(/<[^>]+>/g, "").slice(0, 200) : undefined,
        });
      }
    }
    if (hf.status === "fulfilled") {
      const data = hf.value as { datasets?: { id?: unknown; name?: unknown; url?: unknown; downloads?: unknown }[]; error?: string };
      if (data.error) setNotice(data.error);
      for (const d of data.datasets ?? []) {
        if (typeof d.id !== "string") continue;
        found.push({ id: `hf-${d.id}`, name: typeof d.name === "string" ? d.name : d.id, url: typeof d.url === "string" ? d.url : `https://huggingface.co/datasets/${d.id}`, source: "Hugging Face", downloads: typeof d.downloads === "number" ? d.downloads : undefined });
      }
    }
    setResults(found);
    setSearching(false);
    if (found.length === 0) setNotice("No datasets found for that search. Try broader words, for example “student performance” or “education”.");
  };

  const save = (d: FoundDataset) => {
    const list = project.datasets ?? [];
    if (list.some((x) => x.url === d.url)) { setNotice("That dataset is already saved to this project."); return; }
    const record: HubDataset = { id: uid(), name: d.name, url: d.url, source: d.source, description: d.description };
    updateProject(project.id, { datasets: [...list, record] });
    onProjectChange();
    setNotice(`Saved “${d.name}” to this project.`);
  };

  const remove = (id: string) => {
    updateProject(project.id, { datasets: (project.datasets ?? []).filter((d) => d.id !== id) });
    onProjectChange();
  };

  const renderList = (list: FoundDataset[], showSave: boolean) => (
    <ul className="space-y-2">
      {list.map((d) => (
        <li key={d.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <p className="text-sm font-semibold text-white">
            <a className="hover:text-accent hover:underline" href={d.url} target="_blank" rel="noreferrer">{d.name}</a>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {d.source}
            {typeof d.downloads === "number" && d.downloads > 0 ? ` · ${d.downloads.toLocaleString()} downloads` : ""}
            {d.description ? ` — ${d.description}` : ""}
          </p>
          {showSave && <button type="button" className={btnGhost + " mt-3"} onClick={() => save(d)}>Save to project</button>}
        </li>
      ))}
    </ul>
  );

  return (
    <Card title="Dataset Finder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Search real public datasets on Zenodo and Hugging Face. Check a dataset&apos;s licence and quality
        on its own page before you use it — the finder does not judge fitness for your study.
      </p>
      <div className="flex gap-2">
        <input className={inputCls + " flex-1"} value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void search(); }} placeholder="e.g. student performance, air quality, diabetes" />
        <button type="button" className={btnPrimary} disabled={searching || !query.trim()} onClick={() => void search()}>
          {searching ? "Searching…" : "Search"}
        </button>
      </div>
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}
      {results && <div className="mt-4">{renderList(results, true)}</div>}

      <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Starter datasets (links verified)</h4>
      <div className="mt-3">{renderList(STARTER_DATASETS, true)}</div>

      {(project.datasets ?? []).length > 0 && (
        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Saved to this project</h4>
          <ul className="mt-3 space-y-2">
            {(project.datasets ?? []).map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
                <span><a className="text-accent hover:underline" href={d.url} target="_blank" rel="noreferrer">{d.name}</a> <span className="text-slate-500">({d.source})</span></span>
                <button type="button" className="shrink-0 text-rose-300 hover:text-rose-200" onClick={() => remove(d.id)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

/* ---------------- Module 11: Statistical & Data Analysis ---------------- */

export function StatisticsAnalyzer() {
  const [csv, setCsv] = useState<ParsedCsv | null>(null);
  const [fileName, setFileName] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [corrX, setCorrX] = useState("");
  const [corrY, setCorrY] = useState("");
  const [groupCat, setGroupCat] = useState("");
  const [groupNum, setGroupNum] = useState("");

  const numericCols = useMemo(
    () => (csv ? csv.headers.filter((h) => isNumericColumn(csv.rows, h)) : []),
    [csv],
  );
  const categoricalCols = useMemo(
    () => (csv ? csv.headers.filter((h) => !numericCols.includes(h)) : []),
    [csv, numericCols],
  );

  const loadText = (text: string, name: string, sample: boolean) => {
    const parsed = parseCsv(text);
    setCsv(parsed.headers.length ? parsed : null);
    setFileName(name);
    setIsSample(sample);
    const nums = parsed.headers.filter((h) => isNumericColumn(parsed.rows, h));
    setCorrX(nums[0] ?? "");
    setCorrY(nums[1] ?? "");
    const cats = parsed.headers.filter((h) => !nums.includes(h));
    setGroupCat(cats[0] ?? "");
    setGroupNum(nums[0] ?? "");
    if (!parsed.headers.length) setFileName("Could not read that file — it needs a header row and at least one data row.");
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => loadText(String(reader.result ?? ""), file.name, false);
    reader.readAsText(file);
  };

  const summaries = useMemo(() => {
    if (!csv) return [];
    return numericCols.map((col) => {
      const values = csv.rows.map((r) => Number(r[col])).filter((v) => Number.isFinite(v));
      const missing = csv.rows.length - values.length;
      return { ...numericSummary(col, values), missing };
    });
  }, [csv, numericCols]);

  const corr = useMemo(() => {
    if (!csv || !corrX || !corrY || corrX === corrY) return null;
    const xs = csv.rows.map((r) => Number(r[corrX]));
    const ys = csv.rows.map((r) => Number(r[corrY]));
    return pearson(xs, ys);
  }, [csv, corrX, corrY]);

  const corrBand = (r: number) => {
    const a = Math.abs(r);
    if (a >= 0.7) return "strong";
    if (a >= 0.4) return "moderate";
    if (a >= 0.2) return "weak";
    return "very weak";
  };

  const groupData = useMemo(() => {
    if (!csv || !groupCat || !groupNum) return null;
    return groupMeans(csv.rows, groupCat, groupNum);
  }, [csv, groupCat, groupNum]);

  return (
    <Card title="Statistical &amp; Data Analysis">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Upload a CSV and get real descriptive statistics, frequencies, a correlation and group means —
        computed from your file, in your browser. Your file never leaves this device.
      </p>
      <div className="flex flex-wrap gap-2">
        <label className={btnGhost + " cursor-pointer"}>
          Upload a CSV file
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <button type="button" className={btnGhost} onClick={() => loadText(SAMPLE_CSV, "Sample data (20 fictional students)", true)}>
          Load sample data
        </button>
      </div>
      {fileName && <p className="mt-3 text-xs text-slate-300">{fileName}{isSample ? " — SAMPLE data, not real research data." : ""}</p>}
      {csv && csv.warnings.map((w) => <p key={w} className="mt-2 text-xs text-amber-300">{w}</p>)}

      {csv && (
        <div className="mt-6 space-y-6">
          <p className="text-xs text-slate-400">{csv.rows.length} rows · {csv.headers.length} columns ({numericCols.length} numeric, {categoricalCols.length} categorical)</p>

          {summaries.map((s) => (
            <div key={s.column} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h4 className="text-sm font-semibold text-white">{s.column}</h4>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-300 sm:grid-cols-4">
                <span>Count: <strong className="text-white">{s.count}</strong>{s.missing ? ` (${s.missing} blank)` : ""}</span>
                <span>Mean: <strong className="text-white">{s.mean.toFixed(2)}</strong></span>
                <span>Median: <strong className="text-white">{s.median.toFixed(2)}</strong></span>
                <span>SD: <strong className="text-white">{s.sd.toFixed(2)}</strong></span>
                <span>Min: <strong className="text-white">{s.min}</strong></span>
                <span>Max: <strong className="text-white">{s.max}</strong></span>
                <span>Q1: <strong className="text-white">{s.q1.toFixed(2)}</strong></span>
                <span>Q3: <strong className="text-white">{s.q3.toFixed(2)}</strong></span>
              </div>
            </div>
          ))}

          {categoricalCols.map((col) => {
            const table = frequencyTable(csv.rows.map((r) => r[col]), 8);
            const max = table[0]?.count ?? 1;
            return (
              <div key={col} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <h4 className="text-sm font-semibold text-white">{col} — frequencies</h4>
                <ul className="mt-3 space-y-2">
                  {table.map((t) => (
                    <li key={t.value} className="text-xs text-slate-300">
                      <span className="flex justify-between"><span>{t.value}</span><span>{t.count} ({t.percent.toFixed(1)}%)</span></span>
                      <span className="mt-1 block h-2 rounded bg-white/10"><span className="block h-2 rounded bg-accent" style={{ width: `${(t.count / max) * 100}%` }} /></span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {numericCols.length >= 2 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h4 className="text-sm font-semibold text-white">Correlation (Pearson)</h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>First column
                  <select className={inputCls} value={corrX} onChange={(e) => setCorrX(e.target.value)}>
                    {numericCols.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className={labelCls}>Second column
                  <select className={inputCls} value={corrY} onChange={(e) => setCorrY(e.target.value)}>
                    {numericCols.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              {corr && "r" in corr && (
                <p className="mt-3 text-sm leading-relaxed text-slate-200">
                  r = <strong className="text-white">{corr.r.toFixed(3)}</strong> (n = {corr.n}) — a <strong className="text-white">{corrBand(corr.r)}</strong> {corr.r >= 0 ? "positive" : "negative"} linear relationship.
                  <span className="mt-1 block text-xs text-slate-400">Correlation is not causation: a strong r only says the two columns move together.</span>
                </p>
              )}
              {corr && "error" in corr && <p className="mt-3 text-xs text-amber-300">{corr.error}</p>}
            </div>
          )}

          {categoricalCols.length > 0 && numericCols.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h4 className="text-sm font-semibold text-white">Group means</h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>Group by
                  <select className={inputCls} value={groupCat} onChange={(e) => setGroupCat(e.target.value)}>
                    {categoricalCols.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className={labelCls}>Average
                  <select className={inputCls} value={groupNum} onChange={(e) => setGroupNum(e.target.value)}>
                    {numericCols.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              {groupData && (
                <ul className="mt-3 space-y-1 text-sm text-slate-200">
                  {groupData.map((g) => (
                    <li key={g.group} className="flex justify-between gap-3"><span>{g.group}</span><span>mean {g.mean.toFixed(2)} (n = {g.count})</span></li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <p className="text-[11px] leading-relaxed text-slate-500">
            Inferential tests (t-test, ANOVA, chi-square) are not computed here yet — the Methodology
            Builder tells you which test fits your design, and you run it in your statistics software or
            with your supervisor.
          </p>
        </div>
      )}
    </Card>
  );
}
