"use client";

import { useState } from "react";
import { Card, btnPrimary, btnGhost, inputCls, downloadFile } from "@/components/career/ui";
import { updateProject } from "@/lib/researchhub/store";
import type { HubProject, HubReference } from "@/lib/researchhub/types";
import {
  candidateGaps,
  extractSignals,
  fetchPaperDetails,
  groupByField,
  type AnalysedPaper,
  type CandidateGap,
  type LiteratureWork,
} from "@/lib/researchhub/literature";

/** Turn the project's saved references into analysed papers: real record +
 * real abstract signals. Fetches are sequential (polite) and cached per DOI. */
export async function analyseReferences(refs: HubReference[]): Promise<AnalysedPaper[]> {
  const out: AnalysedPaper[] = [];
  for (const r of refs) {
    const work: LiteratureWork = {
      source: "crossref",
      doi: r.doi,
      title: r.title,
      authors: r.authors.split(";").map((a) => a.trim()).filter(Boolean),
      year: /^\d{4}$/.test(r.year.trim()) ? Number(r.year.trim()) : undefined,
      venue: r.venue,
      citedBy: 0,
      url: r.url ?? (r.doi ? `https://doi.org/${r.doi}` : undefined),
    };
    if (!r.doi) {
      out.push({ work });
      continue;
    }
    const details = await fetchPaperDetails(r.doi);
    const signals = details.abstract ? extractSignals(details.abstract) : undefined;
    if (typeof details.citationCount === "number") work.citedBy = details.citationCount;
    out.push({ work, details, signals });
  }
  return out;
}

function shortTitle(title: string, max = 60): string {
  return title.length > max ? `${title.slice(0, max - 1).trim()}…` : title;
}

function NeedsReferences({ count }: { count: number }) {
  return (
    <p className="text-sm leading-relaxed text-slate-400">
      {count === 0
        ? "No saved references yet. Save at least 2 papers from the Discover tab first — this module works from your saved references, not from a fresh search."
        : `Only ${count} saved reference${count > 1 ? "s" : ""}. Save at least 2 papers from the Discover tab for a useful analysis.`}
    </p>
  );
}

/* ---------------- Gap Finder ---------------- */

