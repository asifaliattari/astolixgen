/**
 * Shery ResearchHub AI — integrity & readiness library (Phase 5).
 * Pure functions. Everything here is computed from the student's own
 * project data — drafts, references and saved-paper abstracts. There is
 * NO fake AI detector and NO fake similarity score anywhere in this file.
 */

import type { HubProject, HubReference } from "./types";

/* ---------------- In-text citations ---------------- */

export type InTextCitation = { author: string; year: string; raw: string };

const CITATION_RE =
  /\(([A-Z][\w\-']+(?:\s+[A-Z][\w\-']+)?(?:\s+et al\.)?),?\s*(\d{4})[a-z]?\)/g;

export function extractInTextCitations(text: string): InTextCitation[] {
  const out: InTextCitation[] = [];
  for (const m of text.matchAll(CITATION_RE)) {
    out.push({ author: m[1].replace(/\s+et al\./, "").trim(), year: m[2], raw: m[0] });
  }
  return out;
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z\u00C0-\u024F0-9]+/g, " ").trim();
}

function citationMatchesReference(c: InTextCitation, r: HubReference): boolean {
  if (r.year && r.year !== c.year) return false;
  if (!r.year) return false;
  const surname = norm(c.author).split(" ").pop() ?? "";
  if (surname.length < 3) return false;
  return norm(r.authors).includes(surname);
}

export type CoverageResult = {
  totalCitations: number;
  citedButMissing: InTextCitation[];
  uncitedRefs: HubReference[];
};

export function citationCoverage(
  drafts: Record<string, string>,
  references: HubReference[],
): CoverageResult {
  const allText = Object.values(drafts).join("\n");
  const citations = extractInTextCitations(allText);
  const citedButMissing = citations.filter(
    (c) => !references.some((r) => citationMatchesReference(c, r)),
  );
  const uncitedRefs = references.filter(
    (r) => !citations.some((c) => citationMatchesReference(c, r)),
  );
  return { totalCitations: citations.length, citedButMissing, uncitedRefs };
}

/* ---------------- Overlap with saved papers' abstracts ---------------- */

/**
 * Finds draft sentences that share 8+ consecutive words with a saved
 * paper's abstract. That is the whole claim — it does not prove copying,
 * and it only covers the papers the student saved. The student judges
 * each match: a quote needs quotation marks and a citation; the rest needs
 * paraphrasing.
 */
export type OverlapMatch = {
  sentence: string;
  sourceTitle: string;
  sourceDoi?: string;
  matchedShingles: number;
};

const SHINGLE = 8;

