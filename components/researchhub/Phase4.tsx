"use client";

import { useMemo, useRef, useState } from "react";
import { Card, btnPrimary, btnGhost, inputCls, labelCls, downloadFile } from "@/components/career/ui";
import { updateProject } from "@/lib/researchhub/store";
import { nowIso, uid } from "@/lib/researchhub/types";
import type { HubProject, HubReference } from "@/lib/researchhub/types";
import {
  SAMPLE_REFERENCES,
  bibKey,
  checkReference,
  checkReferences,
  findDuplicateDois,
  formatAPA,
  parseReference,
  toBibTeX,
  toRIS,
  type CheckedReference,
  type Verdict,
} from "@/lib/researchhub/citations";

/* ---------------- Shared helpers ---------------- */

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

const VERDICT_STYLE: Record<Verdict, string> = {
  verified: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  mismatch: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  "not-found": "border-rose-400/30 bg-rose-400/10 text-rose-200",
  "could-not-check": "border-white/20 bg-white/5 text-slate-300",
};

const VERDICT_LABEL: Record<Verdict, string> = {
  verified: "✓ Verified",
  mismatch: "⚠ Mismatch — fix the fields listed",
  "not-found": "✗ Not found — dummy-citation warning",
  "could-not-check": "? Could not check",
};

/* ---------------- Module 15: Citation Checker ---------------- */

