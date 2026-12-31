"use client";

import { useState } from "react";
import { Card, btnPrimary, btnGhost, inputCls } from "@/components/career/ui";
import { updateProject } from "@/lib/researchhub/store";
import type { HubProject } from "@/lib/researchhub/types";
import { uid } from "@/lib/researchhub/types";
import {
  deriveTopics,
  searchLiterature,
  titleKeywords,
  topAuthors,
  type LiteratureWork,
  type SearchOutcome,
  type TopicSuggestion,
} from "@/lib/researchhub/literature";

/* ---------------- Literature Search ---------------- */

export function LiteratureSearch({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [query, setQuery] = useState("");
  const [fromYear, setFromYear] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null);
  const [authorFilter, setAuthorFilter] = useState<string | null>(null);
  const [similarLabel, setSimilarLabel] = useState("");
  const [notice, setNotice] = useState("");

  const run = async (q: string, label = "") => {
    setLoading(true);
    setError("");
    setNotice("");
    setSimilarLabel(label);
    try {
      const result = await searchLiterature(q, {
        rows: 12,
        fromYear: fromYear === "all" ? null : Number(fromYear),
      });
      setOutcome(result);
      setAuthorFilter(null);
      if (result.works.length === 0) setNotice("No records found for that search. Try fewer or different keywords.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The search failed. Try again in a moment.");
      setOutcome(null);
    } finally {
      setLoading(false);
    }
  };

  const saveWork = (w: LiteratureWork) => {
    const authors = w.authors.slice(0, 3).join("; ") + (w.authors.length > 3 ? " et al." : "");
    updateProject(project.id, {
      references: [
        ...project.references,
        {
          id: uid(),
          authors: authors || "Unknown author",
          year: w.year ? String(w.year) : "",
          title: w.title,
          venue: w.venue,
          doi: w.doi,
          url: w.url,
          status: "verified",
          note: `Found in ${w.source === "crossref" ? "Crossref" : "OpenAlex"} — real record.`,
        },
      ],
    });
    onProjectChange();
    setNotice(`Saved “${w.title.slice(0, 60)}${w.title.length > 60 ? "…" : ""}” to your project as verified.`);
  };

  const visible = outcome
    ? authorFilter
      ? outcome.works.filter((w) => w.authors.includes(authorFilter))
      : outcome.works
    : [];

  return (
    <Card title="Global Academic Literature Search">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Search real published papers in Crossref and OpenAlex. Every result is a real record with a
        real DOI and link — nothing is invented. Save a paper to your project and it is stored as a
        verified reference.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          className={inputCls}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. at-risk students higher education"
          aria-label="Search academic literature"
        />
        <select className={inputCls + " sm:w-44"} value={fromYear} onChange={(e) => setFromYear(e.target.value)} aria-label="Published since">
          <option value="all">Any year</option>
          <option value="2020">Since 2020</option>
          <option value="2023">Since 2023</option>
        </select>
        <button type="submit" className={btnPrimary} disabled={loading}>{loading ? "Searching…" : "Search"}</button>
      </form>

      {error && <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-slate-200">{notice}</p>}

      {outcome && (
        <div className="mt-5 space-y-5">
          {outcome.notices.map((n) => (
            <p key={n} className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{n}</p>
          ))}
          <p className="text-xs text-slate-500">
            {outcome.totalResults.toLocaleString()} records match in Crossref · showing {outcome.works.length} best results
            {similarLabel ? ` · similar to: ${similarLabel}` : ""}
            {authorFilter ? ` · author: ${authorFilter} ` : ""}
            {authorFilter && (
              <button type="button" className="ml-2 text-accent hover:underline" onClick={() => setAuthorFilter(null)}>Show all</button>
            )}
            {" · Sources: "}{outcome.sourcesUsed.join(", ")}
          </p>

          {topAuthors(outcome.works).length > 0 && !authorFilter && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Top authors in these results</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {topAuthors(outcome.works).map((a) => (
                  <button key={a.name} type="button" className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-accent/50 hover:text-accent" onClick={() => setAuthorFilter(a.name)}>
                    {a.name} · {a.papers} paper{a.papers > 1 ? "s" : ""}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ul className="space-y-4">
            {visible.map((w, i) => (
              <li key={`${w.doi ?? w.title}-${i}`} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <p className="text-sm font-semibold leading-snug text-white">
                  {w.url ? (
                    <a href={w.url} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">{w.title}</a>
                  ) : (
                    w.title
                  )}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {w.authors.join("; ") || "Unknown author"}{w.year ? ` (${w.year})` : ""}{w.venue ? ` · ${w.venue}` : ""}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {w.citedBy > 0 ? `${w.citedBy.toLocaleString()} citations · ` : ""}
                  {w.doi ? `DOI: ${w.doi} · ` : ""}Source: {w.source === "crossref" ? "Crossref" : "OpenAlex"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} onClick={() => saveWork(w)}>Save to project</button>
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={() => void run(titleKeywords(w.title, 4).join(" "), `“${w.title.slice(0, 50)}${w.title.length > 50 ? "…" : ""}”`)}
                  >
                    More like this
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {visible.length === 0 && (
            <p className="text-sm text-slate-400">No papers match that author in these results.</p>
          )}
        </div>
      )}
    </Card>
  );
}

/* ---------------- Topic Finder ---------------- */

export function TopicFinder({ project, onProjectChange }: { project: HubProject; onProjectChange: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<TopicSuggestion[] | null>(null);
  const [notice, setNotice] = useState("");

  const find = async () => {
    if (!project.interest.trim()) {
      setError("Write your research interest in the Overview tab first — the Topic Finder works from your own words.");
      return;
    }
    setLoading(true);
    setError("");
    setNotice("");
    setSuggestions(null);
    try {
      const result = await searchLiterature(project.interest, { rows: 25, fromYear: 2019 });
      const derived = deriveTopics({ works: result.works, discipline: project.discipline, level: project.level, query: project.interest });
      setSuggestions(derived);
      if (derived.length === 0) {
        setNotice("The search returned too little to build topics from. Try a narrower interest, or add more detail in the Overview tab.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The topic search failed. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const choose = (s: TopicSuggestion) => {
    updateProject(project.id, { topic: s.title });
    onProjectChange();
    setNotice(`Topic saved to this project: “${s.title.slice(0, 80)}${s.title.length > 80 ? "…" : ""}”`);
  };

  const clearTopic = () => {
    updateProject(project.id, { topic: undefined });
    onProjectChange();
    setNotice("Topic cleared.");
  };

  return (
    <Card title="AI Research Topic Finder">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        Topics are built from the real papers the search retrieves — the most-cited work, the newest
        work, and your own interest in your own words. Each suggestion shows the papers it is based
        on, so you can check the evidence before choosing. Nothing is invented.
      </p>
      <p className="mb-4 text-sm text-slate-300">
        <span className="text-slate-500">Your interest: </span>
        {project.interest || <span className="text-slate-500">not written yet — add it in the Overview tab.</span>}
        <span className="text-slate-500"> · {project.discipline} · {project.level}</span>
      </p>

      {project.topic && (
        <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          ✓ Chosen topic: {project.topic}{" "}
          <button type="button" className="ml-2 underline hover:text-white" onClick={clearTopic}>Clear</button>
        </p>
      )}

      <button type="button" className={btnPrimary} disabled={loading || !project.interest.trim()} onClick={() => void find()}>
        {loading ? "Searching real literature…" : "Find topics from real literature"}
      </button>

      {error && <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-slate-200">{notice}</p>}

      {suggestions && suggestions.length > 0 && (
        <div className="mt-5 space-y-4">
          {suggestions.map((s) => (
            <article key={s.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                {s.title}
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-slate-400">{s.angle}</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{s.basis}</p>
              <p className="mt-2 text-xs text-slate-500">Based on:</p>
              <ul className="mt-1 space-y-1">
                {s.evidence.map((ev, i) => (
                  <li key={i} className="text-xs leading-relaxed text-slate-400">
                    — {ev.title}{ev.year ? ` (${ev.year})` : ""}{ev.citedBy > 0 ? ` · ${ev.citedBy} citations` : ""}
                    {ev.doi ? (
                      <> · <a className="text-accent hover:underline" href={`https://doi.org/${ev.doi}`} target="_blank" rel="noreferrer">DOI</a></>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => choose(s)}
                  disabled={project.topic === s.title}
                >
                  {project.topic === s.title ? "✓ Your chosen topic" : "Use this topic"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}