function shingles(text: string): Map<string, number> {
  const words = norm(text).split(" ").filter(Boolean);
  const map = new Map<string, number>();
  for (let i = 0; i + SHINGLE <= words.length; i++) {
    const key = words.slice(i, i + SHINGLE).join(" ");
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

export function findOverlaps(
  draftText: string,
  abstracts: { title: string; doi?: string; abstract: string }[],
): OverlapMatch[] {
  const sources = abstracts
    .map((a) => ({ ...a, shingleMap: shingles(a.abstract) }))
    .filter((a) => a.shingleMap.size > 0);
  if (sources.length === 0) return [];
  const sentences = draftText
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => norm(s).split(" ").filter(Boolean).length >= SHINGLE);
  const matches: OverlapMatch[] = [];
  for (const sentence of sentences) {
    const sentenceShingles = shingles(sentence);
    let best: { sourceTitle: string; sourceDoi?: string; matched: number } | null = null;
    for (const src of sources) {
      let matched = 0;
      for (const key of sentenceShingles.keys()) if (src.shingleMap.has(key)) matched++;
      if (matched > 0 && (!best || matched > best.matched)) {
        best = { sourceTitle: src.title, sourceDoi: src.doi, matched };
      }
    }
    if (best) {
      matches.push({ sentence, sourceTitle: best.sourceTitle, sourceDoi: best.sourceDoi, matchedShingles: best.matched });
    }
  }
  return matches;
}

/* ---------------- Readiness review ---------------- */

export type ReadinessItem = {
  id: string;
  label: string;
  status: "pass" | "partial" | "missing";
  detail: string;
  tab: string;
};

export function readinessItems(project: HubProject): ReadinessItem[] {
  const items: ReadinessItem[] = [];
  const refs = project.references;
  const verified = refs.filter((r) => r.status === "verified").length;
  const withDoi = refs.filter((r) => r.doi).length;

  items.push({
    id: "topic",
    label: "Topic chosen",
    status: project.topic ? "pass" : "missing",
    detail: project.topic ? `“${project.topic}”` : "Pick a topic in the Discover tab (Topic Finder).",
    tab: "Discover",
  });
  items.push({
    id: "gap",
    label: "Research gap chosen",
    status: project.researchGap ? "pass" : "missing",
    detail: project.researchGap ?? "Choose a gap in the Review tab (Gap Finder).",
    tab: "Review",
  });
  items.push({
    id: "questions",
    label: "Research questions written",
    status: (project.researchQuestions ?? []).length > 0 ? "pass" : "missing",
    detail: `${project.researchQuestions?.length ?? 0} saved. Build them in Methods & Data.`,
    tab: "Methods & Data",
  });
  items.push({
    id: "hypotheses",
    label: "Hypotheses written",
    status: (project.hypotheses ?? []).length > 0 ? "pass" : "missing",
    detail: `${project.hypotheses?.length ?? 0} saved. Build them in Methods & Data.`,
    tab: "Methods & Data",
  });
  items.push({
    id: "methodology",
    label: "Methodology saved",
    status: project.methodology ? "pass" : "missing",
    detail: project.methodology
      ? `${project.methodology.approach ?? ""} · ${project.methodology.design ?? ""} · sample ${project.methodology.sampleSize ?? "not calculated"}.`
      : "Save a methodology in Methods & Data.",
    tab: "Methods & Data",
  });
  items.push({
    id: "references",
    label: "At least 5 references saved",
    status: refs.length >= 5 ? "pass" : refs.length > 0 ? "partial" : "missing",
    detail: `${refs.length} saved. Save papers from the Discover tab.`,
    tab: "Discover",
  });
  items.push({
    id: "verified",
    label: "References checked with the Citation Checker",
    status: withDoi > 0 && verified === withDoi ? "pass" : verified > 0 ? "partial" : "missing",
    detail:
      withDoi === 0
        ? "No saved reference has a DOI yet — add DOIs, then run the checker in Write & Cite."
        : `${verified} of ${withDoi} DOI references verified.`,
    tab: "Write & Cite",
  });
  items.push({
    id: "datasets",
    label: "At least 1 dataset saved",
    status: (project.datasets ?? []).length > 0 ? "pass" : "missing",
    detail: `${project.datasets?.length ?? 0} saved. Find one in Methods & Data (Dataset Finder).`,
    tab: "Methods & Data",
  });
  const totalWords = Object.values(project.writing ?? {}).reduce(
    (acc, t) => acc + t.split(/\s+/).filter(Boolean).length,
    0,
  );
  items.push({
    id: "drafts",
    label: "Drafts written (1,000+ words)",
    status: totalWords >= 1000 ? "pass" : totalWords > 0 ? "partial" : "missing",
    detail: `${totalWords.toLocaleString()} words across sections. Write in Write & Cite.`,
    tab: "Write & Cite",
  });
  const coverage = citationCoverage(project.writing ?? {}, refs);
  items.push({
    id: "coverage",
    label: "Every citation matches a reference, and every reference is cited",
    status:
      coverage.totalCitations === 0
        ? "missing"
        : coverage.citedButMissing.length === 0 && coverage.uncitedRefs.length === 0
          ? "pass"
          : "partial",
    detail:
      coverage.totalCitations === 0
        ? "No in-text citations found in the drafts yet."
        : `${coverage.citedButMissing.length} cited but missing from the list; ${coverage.uncitedRefs.length} in the list but never cited.`,
    tab: "Integrity & Readiness",
  });
  items.push({
    id: "integrity",
    label: "Integrity check run (coverage + overlap + AI-use declaration)",
    status: project.integrity?.checkedAt ? "pass" : "missing",
    detail: project.integrity?.checkedAt
      ? `Last run ${new Date(project.integrity.checkedAt).toLocaleDateString()}.`
      : "Run the integrity check in Integrity & Readiness.",
    tab: "Integrity & Readiness",
  });
  items.push({
    id: "similarity",
    label: "Similarity report recorded (if your institution requires one)",
    status: (project.similarityReports ?? []).length > 0 ? "pass" : "missing",
    detail:
      (project.similarityReports ?? []).length > 0
        ? `Latest: ${(project.similarityReports ?? [])[0].provider} ${(project.similarityReports ?? [])[0].percent}%.`
        : "Record a report in Integrity & Readiness — or skip this if your institution does not require one.",
    tab: "Integrity & Readiness",
  });
  if (project.thesis) {
    const done = project.thesis.milestones.filter((m) => m.done).length;
    const total = project.thesis.milestones.length;
    items.push({
      id: "thesis",
      label: "Thesis milestones",
      status: done === total ? "pass" : done > 0 ? "partial" : "missing",
      detail: `${done} of ${total} milestones done.`,
      tab: "Write & Cite",
    });
  }
  return items;
}

export function readinessScore(items: ReadinessItem[]): { passed: number; total: number; percent: number } {
  const passed = items.filter((i) => i.status === "pass").length;
  const total = items.length;
  return { passed, total, percent: total ? Math.round((passed / total) * 100) : 0 };
}