export function CitationChecker({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<CheckedReference[] | null>(null);
  const [notice, setNotice] = useState("");

  const runPasted = async () => {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) { setNotice("Paste at least one reference first — one per line."); return; }
    if (lines.length > 40) { setNotice("The checker handles up to 40 references at a time. Split a longer list into two runs."); return; }
    setChecking(true);
    setNotice("");
    setResults(null);
    try {
      const parsed = lines.map(parseReference);
      const checked = await checkReferences(parsed, (done, total) => setProgress(`Checked ${done} of ${total}…`));
      setResults(checked);
    } finally {
      setChecking(false);
      setProgress("");
    }
  };

  const runSaved = async () => {
    const withDoi = project.references.filter((r) => r.doi);
    if (withDoi.length === 0) { setNotice("No saved reference has a DOI yet — add DOIs in the References tab, or paste a list above."); return; }
    setChecking(true);
    setNotice("");
    setResults(null);
    try {
      const parsed = withDoi.map((r) => parseReference(`${r.authors} (${r.year}). ${r.title}. ${r.venue ?? ""}. https://doi.org/${r.doi}`));
      const checked = await checkReferences(parsed, (done, total) => setProgress(`Checked ${done} of ${total}…`));
      setResults(checked);
      // Write the verdicts back onto the saved references.
      const statusMap: Record<Verdict, HubReference["status"] | null> = {
        verified: "verified", mismatch: "mismatch", "not-found": "not-found", "could-not-check": null,
      };
      const updated = project.references.map((r) => {
        const i = withDoi.findIndex((w) => w.id === r.id);
        if (i < 0) return r;
        const s = statusMap[checked[i].verdict];
        return s ? { ...r, status: s } : r;
      });
      updateProject(project.id, { references: updated });
      onProjectChange();
      setNotice("Verdicts were saved onto your references (see the References tab).");
    } finally {
      setChecking(false);
      setProgress("");
    }
  };

  const counts = useMemo(() => {
    if (!results) return null;
    const c: Record<Verdict, number> = { verified: 0, mismatch: 0, "not-found": 0, "could-not-check": 0 };
    for (const r of results) c[r.verdict]++;
    return c;
  }, [results]);

  const downloadReport = () => {
    if (!results || !counts) return;
    const lines = [
      "Citation check report",
      `Checked ${results.length} references — ${counts.verified} verified, ${counts.mismatch} mismatch, ${counts["not-found"]} not found, ${counts["could-not-check"]} could not check.`,
      "“Not found” does not prove a reference is fake (books, very new papers and some non-English journals are not in Crossref) — search by hand before deleting.",
      "",
    ];
    for (const r of results) {
      lines.push(`[${r.verdict.toUpperCase()}] ${r.ref.raw}`);
      if (r.found) lines.push(`  Found: ${r.found.title} (${r.found.year ?? "no year"}) — ${r.found.authors || "unknown author"}${r.found.doi ? ` — https://doi.org/${r.found.doi}` : ""}`);
      for (const d of r.differences) lines.push(`  - ${d}`);
      if (r.note) lines.push(`  Note: ${r.note}`);
      lines.push("");
    }
    downloadFile("citation-check-report.txt", lines.join("\n"), "text/plain");
  };

  const copySummary = async () => {
    if (!results || !counts) return;
    const summary = `Citation check: ${counts.verified} verified, ${counts.mismatch} mismatch, ${counts["not-found"]} not found, ${counts["could-not-check"]} could not check (of ${results.length}).`;
    try {
      await navigator.clipboard.writeText(summary);
      setNotice("Summary copied.");
    } catch {
      setNotice("Copy failed — select the summary text above instead.");
    }
  };

  return (
    <Card title="Citation Checker">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Turnitin checks copied text — it does not check whether a reference exists. This checker does:
        paste up to 40 references, one per line, and it looks each one up in Crossref (OpenAlex as a
        fallback). A DOI that returns nothing, or a title that matches no paper, is flagged — those are
        the dummy citations that cost marks.
      </p>
      <label className={labelCls}>Your reference list — one reference per line
        <textarea className={inputCls} rows={6} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={"Von Hippel, P. T., & Hofflinger, A. (2021). The data revolution comes to higher education: Identifying students at risk of dropout in Chile. Journal of Higher Education Policy and Management. https://doi.org/10.1080/1360080x.2020.1739800"} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} disabled={checking} onClick={() => void runPasted()}>
          {checking ? "Checking…" : "Check pasted references"}
        </button>
        <button type="button" className={btnGhost} disabled={checking} onClick={() => void runSaved()}>
          Check my saved references
        </button>
        <button type="button" className={btnGhost} onClick={() => { setText(SAMPLE_REFERENCES.join("\n")); setResults(null); setNotice("Sample loaded: 3 real, 1 wrong year, 1 fully fake — run the check to see all four verdicts."); }}>
          Load sample
        </button>
      </div>
      {progress && <p className="mt-3 text-xs text-slate-300">{progress}</p>}
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}

      {counts && results && (
        <div className="mt-5">
          <p className="text-sm text-slate-200">
            <strong className="text-white">{counts.verified} verified</strong> · {counts.mismatch} mismatch · {counts["not-found"]} not found · {counts["could-not-check"]} could not check (of {results.length}).
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={downloadReport}>Download report (.txt)</button>
            <button type="button" className={btnGhost} onClick={() => void copySummary()}>Copy summary</button>
          </div>
          <ul className="mt-4 space-y-3">
            {results.map((r, i) => (
              <li key={i} className={`rounded-xl border px-4 py-3 ${VERDICT_STYLE[r.verdict]}`}>
                <p className="text-sm font-semibold">{VERDICT_LABEL[r.verdict]}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{r.ref.raw}</p>
                {r.found && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Found: {r.found.title}{r.found.year ? ` (${r.found.year})` : ""} — {r.found.authors || "unknown author"}
                    {r.found.doi ? <> · <a className="text-accent hover:underline" href={`https://doi.org/${r.found.doi}`} target="_blank" rel="noreferrer">DOI</a></> : null}
                  </p>
                )}
                {r.differences.map((d) => <p key={d} className="mt-1 text-xs leading-relaxed text-slate-200">• {d}</p>)}
                {r.note && <p className="mt-2 text-xs leading-relaxed text-slate-300">{r.note}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
            Limits, stated plainly: “Not found” does not prove a reference is fake — books, very new
            papers and some non-English journals are not in Crossref, so check by hand before deleting.
            This checker does not verify whether a paper supports your sentence, and it is not a
            plagiarism check.
          </p>
        </div>
      )}
    </Card>
  );
}

/* ---------------- Module 14: Citation Manager ---------------- */

export function CitationManager({ project }: { project: HubProject }) {
  const duplicates = findDuplicateDois(project.references);
  const apaList = project.references.map((r) => formatAPA(r));

  const copyApa = async () => {
    try {
      await navigator.clipboard.writeText(apaList.map((a) => a.text).join("\n\n"));
    } catch {
      // Clipboard unavailable — the list is visible on screen to copy by hand.
    }
  };

  return (
    <Card title="Citation Manager">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Your saved references, formatted from their stored fields — APA 7th, BibTeX and RIS. Fix missing
        fields in the References tab; the exports will only ever contain what is actually stored.
      </p>
      {duplicates.length > 0 && (
        <p className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          ⚠ {duplicates.length} duplicate DOI{duplicates.length > 1 ? "s" : ""} found — the same paper saved more than once. Remove the extra copy in the References tab.
        </p>
      )}
      {project.references.length === 0 ? (
        <p className="text-sm text-slate-400">No references yet. Save papers from the Discover tab first.</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={() => void copyApa()}>Copy APA list</button>
            <button type="button" className={btnGhost} onClick={() => downloadFile("references.bib", toBibTeX(project.references), "text/plain")}>Download .bib</button>
            <button type="button" className={btnGhost} onClick={() => downloadFile("references.ris", toRIS(project.references), "text/plain")}>Download .ris</button>
          </div>
          <ol className="list-decimal space-y-3 pl-5">
            {apaList.map((a, i) => (
              <li key={project.references[i].id} className="text-sm leading-relaxed text-slate-200">
                {a.text}
                <span className="ml-2 text-xs text-slate-500">
                  [{project.references[i].status}]
                  {a.warnings.length ? ` — missing: ${a.warnings.join(", ")}` : ""}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}

/* ---------------- Module 12: Academic Writing Workspace ---------------- */

export const WRITING_SECTIONS = [
  { id: "Introduction", guide: "Background, the problem, and why it matters. End with your research questions." },
  { id: "Literature Review", guide: "What previous studies found, grouped by theme — not a list of summaries. End with the gap your study fills." },
  { id: "Methodology", guide: "Design, population, sampling, instruments and analysis — enough detail for someone to repeat the study." },
  { id: "Results", guide: "What the data showed. Numbers and tables first; interpretation belongs in the Discussion." },
  { id: "Discussion", guide: "What the results mean, how they compare with earlier studies, and the limitations." },
  { id: "Conclusion", guide: "The answer to your research questions, the contribution, and what should come next." },
  { id: "References", guide: "Every work you cited, in the style your institution requires. Use the Citation Manager to export them." },
] as const;

function clarityChecks(text: string): { label: string; detail: string }[] {
  const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 0);
  const long = sentences.filter((s) => wordCount(s) > 30).length;
  const passive = (text.match(/\b(was|were|been|being|is|are)\b\s+\w+ed\b/gi) ?? []).length;
  const checks = [
    { label: `${wordCount(text)} words`, detail: `${sentences.length} sentences` },
    { label: `${long} long sentence${long === 1 ? "" : "s"} (over 30 words)`, detail: long > 0 ? "Consider splitting them — one idea per sentence reads better." : "Good — no very long sentences." },
    { label: `${passive} possible passive construction${passive === 1 ? "" : "s"}`, detail: "Rule-based count (was/were + verb). Prefer the active voice where the actor matters." },
  ];
  return checks;
}

export function WritingWorkspace({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [active, setActive] = useState<string>("Introduction");
  const [drafts, setDrafts] = useState<Record<string, string>>(project.writing ?? {});
  const [savedAt, setSavedAt] = useState("");
  const [notice, setNotice] = useState("");
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  const section = WRITING_SECTIONS.find((s) => s.id === active) ?? WRITING_SECTIONS[0];
  const draft = drafts[active] ?? "";
  const checks = draft.trim() ? clarityChecks(draft) : [];

  const save = (next?: Record<string, string>) => {
    const toSave = next ?? drafts;
    updateProject(project.id, { writing: toSave });
    onProjectChange();
    setSavedAt(new Date().toLocaleTimeString());
    setNotice("Section saved to this project.");
  };

  const insertCitation = (ref: HubReference) => {
    const ta = textRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? draft.length;
    const end = ta.selectionEnd ?? draft.length;
    const authors = ref.authors.split(";")[0]?.split(",")[0]?.trim() ?? "Author";
    const cite = `(${authors}, ${ref.year || "n.d."})`;
    const next = { ...drafts, [active]: draft.slice(0, start) + cite + draft.slice(end) };
    setDrafts(next);
    setNotice(`Inserted ${cite} — save the section to keep it.`);
    setTimeout(() => { const el = textRef.current; if (el) { el.focus(); el.setSelectionRange(start + cite.length, start + cite.length); } }, 0);
  };

  const total = Object.values(drafts).reduce((acc, t) => acc + wordCount(t), 0);

  return (
    <Card title="Academic Writing Workspace">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Draft your paper section by section, with the citation in the right place and a word count that
        is always honest. The clarity checks are rules, not an editor — the wording stays yours.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {WRITING_SECTIONS.map((s) => (
          <button key={s.id} type="button" onClick={() => setActive(s.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${active === s.id ? "bg-accent text-white" : "border border-white/15 text-slate-300 hover:border-accent/50"}`}>
            {s.id} {wordCount(drafts[s.id] ?? "") > 0 ? `(${wordCount(drafts[s.id] ?? "").toLocaleString()})` : ""}
          </button>
        ))}
      </div>
      <p className="mb-3 text-xs leading-relaxed text-slate-500">{section.guide}</p>
      <textarea ref={textRef} className={inputCls} rows={12} value={draft}
        onChange={(e) => setDrafts({ ...drafts, [active]: e.target.value })}
        placeholder={`Write the ${active.toLowerCase()} here…`} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={btnPrimary} onClick={() => save()}>Save section</button>
        <select className={inputCls + " w-auto"} defaultValue="" onChange={(e) => {
          const ref = project.references.find((r) => r.id === e.target.value);
          if (ref) insertCitation(ref);
          e.target.value = "";
        }}>
          <option value="" disabled>Insert a citation…</option>
          {project.references.map((r) => (
            <option key={r.id} value={r.id}>{r.authors.split(";")[0]} ({r.year || "n.d."}) — {r.title.slice(0, 50)}</option>
          ))}
        </select>
        {project.references.length === 0 && <span className="text-xs text-slate-500">Save references first to insert citations.</span>}
      </div>
      {checks.length > 0 && (
        <ul className="mt-4 space-y-1 text-xs leading-relaxed text-slate-300">
          {checks.map((c) => <li key={c.label}><strong className="text-white">{c.label}</strong> — {c.detail}</li>)}
        </ul>
      )}
      <p className="mt-3 text-xs text-slate-400">
        Total across sections: {total.toLocaleString()} words. {savedAt ? `Last saved ${savedAt}.` : ""} {notice}
      </p>
    </Card>
  );
}

/* ---------------- Module 13: LaTeX Studio ---------------- */

const LATEX_ARTICLE = `\\documentclass{article}
\\usepackage[utf8]{inputenc}
\\title{Your Paper Title}
\\author{Your Name}
\\date{\\today}

\\begin{document}
\\maketitle

\\begin{abstract}
Write the abstract here — the problem, the method, the main finding.
\\end{abstract}

\\section{Introduction}
Your introduction goes here. Cite a paper like this: \\cite{VonHippel2021}.

\\section{Methodology}
Describe the design, population, sampling and analysis.

\\section{Results}
Present what the data showed.

\\section{Discussion}
What the results mean, and the limitations.

\\section{Conclusion}
The answer to your research questions.

\\bibliographystyle{plain}
\\bibliography{references}
\\end{document}
`;

const LATEX_CHAPTER = `\\chapter{Your Chapter Title}

\\section{Introduction}
Set up the chapter — what it covers and why it matters.

\\section{Background}
What previous work says. Cite with \\cite{VonHippel2021}.

\\section{Method}
How the work in this chapter was done.

\\section{Findings}
What you found.

\\section{Summary}
What this chapter contributes to the thesis.
`;

function latexChecks(tex: string): { label: string; ok: boolean; detail: string }[] {
  const opens = (tex.match(/{/g) ?? []).length;
  const closes = (tex.match(/}/g) ?? []).length;
  const begins = [...tex.matchAll(/\\begin\{([^}]+)\}/g)].map((m) => m[1]);
  const ends = [...tex.matchAll(/\\end\{([^}]+)\}/g)].map((m) => m[1]);
  const unbalanced = begins.filter((b) => {
    const i = ends.indexOf(b);
    if (i < 0) return true;
    ends.splice(i, 1);
    return false;
  });
  const unescapedPercent = (tex.match(/(?<!\\)%/g) ?? []).length;
  return [
    { label: "Braces balanced", ok: opens === closes, detail: opens === closes ? `${opens} opening and ${closes} closing braces.` : `${opens} opening vs ${closes} closing braces — find the missing one.` },
    { label: "Environments closed", ok: unbalanced.length === 0 && ends.length === 0, detail: unbalanced.length ? `\\begin{${unbalanced[0]}} has no matching \\end.` : ends.length ? `\\end{${ends[0]}} has no matching \\begin.` : "Every \\begin has a matching \\end." },
    { label: "No unescaped % signs", ok: unescapedPercent === 0, detail: unescapedPercent === 0 ? "Good — every % is escaped as \\%." : `${unescapedPercent} unescaped % — in LaTeX a bare % starts a comment and hides the rest of the line.` },
  ];
}

export function LatexStudio({ project }: { project: HubProject }) {
  const [template, setTemplate] = useState<"article" | "chapter">("article");
  const [tex, setTex] = useState(LATEX_ARTICLE);
  const [checks, setChecks] = useState<ReturnType<typeof latexChecks> | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  const loadTemplate = (t: "article" | "chapter") => {
    setTemplate(t);
    setTex(t === "article" ? LATEX_ARTICLE : LATEX_CHAPTER);
    setChecks(null);
  };

  const insertCite = (ref: HubReference) => {
    const ta = textRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? tex.length;
    const end = ta.selectionEnd ?? tex.length;
    const cite = `\\cite{${bibKey(ref)}}`;
    setTex(tex.slice(0, start) + cite + tex.slice(end));
  };

  return (
    <Card title="LaTeX Studio">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        A template, a checker for the most common LaTeX mistakes, and export. Compile the file in
        Overleaf or TeXstudio — this studio does not compile LaTeX, and it says so.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className={template === "article" ? btnPrimary : btnGhost} onClick={() => loadTemplate("article")}>Article template</button>
        <button type="button" className={template === "chapter" ? btnPrimary : btnGhost} onClick={() => loadTemplate("chapter")}>Thesis chapter template</button>
        <button type="button" className={btnGhost} onClick={() => setChecks(latexChecks(tex))}>Check my LaTeX</button>
        <button type="button" className={btnGhost} onClick={() => downloadFile("paper.tex", tex, "text/plain")}>Download .tex</button>
        <button type="button" className={btnGhost} onClick={() => downloadFile("references.bib", toBibTeX(project.references), "text/plain")}>Download .bib</button>
      </div>
      {checks && (
        <ul className="mb-3 space-y-1 text-xs leading-relaxed">
          {checks.map((c) => (
            <li key={c.label}><span className={c.ok ? "text-emerald-300" : "text-amber-300"}>{c.ok ? "✓" : "✗"} {c.label}</span> <span className="text-slate-400">— {c.detail}</span></li>
          ))}
        </ul>
      )}
      <div className="mb-3">
        <select className={inputCls + " w-auto"} defaultValue="" onChange={(e) => {
          const ref = project.references.find((r) => r.id === e.target.value);
          if (ref) insertCite(ref);
          e.target.value = "";
        }}>
          <option value="" disabled>{"Insert \\cite{…}…"}</option>
          {project.references.map((r) => (
            <option key={r.id} value={r.id}>{bibKey(r)} — {r.title.slice(0, 50)}</option>
          ))}
        </select>
      </div>
      <textarea ref={textRef} className={inputCls + " font-mono text-xs"} rows={22} value={tex} onChange={(e) => setTex(e.target.value)} spellCheck={false} />
    </Card>
  );
}

/* ---------------- Module 7: PDF Research Assistant ---------------- */

const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const MAX_PDF_PAGES = 30;

function loadScript(src: string, globalKey: string): Promise<void> {
  const g = window as unknown as Record<string, unknown>;
  if (g[globalKey]) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the PDF reader (network/CDN blocked)."));
    document.head.appendChild(s);
  });
}

const FINDING_WORDS = ["conclud", "result", "finding", "we show", "we found", "suggest", "demonstrat", "significant", "limitation", "however"];

type PdfSentence = { page: number; text: string };

function splitSentences(pageText: string, page: number): PdfSentence[] {
  return pageText
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 40)
    .map((text) => ({ page, text }));
}

export function PdfAssistant({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pages, setPages] = useState<{ page: number; text: string }[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const sentences = useMemo<PdfSentence[]>(() => pages.flatMap((p) => splitSentences(p.text, p.page)), [pages]);
  const totalWords = useMemo(() => pages.reduce((acc, p) => acc + wordCount(p.text), 0), [pages]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setError("");
    setNotice("");
    setPages([]);
    setFileName(file.name);
    try {
      const buf = await file.arrayBuffer();
      await loadScript(PDFJS, "pdfjsLib");
      const pdfjs = (window as unknown as { pdfjsLib: { GlobalWorkerOptions: { workerSrc: string }; getDocument: (src: { data: ArrayBuffer }) => { promise: Promise<unknown> } } }).pdfjsLib;
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      const pdf = (await pdfjs.getDocument({ data: buf }).promise) as {
        numPages: number;
        getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: { str: string; transform?: number[] }[] }> }>;
      };
      setTotalPages(pdf.numPages);
      const read = Math.min(pdf.numPages, MAX_PDF_PAGES);
      const out: { page: number; text: string }[] = [];
      for (let p = 1; p <= read; p++) {
        const page = await pdf.getPage(p);
        const tc = await page.getTextContent();
        const items = (tc.items as { str: string; transform?: number[] }[]).filter((i) => i.str);
        let lastY: number | null = null;
        let line = "";
        const lines: string[] = [];
        for (const item of items) {
          const y = item.transform ? Math.round(item.transform[5]) : 0;
          if (lastY !== null && Math.abs(y - lastY) > 3) { lines.push(line.trim()); line = ""; }
          lastY = y;
          line += `${item.str} `;
        }
        if (line.trim()) lines.push(line.trim());
        out.push({ page: p, text: lines.join("\n") });
      }
      setPages(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The PDF could not be read.");
    } finally {
      setLoading(false);
    }
  };

  const keySentences = useMemo(() => {
    const scored = sentences.map((s) => {
      const lower = s.text.toLowerCase();
      let score = 0;
      for (const w of FINDING_WORDS) if (lower.includes(w)) score += 2;
      if (s.page <= 2 || s.page >= totalPages - 1) score += 1;
      return { ...s, score };
    });
    return scored.filter((s) => s.score >= 2).sort((a, b) => b.score - a.score).slice(0, 8);
  }, [sentences, totalPages]);

  const extractiveSummary = useMemo(() => keySentences.slice(0, 5), [keySentences]);

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return sentences.filter((s) => s.text.toLowerCase().includes(q)).slice(0, 10);
  }, [query, sentences]);

  const saveNotes = () => {
    const body = [
      `PDF notes — ${fileName}`,
      "",
      "Extractive summary (sentences taken from the paper itself, in its own words — not an AI summary):",
      ...extractiveSummary.map((s) => `- (p. ${s.page}) ${s.text}`),
      "",
      "Key sentences:",
      ...keySentences.map((s) => `- (p. ${s.page}) ${s.text}`),
    ].join("\n");
    updateProject(project.id, { notes: [...project.notes, { id: uid(), title: `PDF notes — ${fileName}`, body, updatedAt: nowIso() }] });
    onProjectChange();
    setNotice("Summary saved to your Notes tab.");
  };

  return (
    <Card title="PDF Research Assistant">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Upload a paper and read it properly: full text extraction, search inside it, and the sentences
        that report findings — taken from the paper itself, in its own words. Your file never leaves
        this device.
      </p>
      <label className={btnGhost + " cursor-pointer"}>
        Upload a PDF
        <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
      </label>
      {loading && <p className="mt-3 text-xs text-slate-300">Reading the PDF…</p>}
      {error && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {fileName && pages.length > 0 && (
        <div className="mt-4 space-y-5">
          <p className="text-sm text-slate-200">
            {fileName} — {totalPages} page{totalPages === 1 ? "" : "s"}
            {totalPages > MAX_PDF_PAGES ? ` (text extracted from the first ${MAX_PDF_PAGES})` : ""} · {totalWords.toLocaleString()} words.
          </p>
          <div>
            <label className={labelCls}>Search inside this paper
              <input className={inputCls} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. dropout, sample size, limitation" />
            </label>
            {searchHits && (
              <ul className="mt-3 space-y-2">
                {searchHits.length === 0 && <li className="text-xs text-slate-400">No matches.</li>}
                {searchHits.map((s, i) => (
                  <li key={i} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-300">
                    <span className="text-slate-500">(p. {s.page})</span> {s.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Extractive summary — the paper&apos;s own sentences</h4>
            <ul className="mt-3 space-y-2">
              {extractiveSummary.map((s, i) => (
                <li key={i} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-300">
                  <span className="text-slate-500">(p. {s.page})</span> {s.text}
                </li>
              ))}
              {extractiveSummary.length === 0 && <li className="text-xs text-slate-400">No finding sentences were detected in the extracted text.</li>}
            </ul>
          </div>
          <button type="button" className={btnGhost} onClick={saveNotes}>Save these notes to the project</button>
          {notice && <p className="text-xs text-slate-300">{notice}</p>}
        </div>
      )}
    </Card>
  );
}

/* ---------------- Module 19: Thesis & Dissertation Workspace ---------------- */

const DEFAULT_MILESTONES = [
  "Proposal approved",
  "Ethics approval received",
  "Literature review complete",
  "Data collected",
  "First full draft written",
  "Supervisor feedback received",
  "Final draft complete",
  "Thesis submitted",
];

export function ThesisWorkspace({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const thesis = project.thesis;

  const start = () => {
    updateProject(project.id, {
      thesis: {
        milestones: DEFAULT_MILESTONES.map((label, i) => ({ id: `m${i + 1}`, label, done: false })),
        chapterTargets: WRITING_SECTIONS.filter((s) => s.id !== "References").map((s) => ({ section: s.id, target: 1500 })),
      },
    });
    onProjectChange();
  };

  if (!thesis) {
    return (
      <Card title="Thesis &amp; Dissertation Workspace">
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          Plan the whole thesis: a deadline, milestones, and a word target per chapter. Chapter progress
          is read from the drafts in your Writing Workspace, so the two stay in sync.
        </p>
        <button type="button" className={btnPrimary} onClick={start}>Start thesis plan</button>
      </Card>
    );
  }

  const toggleMilestone = (id: string) => {
    const next = thesis.milestones.map((m) =>
      m.id === id ? { ...m, done: !m.done, date: !m.done ? new Date().toISOString().slice(0, 10) : undefined } : m,
    );
    updateProject(project.id, { thesis: { ...thesis, milestones: next } });
    onProjectChange();
  };

  const setTarget = (section: string, target: number) => {
    const next = thesis.chapterTargets.map((c) => (c.section === section ? { ...c, target } : c));
    updateProject(project.id, { thesis: { ...thesis, chapterTargets: next } });
    onProjectChange();
  };

  const setDeadline = (deadline: string) => {
    updateProject(project.id, { thesis: { ...thesis, deadline } });
    onProjectChange();
  };

  const chapterRows = thesis.chapterTargets.map((c) => {
    const words = wordCount(project.writing?.[c.section] ?? "");
    return { ...c, words, pct: c.target > 0 ? Math.min(100, Math.round((words / c.target) * 100)) : 0 };
  });
  const totalWords = chapterRows.reduce((a, r) => a + r.words, 0);
  const totalTarget = chapterRows.reduce((a, r) => a + r.target, 0);
  const doneCount = thesis.milestones.filter((m) => m.done).length;

  return (
    <Card title="Thesis &amp; Dissertation Workspace">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>Submission deadline
          <input type="date" className={inputCls} value={thesis.deadline ?? ""} onChange={(e) => setDeadline(e.target.value)} />
        </label>
        <p className="self-end text-sm text-slate-300">
          {doneCount} of {thesis.milestones.length} milestones done · {totalWords.toLocaleString()} / {totalTarget.toLocaleString()} words ({totalTarget ? Math.round((totalWords / totalTarget) * 100) : 0}%).
        </p>
      </div>
      <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Milestones</h4>
      <ul className="mt-3 space-y-2">
        {thesis.milestones.map((m) => (
          <li key={m.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
              <input type="checkbox" checked={m.done} onChange={() => toggleMilestone(m.id)} />
              <span className={m.done ? "line-through text-slate-400" : ""}>{m.label}</span>
              {m.done && m.date && <span className="ml-auto text-xs text-slate-500">{m.date}</span>}
            </label>
          </li>
        ))}
      </ul>
      <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Chapter progress (from your Writing Workspace drafts)</h4>
      <ul className="mt-3 space-y-3">
        {chapterRows.map((r) => (
          <li key={r.section} className="text-sm">
            <span className="flex justify-between gap-3 text-slate-200">
              <span>{r.section}</span>
              <span>{r.words.toLocaleString()} / <input type="number" min={0} step={100} className="w-20 rounded border border-white/15 bg-transparent px-2 py-0.5 text-right text-xs" value={r.target} onChange={(e) => setTarget(r.section, Number(e.target.value) || 0)} /> words · {r.pct}%</span>
            </span>
            <span className="mt-1 block h-2 rounded bg-white/10"><span className="block h-2 rounded bg-accent" style={{ width: `${r.pct}%` }} /></span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------------- Module 23: Export ---------------- */

export function ExportCenter({ project }: { project: HubProject }) {
  const downloadPack = () => {
    const lines: string[] = [
      `# ${project.title}`,
      "",
      `Discipline: ${project.discipline} · Level: ${project.level} · Created: ${project.createdAt.slice(0, 10)}`,
      "",
      `## Interest`,
      project.interest,
      "",
      `## Objective`,
      project.objective,
      "",
    ];
    if (project.topic) lines.push("## Topic", project.topic, "");
    if (project.researchGap) lines.push("## Research gap", project.researchGap, "");
    if ((project.researchQuestions ?? []).length) {
      lines.push("## Research questions");
      for (const q of project.researchQuestions ?? []) lines.push(`- ${q}`);
      lines.push("");
    }
    if ((project.hypotheses ?? []).length) {
      lines.push("## Hypotheses");
      for (const h of project.hypotheses ?? []) lines.push(`- H₀: ${h.nullHypothesis}`, `  - H₁: ${h.alternativeHypothesis}`);
      lines.push("");
    }
    if (project.methodology) {
      const m = project.methodology;
      lines.push(
        "## Methodology",
        `- Approach: ${m.approach ?? "—"}`,
        `- Design: ${m.design ?? "—"}`,
        `- Population: ${m.population ?? "—"}`,
        `- Sampling: ${m.sampling ?? "—"}`,
        `- Sample size: ${m.sampleSize ?? "—"}`,
        `- Instruments: ${(m.instruments ?? []).join(", ") || "—"}`,
        `- Analysis: ${(m.analysisTests ?? []).join(", ") || "—"}`,
        "",
      );
    }
    if ((project.datasets ?? []).length) {
      lines.push("## Datasets");
      for (const d of project.datasets ?? []) lines.push(`- ${d.name} (${d.source}) — ${d.url}`);
      lines.push("");
    }
    if (project.references.length) {
      lines.push("## References (APA 7th)");
      for (const r of project.references) lines.push(`- ${formatAPA(r).text} [${r.status}]`);
      lines.push("");
    }
    if (project.notes.length) {
      lines.push("## Notes");
      for (const n of project.notes) lines.push(`### ${n.title}`, "", n.body, "");
    }
    const writing = project.writing ?? {};
    const written = Object.entries(writing).filter(([, t]) => t.trim());
    if (written.length) {
      lines.push("## Drafts");
      for (const [section, text] of written) lines.push(`### ${section}`, "", text, "");
    }
    downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-research-pack.md`, lines.join("\n"), "text/markdown");
  };

  return (
    <Card title="Export">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Take your work with you. Everything below is generated from what is actually stored in this
        project — nothing is invented for the export.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={downloadPack}>Download full research pack (.md)</button>
        <button type="button" className={btnGhost} onClick={() => downloadFile("references.bib", toBibTeX(project.references), "text/plain")}>References (.bib)</button>
        <button type="button" className={btnGhost} onClick={() => downloadFile("references.ris", toRIS(project.references), "text/plain")}>References (.ris)</button>
        <button type="button" className={btnGhost} onClick={() => downloadFile("references-apa.txt", project.references.map((r) => formatAPA(r).text).join("\n\n"), "text/plain")}>References (APA .txt)</button>
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Word export (.docx) is not included — open the .md pack in Word or Google Docs, or copy the text
        in. A full project backup (JSON) is in the Data &amp; backup tab.
      </p>
    </Card>
  );
}
