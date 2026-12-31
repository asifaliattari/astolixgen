"use client";

import { useMemo, useState } from "react";
import { Card, btnPrimary, btnGhost, inputCls, labelCls, downloadFile } from "@/components/career/ui";
import { updateProject } from "@/lib/researchhub/store";
import { nowIso, uid } from "@/lib/researchhub/types";
import type { HubProject } from "@/lib/researchhub/types";
import { fetchPaperDetails } from "@/lib/researchhub/literature";
import { searchLiterature } from "@/lib/researchhub/literature";
import {
  citationCoverage,
  findOverlaps,
  readinessItems,
  readinessScore,
  type OverlapMatch,
} from "@/lib/researchhub/integrity";

/* ---------------- Module 16: Academic Integrity Assistant ---------------- */

const AI_USE_OPTIONS = [
  "I did not use AI for this project",
  "AI for brainstorming and ideas only",
  "AI for editing and clarity (my own words)",
  "AI helped draft some sections",
  "Other (describe below)",
];

export function IntegrityAssistant({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState("");
  const [overlaps, setOverlaps] = useState<OverlapMatch[] | null>(null);
  const [error, setError] = useState("");
  const [aiUse, setAiUse] = useState(project.integrity?.aiUse ?? AI_USE_OPTIONS[0]);
  const [notice, setNotice] = useState("");

  const coverage = useMemo(
    () => citationCoverage(project.writing ?? {}, project.references),
    [project.writing, project.references],
  );

  const run = async () => {
    setRunning(true);
    setError("");
    setNotice("");
    try {
      const allText = Object.values(project.writing ?? {}).join("\n");
      const abstracts: { title: string; doi?: string; abstract: string }[] = [];
      const withDoi = project.references.filter((r) => r.doi);
      for (let i = 0; i < withDoi.length; i++) {
        setProgress(`Reading abstracts ${i + 1} of ${withDoi.length}…`);
        const details = await fetchPaperDetails(withDoi[i].doi!);
        if (details.abstract) abstracts.push({ title: withDoi[i].title, doi: withDoi[i].doi, abstract: details.abstract });
      }
      const found = allText.trim() && abstracts.length ? findOverlaps(allText, abstracts) : [];
      setOverlaps(found);
      updateProject(project.id, {
        integrity: {
          ...(project.integrity ?? {}),
          checkedAt: nowIso(),
          citedButMissing: coverage.citedButMissing.length,
          uncitedRefs: coverage.uncitedRefs.length,
          overlapSentences: found.length,
        },
      });
      onProjectChange();
      setNotice(`Integrity check complete — compared ${abstracts.length} saved papers' abstracts against your drafts.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The integrity check failed. Try again in a moment.");
    } finally {
      setRunning(false);
      setProgress("");
    }
  };

  const saveDeclaration = () => {
    updateProject(project.id, {
      integrity: { ...(project.integrity ?? {}), aiUse, checkedAt: project.integrity?.checkedAt ?? nowIso() },
    });
    onProjectChange();
    setNotice("AI-use declaration saved to this project. Your institution's policy is what counts — this is your own record.");
  };

  return (
    <Card title="Academic Integrity Assistant">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Three honest checks before you submit: does every citation in your text have a matching reference
        (and is every reference actually cited)? Do any sentences share 8+ consecutive words with your
        saved papers&apos; abstracts? And have you declared how you used AI? There is no fake AI detector
        here — no tool can reliably detect AI writing, and this one does not pretend to.
      </p>
      <button type="button" className={btnPrimary} disabled={running} onClick={() => void run()}>
        {running ? "Checking…" : "Run integrity check"}
      </button>
      {progress && <p className="mt-3 text-xs text-slate-300">{progress}</p>}
      {error && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}

      <div className="mt-5 space-y-4">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Citation coverage ({coverage.totalCitations} in-text citations found)</h4>
          {coverage.citedButMissing.length === 0 && coverage.uncitedRefs.length === 0 ? (
            <p className="mt-2 text-sm text-emerald-300">✓ Every citation matches a reference, and every reference is cited.</p>
          ) : (
            <>
              {coverage.citedButMissing.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold text-amber-200">Cited in the text but missing from your reference list:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">
                    {coverage.citedButMissing.map((c, i) => <li key={i}>{c.raw} — add it to the References tab.</li>)}
                  </ul>
                </div>
              )}
              {coverage.uncitedRefs.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold text-amber-200">In your reference list but never cited:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">
                    {coverage.uncitedRefs.map((r) => <li key={r.id}>{r.title} ({r.year || "no year"}) — cite it, or remove it from the list.</li>)}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {overlaps !== null && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Overlap with saved papers&apos; abstracts</h4>
            {overlaps.length === 0 ? (
              <p className="mt-2 text-sm text-emerald-300">✓ No sentence in your drafts shares 8+ consecutive words with a saved paper&apos;s abstract.</p>
            ) : (
              <>
                <p className="mt-2 text-sm text-amber-200">{overlaps.length} sentence{overlaps.length === 1 ? "" : "s"} share{overlaps.length === 1 ? "s" : ""} 8+ consecutive words with a saved paper&apos;s abstract. Check each one: a quote needs quotation marks and a citation; the rest needs paraphrasing in your own words.</p>
                <ul className="mt-3 space-y-2">
                  {overlaps.map((o, i) => (
                    <li key={i} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-300">
                      “{o.sentence}”
                      <span className="mt-1 block text-slate-500">
                        — matches “{o.sourceTitle.slice(0, 80)}”
                        {o.sourceDoi ? <> · <a className="text-accent hover:underline" href={`https://doi.org/${o.sourceDoi}`} target="_blank" rel="noreferrer">DOI</a></> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">AI-use declaration (your own record)</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            <select className={inputCls + " flex-1"} value={aiUse} onChange={(e) => setAiUse(e.target.value)}>
              {AI_USE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
            </select>
            <button type="button" className={btnGhost} onClick={saveDeclaration}>Save declaration</button>
          </div>
          {project.integrity?.aiUse && <p className="mt-2 text-xs text-slate-400">Saved: {project.integrity.aiUse}</p>}
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Before you submit, confirm: I wrote every paragraph myself or quoted and cited it; every
            idea that is not mine is attributed; I paraphrased rather than copied.
          </p>
        </div>
      </div>
    </Card>
  );
}

/* ---------------- Module 17: Similarity Checking Integration ---------------- */

const SIM_BANDS = [
  { max: 10, label: "Under 10% — usually fine", detail: "Most of this is often the reference list, common phrases and properly quoted passages. Check your institution's own limit." },
  { max: 20, label: "10–20% — review the flagged passages", detail: "Read each flagged passage: quoted and cited? Common phrase? If not, paraphrase it in your own words." },
  { max: 40, label: "20–40% — likely needs rework", detail: "Paraphrase the flagged passages and check every citation. Do not submit at this level without checking with your supervisor." },
  { max: 100, label: "Over 40% — very high", detail: "Rework before submitting. Large copied passages, even cited ones, are a problem at this level." },
];

export function SimilarityInterface({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [provider, setProvider] = useState("Turnitin");
  const [percent, setPercent] = useState("0");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");

  const save = () => {
    const p = Number(percent);
    if (!Number.isFinite(p) || p < 0 || p > 100) { setNotice("Enter a similarity percentage between 0 and 100."); return; }
    updateProject(project.id, {
      similarityReports: [
        { id: uid(), provider, percent: p, date, notes: notes.trim() || undefined },
        ...(project.similarityReports ?? []),
      ],
    });
    onProjectChange();
    setNotice("Similarity report recorded.");
  };

  const remove = (id: string) => {
    updateProject(project.id, { similarityReports: (project.similarityReports ?? []).filter((r) => r.id !== id) });
    onProjectChange();
  };

  const latest = (project.similarityReports ?? [])[0];
  const band = latest ? SIM_BANDS.find((b) => latest.percent < b.max || b.max === 100) : null;

  return (
    <Card title="Similarity Checking Integration">
      <p className="mb-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-slate-200">
        This tool does <strong>not</strong> run a similarity scan. Turnitin and iThenticate are paid
        services your institution runs — this hub has no access to them and claims none. Paste the
        numbers from a report you already have, and this tool helps you read them.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelCls}>Report provider
          <select className={inputCls} value={provider} onChange={(e) => setProvider(e.target.value)}>
            <option>Turnitin</option><option>iThenticate</option><option>Other</option>
          </select>
        </label>
        <label className={labelCls}>Similarity (%)<input className={inputCls} type="number" min={0} max={100} value={percent} onChange={(e) => setPercent(e.target.value)} /></label>
        <label className={labelCls}>Report date<input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className={labelCls}>Notes (optional)<input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. flagged passages were mostly the reference list" /></label>
      </div>
      <button type="button" className={btnPrimary + " mt-4"} onClick={save}>Record this report</button>
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}

      {latest && band && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <p className="text-sm text-slate-200">
            Latest: <strong className="text-white">{latest.provider} — {latest.percent}%</strong> ({latest.date})
          </p>
          <p className="mt-1 text-sm text-slate-300"><strong className="text-white">{band.label}.</strong> {band.detail}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            These bands are general guidance, not your institution&apos;s rule — its limit is the one
            that counts.
          </p>
        </div>
      )}
      {(project.similarityReports ?? []).length > 0 && (
        <ul className="mt-4 space-y-2">
          {(project.similarityReports ?? []).map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
              <span>{r.provider} — {r.percent}% ({r.date}){r.notes ? ` — ${r.notes}` : ""}</span>
              <button type="button" className="shrink-0 text-rose-300 hover:text-rose-200" onClick={() => remove(r.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {typeof project.integrity?.overlapSentences === "number" && (
        <p className="mt-4 text-xs text-slate-400">
          Your local overlap check (Integrity Assistant) found {project.integrity.overlapSentences} sentence{project.integrity.overlapSentences === 1 ? "" : "s"} sharing 8+ words with your saved papers&apos; abstracts.
        </p>
      )}
    </Card>
  );
}

/* ---------------- Module 18: Journal & Conference Finder ---------------- */

type FoundJournal = {
  id: string;
  name: string;
  url: string;
  source: string;
  detail?: string;
};

const PREDATORY_FLAGS = [
  "No clear publisher, editor or editorial board named on the website",
  "Asks for payment before peer review",
  "No ISSN, or an ISSN that does not resolve",
  "Promises publication in a few days",
  "You found it through a spam email inviting you to submit",
  "Its scope is impossibly broad (every subject at once)",
];

export function JournalFinder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<FoundJournal[] | null>(null);
  const [notice, setNotice] = useState("");

  const search = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setNotice("");
    const settled = await Promise.allSettled([
      fetch(`https://doaj.org/api/search/journals/${encodeURIComponent(q)}`).then((r) => r.json()),
      fetch(`https://api.openalex.org/sources?search=${encodeURIComponent(q)}&per-page=5`).then((r) => r.json()),
      searchLiterature(project.topic || q, { rows: 25 }),
    ]);
    const found: FoundJournal[] = [];
    const [doaj, oa, crossref] = settled;
    if (doaj.status === "fulfilled") {
      const data = doaj.value as { results?: { bibjson?: { title?: string; publisher?: string; link?: { type?: string; url?: string }[]; apc?: { has_apc?: boolean }; subject?: { term?: string }[] } }[] };
      for (const r of data.results ?? []) {
        const b = r.bibjson;
        if (!b?.title) continue;
        const home = b.link?.find((l) => l.type === "homepage")?.url ?? b.link?.[0]?.url;
        found.push({
          id: `doaj-${b.title}`,
          name: b.title,
          url: home ?? "https://doaj.org",
          source: "DOAJ",
          detail: [b.publisher, b.apc?.has_apc ? "APC applies" : "No APC listed"].filter(Boolean).join(" · "),
        });
      }
    } else {
      setNotice("DOAJ did not answer — the other sources below still work.");
    }
    if (oa.status === "fulfilled") {
      const data = oa.value as { results?: { id?: string; display_name?: string; homepage_url?: string; works_count?: number; cited_by_count?: number }[] };
      for (const r of data.results ?? []) {
        if (!r.display_name) continue;
        found.push({
          id: `oa-${r.id ?? r.display_name}`,
          name: r.display_name,
          url: r.homepage_url ?? `https://openalex.org/${r.id ?? ""}`,
          source: "OpenAlex",
          detail: `${(r.works_count ?? 0).toLocaleString()} works · ${(r.cited_by_count ?? 0).toLocaleString()} citations`,
        });
      }
    } else {
      setNotice((n) => `${n ? `${n} ` : ""}OpenAlex is at its shared free daily limit right now (resets at midnight UTC). Showing DOAJ and Crossref results only.`);
    }
    if (crossref.status === "fulfilled") {
      const counts = new Map<string, number>();
      for (const w of crossref.value.works) {
        if (w.venue) counts.set(w.venue, (counts.get(w.venue) ?? 0) + 1);
      }
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
      for (const [venue, n] of top) {
        found.push({ id: `xr-${venue}`, name: venue, url: "", source: "Crossref", detail: `${n} paper${n === 1 ? "" : "s"} on your topic in the last search` });
      }
    }
    // De-duplicate by name.
    const seen = new Set<string>();
    setResults(found.filter((f) => {
      const key = f.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 12));
    setSearching(false);
    if (found.length === 0) setNotice("No journals found for that search. Try the topic in broader words.");
  };

  const save = (j: FoundJournal) => {
    const list = project.journals ?? [];
    if (list.some((x) => x.name.toLowerCase() === j.name.toLowerCase())) { setNotice("That journal is already saved to this project."); return; }
    updateProject(project.id, { journals: [...list, { id: uid(), name: j.name, url: j.url, source: j.source }] });
    onProjectChange();
    setNotice(`Saved “${j.name}” to this project.`);
  };

  const remove = (id: string) => {
    updateProject(project.id, { journals: (project.journals ?? []).filter((j) => j.id !== id) });
    onProjectChange();
  };

  const venuesInRefs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of project.references) if (r.venue) counts.set(r.venue, (counts.get(r.venue) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [project.references]);

  return (
    <Card title="Journal &amp; Conference Finder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Find real journals for your paper: DOAJ (open-access journals), OpenAlex, and the journals that
        are already publishing on your topic. A DOAJ listing is a positive signal, not a guarantee — check
        every journal against the red flags below before you submit.
      </p>
      <div className="flex gap-2">
        <input className={inputCls + " flex-1"} value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void search(); }} placeholder="e.g. higher education, machine learning, public health" />
        <button type="button" className={btnPrimary} disabled={searching || !query.trim()} onClick={() => void search()}>
          {searching ? "Searching…" : "Search"}
        </button>
      </div>
      {notice && <p className="mt-3 text-xs text-slate-300">{notice}</p>}
      {results && (
        <ul className="mt-4 space-y-2">
          {results.map((j) => (
            <li key={j.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-sm font-semibold text-white">
                {j.url ? <a className="hover:text-accent hover:underline" href={j.url} target="_blank" rel="noreferrer">{j.name}</a> : j.name}
              </p>
              <p className="mt-1 text-xs text-slate-400">{j.source}{j.detail ? ` · ${j.detail}` : ""}</p>
              <button type="button" className={btnGhost + " mt-3"} onClick={() => save(j)}>Save to project</button>
            </li>
          ))}
          {results.length === 0 && <li className="text-xs text-slate-400">No journals found.</li>}
        </ul>
      )}

      {venuesInRefs.length > 0 && (
        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Journals already in your references</h4>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            {venuesInRefs.map(([v, n]) => <li key={v}>{v} — {n} paper{n === 1 ? "" : "s"}</li>)}
          </ul>
        </div>
      )}

      {(project.journals ?? []).length > 0 && (
        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Saved to this project</h4>
          <ul className="mt-3 space-y-2">
            {(project.journals ?? []).map((j) => (
              <li key={j.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
                <span>{j.url ? <a className="text-accent hover:underline" href={j.url} target="_blank" rel="noreferrer">{j.name}</a> : j.name} <span className="text-slate-500">({j.source})</span></span>
                <button type="button" className="shrink-0 text-rose-300 hover:text-rose-200" onClick={() => remove(j.id)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Predatory-journal red flags — check before you submit</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-400">
          {PREDATORY_FLAGS.map((f) => <li key={f}>{f}</li>)}
        </ul>
        <p className="mt-2 text-xs text-slate-400">
          Also check <a className="text-accent hover:underline" href="https://thinkchecksubmit.org/" target="_blank" rel="noreferrer">Think. Check. Submit.</a> before choosing a journal.
        </p>
      </div>
    </Card>
  );
}

/* ---------------- Module 22: Final Research Readiness Review ---------------- */

const STATUS_STYLE: Record<string, string> = {
  pass: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  partial: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  missing: "border-rose-400/30 bg-rose-400/10 text-rose-200",
};

export function ReadinessReview({ project }: { project: HubProject }) {
  const items = useMemo(() => readinessItems(project), [project]);
  const score = readinessScore(items);

  const downloadReport = () => {
    const lines = [
      `Research readiness review — ${project.title}`,
      `Date: ${new Date().toLocaleDateString()} · Completeness: ${score.passed}/${score.total} (${score.percent}%)`,
      "This is a completeness score, not a quality grade. A 100% here means every item is present — your supervisor still judges the quality.",
      "",
    ];
    for (const item of items) {
      lines.push(`[${item.status.toUpperCase()}] ${item.label} — ${item.detail} (Fix in: ${item.tab})`);
    }
    downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-readiness-review.txt`, lines.join("\n"), "text/plain");
  };

  return (
    <Card title="Final Research Readiness Review">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        A final checklist computed from what is actually in this project — nothing guessed. A 100% here
        means every item is present; your supervisor still judges the quality.
      </p>
      <div className="mb-4">
        <span className="flex justify-between text-sm text-slate-200">
          <span>Completeness</span>
          <span><strong className="text-white">{score.passed}/{score.total}</strong> ({score.percent}%)</span>
        </span>
        <span className="mt-2 block h-3 rounded bg-white/10"><span className="block h-3 rounded bg-accent" style={{ width: `${score.percent}%` }} /></span>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className={`rounded-xl border px-4 py-3 ${STATUS_STYLE[item.status]}`}>
            <p className="text-sm font-semibold">
              {item.status === "pass" ? "✓" : item.status === "partial" ? "◐" : "✗"} {item.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.detail}</p>
            <p className="mt-1 text-[11px] text-slate-400">Fix in: {item.tab}</p>
          </li>
        ))}
      </ul>
      <button type="button" className={btnGhost + " mt-4"} onClick={downloadReport}>Download report (.txt)</button>
    </Card>
  );
}