export function GapFinder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [analysing, setAnalysing] = useState(false);
  const [analysed, setAnalysed] = useState<AnalysedPaper[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const gaps: CandidateGap[] = analysed ? candidateGaps(analysed) : [];

  const run = async () => {
    setAnalysing(true);
    setError("");
    setNotice("");
    try {
      setAnalysed(await analyseReferences(project.references));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The analysis failed. Try again in a moment.");
    } finally {
      setAnalysing(false);
    }
  };

  const saveGap = (g: CandidateGap) => {
    updateProject(project.id, { researchGap: g.title });
    onProjectChange();
    setNotice(`Saved as your research gap: “${g.title}” — verify it with a wider search before you build on it.`);
  };

  const clearGap = () => {
    updateProject(project.id, { researchGap: undefined });
    onProjectChange();
    setNotice("Research gap cleared.");
  };

  return (
    <Card title="Research Gap Finder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Gaps are found from your real saved papers: an evidence matrix, the limitations the authors
        report themselves, and computed observations. Every gap below is a <strong className="text-slate-200">candidate</strong> —
        an observation about this set of papers, not a fact about the whole field. Verify each one with
        a wider search before choosing it.
      </p>

      {project.researchGap && (
        <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          ✓ Your chosen gap: {project.researchGap}{" "}
          <button type="button" className="ml-2 underline hover:text-white" onClick={clearGap}>Clear</button>
        </p>
      )}

      {project.references.length < 2 ? (
        <NeedsReferences count={project.references.length} />
      ) : (
        <button type="button" className={btnPrimary} disabled={analysing} onClick={() => void run()}>
          {analysing ? "Reading abstracts…" : `Analyse ${project.references.length} saved references`}
        </button>
      )}
      {error && <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-slate-200">{notice}</p>}

      {analysed && (
        <div className="mt-6 space-y-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Evidence matrix — what the papers actually did</h4>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs leading-relaxed">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="pb-2 pr-3 font-semibold">Paper</th>
                    <th className="pb-2 pr-3 font-semibold">Year</th>
                    <th className="pb-2 pr-3 font-semibold">Method signals</th>
                    <th className="pb-2 pr-3 font-semibold">Population signals</th>
                    <th className="pb-2 pr-3 font-semibold">Sample</th>
                    <th className="pb-2 font-semibold">Citations</th>
                  </tr>
                </thead>
                <tbody>
                  {analysed.map((p, i) => (
                    <tr key={i} className="border-b border-white/5 align-top text-slate-300">
                      <td className="py-3 pr-3">
                        <span className="font-semibold text-white">{shortTitle(p.work.title)}</span>
                        {p.details?.unavailableReason && <span className="mt-1 block text-[11px] text-amber-200/90">Details unavailable — abstract not fetched.</span>}
                      </td>
                      <td className="py-3 pr-3">{p.work.year ?? "—"}</td>
                      <td className="py-3 pr-3">{p.signals ? (p.signals.methods.join(", ") || "not detected") : "—"}</td>
                      <td className="py-3 pr-3">{p.signals ? (p.signals.populations.join(", ") || "not detected") : "—"}</td>
                      <td className="py-3 pr-3">{p.signals?.sampleSize ? `n = ${p.signals.sampleSize}` : "—"}</td>
                      <td className="py-3">{p.work.citedBy > 0 ? p.work.citedBy.toLocaleString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              Method and population signals are keyword matches in the abstract — check the paper itself
              before relying on them. “Not detected” means the abstract did not contain those words, not
              that the method was absent.
            </p>
          </div>

          {analysed.some((p) => (p.signals?.limitationSentences.length ?? 0) > 0) && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Limitations the authors report themselves</h4>
              <ul className="mt-3 space-y-3">
                {analysed.flatMap((p, i) =>
                  (p.signals?.limitationSentences ?? []).map((s, j) => (
                    <li key={`${i}-${j}`} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                      <p className="text-sm leading-relaxed text-slate-200">“{s}”</p>
                      <p className="mt-1 text-xs text-slate-500">
                        — {shortTitle(p.work.title, 70)}{p.work.year ? ` (${p.work.year})` : ""}
                        {p.work.doi ? (
                          <> · <a className="text-accent hover:underline" href={`https://doi.org/${p.work.doi}`} target="_blank" rel="noreferrer">DOI</a></>
                        ) : null}
                      </p>
                    </li>
                  )),
                )}
              </ul>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Candidate gaps in this set</h4>
            {gaps.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                No clear candidate gap in this set — the papers vary in method, population and year, or
                too few abstracts were available. Add more papers, or use the review below to look for
                disagreements between studies instead.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {gaps.map((g) => (
                  <li key={g.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-sm font-semibold text-white">{g.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{g.basis}</p>
                    <button
                      type="button"
                      className={btnGhost + " mt-3"}
                      disabled={project.researchGap === g.title}
                      onClick={() => saveGap(g)}
                    >
                      {project.researchGap === g.title ? "✓ Your chosen gap" : "Save as my research gap"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ---------------- Literature Review Assistant ---------------- */

const REVIEW_QUESTIONS = [
  "Do the studies agree with each other? Where exactly do they disagree?",
  "What explains the differences — different students, different methods, different years?",
  "What did each study actually measure, and is it the same thing in every paper?",
  "What is still unknown after reading all of them?",
  "Which study is the strongest, and why do you trust it more than the others?",
];

export function LiteratureReview({ project }: { project: HubProject }) {
  const [building, setBuilding] = useState(false);
  const [analysed, setAnalysed] = useState<AnalysedPaper[] | null>(null);
  const [error, setError] = useState("");

  const build = async () => {
    setBuilding(true);
    setError("");
    try {
      setAnalysed(await analyseReferences(project.references));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The review could not be built. Try again in a moment.");
    } finally {
      setBuilding(false);
    }
  };

  const downloadOutline = () => {
    if (!analysed) return;
    const groups = groupByField(analysed);
    const lines: string[] = [
      `# Literature Review — ${project.title}`,
      "",
      `Project: ${project.title} · ${project.discipline} · ${project.level}`,
      `Built from ${analysed.length} saved references. This outline organises evidence — it does not write the review for you. Draft it in your own words.`,
      "",
      "## Papers by theme",
    ];
    for (const g of groups) {
      lines.push("", `### ${g.field}`);
      for (const p of g.papers) {
        lines.push(
          `- ${p.work.title} (${p.work.year ?? "no year"}) — ${p.work.authors.join("; ") || "unknown authors"}${p.work.doi ? ` — DOI: ${p.work.doi}` : ""}`,
        );
        if (p.signals?.methods.length) lines.push(`  - Method signals: ${p.signals.methods.join(", ")}`);
        if (p.details?.abstract) lines.push(`  - Abstract: ${p.details.abstract.slice(0, 280)}${p.details.abstract.length > 280 ? "…" : ""}`);
      }
    }
    lines.push("", "## Questions to answer in the review");
    for (const q of REVIEW_QUESTIONS) lines.push(`- ${q}`);
    lines.push("", "## Candidate gaps");
    for (const g of candidateGaps(analysed)) lines.push(`- ${g.title} — ${g.basis}`);
    if (project.researchGap) lines.push("", `Chosen research gap: ${project.researchGap}`);
    downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-literature-review-outline.md`, lines.join("\n"), "text/markdown");
  };

  return (
    <Card title="Literature Review Assistant">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        The assistant organises your saved papers by field, lays them on a timeline and writes a review
        outline you can download. It does <strong className="text-slate-200">not</strong> write the review
        prose for you — the thinking and the wording stay yours.
      </p>
      {project.references.length < 2 ? (
        <NeedsReferences count={project.references.length} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} disabled={building} onClick={() => void build()}>
            {building ? "Reading abstracts…" : "Build review outline"}
          </button>
          {analysed && (
            <button type="button" className={btnGhost} onClick={downloadOutline}>Download outline (.md)</button>
          )}
        </div>
      )}
      {error && <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

      {analysed && (
        <div className="mt-6 space-y-6">
          {groupByField(analysed).map((g) => (
            <div key={g.field}>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{g.field} ({g.papers.length})</h4>
              <ul className="mt-3 space-y-3">
                {g.papers.map((p, i) => (
                  <li key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-sm font-semibold text-white">{p.work.title}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {p.work.authors.join("; ") || "Unknown author"}{p.work.year ? ` (${p.work.year})` : ""}
                      {p.signals?.methods.length ? ` · ${p.signals.methods.join(", ")}` : ""}
                    </p>
                    {p.details?.abstract && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {p.details.abstract.slice(0, 220)}{p.details.abstract.length > 220 ? "…" : ""}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Questions to answer in your review</h4>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
              {REVIEW_QUESTIONS.map((q) => <li key={q}>{q}</li>)}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ---------------- Paper Comparison ---------------- */

function toCsv(rows: string[][]): string {
  return rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function PaperComparison({ project }: { project: HubProject }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [compared, setCompared] = useState<AnalysedPaper[] | null>(null);
  const [error, setError] = useState("");

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 4 ? prev : [...prev, id],
    );
  };

  const compare = async () => {
    if (selected.length < 2) {
      setError("Select at least 2 papers to compare (maximum 4).");
      return;
    }
    setComparing(true);
    setError("");
    try {
      const refs = project.references.filter((r) => selected.includes(r.id));
      setCompared(await analyseReferences(refs));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The comparison failed. Try again in a moment.");
    } finally {
      setComparing(false);
    }
  };

  const downloadCsv = () => {
    if (!compared) return;
    const header = ["Attribute", ...compared.map((p) => shortTitle(p.work.title, 50))];
    const rows: string[][] = [
      header,
      ["Authors", ...compared.map((p) => p.work.authors.join("; "))],
      ["Year", ...compared.map((p) => String(p.work.year ?? ""))],
      ["Venue", ...compared.map((p) => p.work.venue ?? "")],
      ["Citations", ...compared.map((p) => String(p.work.citedBy || ""))],
      ["Method signals", ...compared.map((p) => p.signals?.methods.join("; ") ?? "")],
      ["Population signals", ...compared.map((p) => p.signals?.populations.join("; ") ?? "")],
      ["Sample (n)", ...compared.map((p) => (p.signals?.sampleSize ? String(p.signals.sampleSize) : ""))],
      ["DOI", ...compared.map((p) => p.work.doi ?? "")],
    ];
    downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-paper-comparison.csv`, toCsv(rows), "text/csv");
  };

  const attributes: { label: string; value: (p: AnalysedPaper) => string }[] = [
    { label: "Authors", value: (p) => p.work.authors.join("; ") || "—" },
    { label: "Year", value: (p) => (p.work.year ? String(p.work.year) : "—") },
    { label: "Venue", value: (p) => p.work.venue ?? "—" },
    { label: "Citations", value: (p) => (p.work.citedBy > 0 ? p.work.citedBy.toLocaleString() : "—") },
    { label: "Method signals", value: (p) => (p.signals ? p.signals.methods.join(", ") || "not detected" : "—") },
    { label: "Population signals", value: (p) => (p.signals ? p.signals.populations.join(", ") || "not detected" : "—") },
    { label: "Sample (n)", value: (p) => (p.signals?.sampleSize ? `n = ${p.signals.sampleSize}` : "—") },
    { label: "Limitations", value: (p) => (p.signals?.limitationSentences[0] ? `“${p.signals.limitationSentences[0].slice(0, 140)}${p.signals.limitationSentences[0].length > 140 ? "…" : ""}”` : "—") },
    { label: "DOI", value: (p) => p.work.doi ?? "—" },
  ];

  return (
    <Card title="Research Paper Comparison">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Pick 2 to 4 saved papers and compare them side by side — method, population, sample, citations
        and limitations. Signals come from the abstracts, so check the paper itself before relying on
        them.
      </p>
      {project.references.length < 2 ? (
        <NeedsReferences count={project.references.length} />
      ) : (
        <>
          <ul className="space-y-2">
            {project.references.map((r) => (
              <li key={r.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
                  <input type="checkbox" className="mt-1" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} disabled={!selected.includes(r.id) && selected.length >= 4} />
                  <span>{r.title} <span className="text-slate-500">({r.year || "no year"})</span></span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} disabled={comparing || selected.length < 2} onClick={() => void compare()}>
              {comparing ? "Reading abstracts…" : `Compare ${selected.length} papers`}
            </button>
            {compared && <button type="button" className={btnGhost} onClick={downloadCsv}>Download CSV</button>}
          </div>
        </>
      )}
      {error && <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

      {compared && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs leading-relaxed">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2 pr-3 font-semibold">Attribute</th>
                {compared.map((p, i) => (
                  <th key={i} className="pb-2 pr-3 font-semibold text-white">{shortTitle(p.work.title, 50)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attributes.map((a) => (
                <tr key={a.label} className="border-b border-white/5 align-top text-slate-300">
                  <td className="py-3 pr-3 font-semibold text-slate-400">{a.label}</td>
                  {compared.map((p, i) => (
                    <td key={i} className="py-3 pr-3">{a.value(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
