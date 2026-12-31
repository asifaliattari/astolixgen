/**
 * Shery ResearchHub AI — literature search (Phase 1).
 *
 * Two free public academic databases, no keys required:
 * - Crossref (primary): always tried first. No key, generous public pool.
 * - OpenAlex (secondary): richer records (topics, open-access links), but
 *   its free budget is shared across everyone on this network's IP and can
 *   run out for the day (resets midnight UTC). When it is unavailable the
 *   tool says so plainly and shows Crossref results only — never fakes data.
 *
 * Every returned record is real. Nothing here is invented.
 */

export type WorkSource = "crossref" | "openalex";

export type LiteratureWork = {
  source: WorkSource;
  doi?: string;
  title: string;
  authors: string[]; // display names, e.g. "Ahmed, S."
  year?: number;
  venue?: string;
  citedBy: number;
  url?: string;
  openAlexId?: string;
  topics?: string[];
};

export type SearchOutcome = {
  works: LiteratureWork[];
  totalResults: number;
  sourcesUsed: WorkSource[];
  notices: string[];
};

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "into", "using", "based", "among", "between",
  "toward", "towards", "through", "study", "studies", "research", "analysis", "review",
  "approach", "case", "its", "their", "this", "that", "what", "when", "where",
  "how", "why", "new", "effect", "effects", "role", "impact", "within",
  "per", "via", "under", "over", "during", "before", "after", "about", "across",
  "students", "student", "learning", "education", "performance", "online", "system",
  "model", "data", "results", "paper",
  // Generic words that appear in almost every academic title and say
  // nothing about the topic itself.
  "higher", "university", "college", "school", "international", "national", "global",
  "american", "european", "world", "future", "development", "challenges", "issues",
]);

function cleanTitle(raw: unknown): string {
  return typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
}

function authorDisplay(given?: unknown, family?: unknown): string {
  const f = typeof family === "string" ? family.trim() : "";
  const g = typeof given === "string" ? given.trim() : "";
  if (!f && !g) return "";
  return g ? `${f}, ${g.charAt(0)}.` : f;
}

/* ---------------- Crossref ---------------- */

function normalizeCrossref(item: Record<string, unknown>): LiteratureWork | null {
  const title = Array.isArray(item.title) ? cleanTitle(item.title[0]) : "";
  if (!title) return null;
  const authors = Array.isArray(item.author)
    ? (item.author as Record<string, unknown>[])
        .map((a) => authorDisplay(a.given, a.family))
        .filter(Boolean)
        .slice(0, 6)
    : [];
  let year: number | undefined;
  const published = item.published as { "date-parts"?: unknown[][] } | undefined;
  const parts = published?.["date-parts"]?.[0];
  if (Array.isArray(parts) && typeof parts[0] === "number") year = parts[0];
  const doi = typeof item.DOI === "string" ? item.DOI : undefined;
  const venue = Array.isArray(item["container-title"]) ? cleanTitle(item["container-title"][0]) : undefined;
  return {
    source: "crossref",
    doi,
    title,
    authors,
    year,
    venue,
    citedBy: typeof item["is-referenced-by-count"] === "number" ? item["is-referenced-by-count"] : 0,
    url: doi ? `https://doi.org/${doi}` : typeof item.URL === "string" ? item.URL : undefined,
  };
}

async function searchCrossref(query: string, rows: number, fromYear: number | null): Promise<{ works: LiteratureWork[]; total: number }> {
  const params = new URLSearchParams({
    "query.bibliographic": query,
    rows: String(rows),
    select: "DOI,title,author,published,container-title,is-referenced-by-count,URL,type",
    // Polite pool: Crossref asks callers to identify themselves so it can
    // contact them if a client misbehaves. The site's public contact email
    // (already published on astolixgen.com) is used, and it avoids the
    // stricter anonymous rate limit.
    mailto: "astolixgen@gmail.com",
  });
  if (fromYear) params.set("filter", `from-pub-date:${fromYear}-01-01`);
  const res = await fetch(`https://api.crossref.org/works?${params.toString()}`);
  if (!res.ok) throw new Error(`Crossref did not answer (HTTP ${res.status}). Try again in a moment.`);
  const data = (await res.json()) as { message?: { items?: unknown[]; "total-results"?: number } };
  const items = Array.isArray(data.message?.items) ? data.message.items : [];
  const works = items
    .map((it) => (typeof it === "object" && it !== null ? normalizeCrossref(it as Record<string, unknown>) : null))
    .filter((w): w is LiteratureWork => w !== null);
  return { works, total: typeof data.message?.["total-results"] === "number" ? data.message["total-results"] : 0 };
}

/* ---------------- OpenAlex ---------------- */

export class OpenAlexUnavailable extends Error {}

function normalizeOpenAlex(item: Record<string, unknown>): LiteratureWork | null {
  const title = cleanTitle(item.title);
  if (!title) return null;
  const authorships = Array.isArray(item.authorships) ? item.authorships : [];
  const authors = authorships
    .map((a) => {
      const author = (a as Record<string, unknown>).author as Record<string, unknown> | undefined;
      return typeof author?.display_name === "string" ? author.display_name : "";
    })
    .filter(Boolean)
    .slice(0, 6);
  const doiRaw = typeof item.doi === "string" ? item.doi : undefined;
  const doi = doiRaw ? doiRaw.replace(/^https?:\/\/doi\.org\//i, "") : undefined;
  const location = item.primary_location as Record<string, unknown> | undefined;
  const topic = item.primary_topic as Record<string, unknown> | undefined;
  return {
    source: "openalex",
    doi,
    title,
    authors,
    year: typeof item.publication_year === "number" ? item.publication_year : undefined,
    citedBy: typeof item.cited_by_count === "number" ? item.cited_by_count : 0,
    url: typeof location?.landing_page_url === "string" ? location.landing_page_url : doi ? `https://doi.org/${doi}` : undefined,
    openAlexId: typeof item.id === "string" ? item.id : undefined,
    topics: typeof topic?.display_name === "string" ? [topic.display_name] : [],
  };
}

async function searchOpenAlex(query: string, rows: number): Promise<{ works: LiteratureWork[]; total: number }> {
  const params = new URLSearchParams({
    search: query,
    "per-page": String(rows),
    select: "id,doi,title,publication_year,authorships,cited_by_count,primary_location,primary_topic",
  });
  const res = await fetch(`https://api.openalex.org/works?${params.toString()}`);
  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string; results?: unknown[]; meta?: { count?: number } };
  if (!res.ok || typeof data.error === "string") {
    throw new OpenAlexUnavailable(
      data.error === "Rate limit exceeded"
        ? "OpenAlex is at its shared free daily limit right now (it resets at midnight UTC). Showing Crossref results only."
        : "OpenAlex did not answer. Showing Crossref results only.",
    );
  }
  const results = Array.isArray(data.results) ? data.results : [];
  const works = results
    .map((it) => (typeof it === "object" && it !== null ? normalizeOpenAlex(it as Record<string, unknown>) : null))
    .filter((w): w is LiteratureWork => w !== null);
  return { works, total: typeof data.meta?.count === "number" ? data.meta.count : 0 };
}

/* ---------------- Combined search ---------------- */

export async function searchLiterature(
  query: string,
  opts?: { rows?: number; fromYear?: number | null },
): Promise<SearchOutcome> {
  const q = query.trim();
  if (!q) throw new Error("Type a topic, title or keywords to search.");
  const rows = Math.min(Math.max(opts?.rows ?? 12, 1), 25);
  const fromYear = opts?.fromYear ?? null;
  const notices: string[] = [];
  const sourcesUsed: WorkSource[] = [];

  const cross = await searchCrossref(q, rows, fromYear);
  sourcesUsed.push("crossref");

  let openAlexWorks: LiteratureWork[] = [];
  try {
    const oa = await searchOpenAlex(q, rows);
    openAlexWorks = oa.works;
    if (oa.works.length > 0) sourcesUsed.push("openalex");
  } catch (e) {
    if (e instanceof OpenAlexUnavailable) notices.push(e.message);
    else notices.push("OpenAlex did not answer. Showing Crossref results only.");
  }

  // Merge, de-duplicated by DOI (OpenAlex record wins when both have it,
  // because it carries topics and open-access links).
  const byDoi = new Map<string, LiteratureWork>();
  const noDoi: LiteratureWork[] = [];
  for (const w of [...cross.works, ...openAlexWorks]) {
    if (w.doi) {
      const key = w.doi.toLowerCase();
      const existing = byDoi.get(key);
      if (!existing || (existing.source === "crossref" && w.source === "openalex")) byDoi.set(key, w);
    } else {
      noDoi.push(w);
    }
  }
  const works = [...byDoi.values(), ...noDoi].slice(0, rows);
  return { works, totalResults: cross.total, sourcesUsed, notices };
}

/* ---------------- Keyword & author analysis (from real titles) ---------------- */

export function keywordsFromText(text: string, limit = 8, exclude?: Set<string>): { word: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().split(/[^a-z\u00C0-\u024F]+/)) {
    const word = raw.trim();
    if (word.length < 3 || STOPWORDS.has(word) || exclude?.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
}

export function topKeywords(works: LiteratureWork[], limit = 8, exclude?: Set<string>): { word: string; count: number }[] {
  return keywordsFromText(works.map((w) => w.title).join(" "), limit, exclude);
}

export function titleKeywords(title: string, limit = 5): string[] {
  return keywordsFromText(title, limit).map((k) => k.word);
}

export function topAuthors(works: LiteratureWork[], limit = 5): { name: string; papers: number; citations: number }[] {
  const map = new Map<string, { papers: number; citations: number }>();
  for (const w of works) {
    for (const a of w.authors) {
      const entry = map.get(a) ?? { papers: 0, citations: 0 };
      entry.papers += 1;
      entry.citations += w.citedBy;
      map.set(a, entry);
    }
  }
  return [...map.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.papers - a.papers || b.citations - a.citations)
    .slice(0, limit);
}

/* ---------------- Topic Finder: suggestions derived from retrieved works ---------------- */

export type TopicSuggestion = {
  id: string;
  title: string;
  angle: string;
  basis: string;
  evidence: { title: string; year?: number; citedBy: number; doi?: string }[];
};

function shortTitle(title: string, max = 80): string {
  return title.length > max ? `${title.slice(0, max - 1).trim()}…` : title;
}

function evidenceOf(works: LiteratureWork[], n = 3): TopicSuggestion["evidence"] {
  return works.slice(0, n).map((w) => ({ title: shortTitle(w.title), year: w.year, citedBy: w.citedBy, doi: w.doi }));
}

export function deriveTopics(args: {
  works: LiteratureWork[];
  discipline: string;
  level: string;
  /** The student's own interest, in their own words — used for the
   * review-style suggestion, which is simply their interest stated as a
   * question. Never invented wording. */
  query: string;
}): TopicSuggestion[] {
  const { works, discipline, level, query } = args;
  if (works.length === 0) return [];
  const withCitations = [...works].sort((a, b) => b.citedBy - a.citedBy);
  const topCited = withCitations[0];
  const recent = [...works].filter((w) => typeof w.year === "number").sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const suggestions: TopicSuggestion[] = [];

  // 1. Follow up the most-cited paper.
  if (topCited && topCited.citedBy > 0) {
    suggestions.push({
      id: "follow-up",
      title: `A follow-up to “${shortTitle(topCited.title, 70)}” — what has changed since ${topCited.year ?? "it was published"}?`,
      angle: "Follow-up study",
      basis: `Most-cited paper in your results (${topCited.citedBy} citations). A follow-up tests whether its findings still hold today.`,
      evidence: evidenceOf([topCited, ...recent.filter((w) => w !== topCited)], 3),
    });
  }

  // 2. Compare the two most-cited papers.
  if (withCitations.length >= 2 && withCitations[1].citedBy > 0) {
    const [a, b] = withCitations;
    suggestions.push({
      id: "comparison",
      title: `Comparing “${shortTitle(a.title, 45)}” with “${shortTitle(b.title, 45)}” — where they agree and where they disagree`,
      angle: "Comparison study",
      basis: `Two influential papers in your results (${a.citedBy} and ${b.citedBy} citations). Comparing them is a standard way to find what is still unsettled.`,
      evidence: evidenceOf([a, b, ...recent.filter((w) => w !== a && w !== b)], 3),
    });
  }

  // 3. Replicate the newest finding in a new setting.
  const newest = recent[0];
  if (newest && typeof newest.year === "number") {
    suggestions.push({
      id: "replication",
      title: `Replicating “${shortTitle(newest.title, 70)}” in a new setting (${discipline})`,
      angle: "Replication in a new context",
      basis: `Newest paper in your results (${newest.year}). Testing a fresh finding with ${level.toLowerCase()} students in a new setting is a defensible topic — check that nobody has already done this exact replication.`,
      evidence: evidenceOf(recent, 3),
    });
  }

  // 4. A review of the student's own interest — stated in their own words.
  const interestPhrase = query.trim().replace(/\s+/g, " ").slice(0, 70);
  if (interestPhrase) {
    suggestions.push({
      id: "review",
      title: `What we know — and do not know — about ${interestPhrase}`,
      angle: "Review / gap-spotting",
      basis: `${works.length} papers retrieved for your interest; the most-cited has ${topCited?.citedBy ?? 0} citations. A structured review is the honest first step before the Gap Finder in Phase 2.`,
      evidence: evidenceOf(withCitations, 3),
    });
  }

  return suggestions.slice(0, 4);
}

/* ---------------- Phase 2: paper details & abstract signals ---------------- */

/**
 * Full-record lookup for one paper, by DOI.
 * Semantic Scholar first (abstracts, fields of study, citation counts —
 * no key needed). OpenAlex second (its free shared budget may be
 * exhausted for the day). If neither answers, the paper is reported as
 * unavailable — never faked.
 */
export type PaperDetails = {
  doi?: string;
  abstract?: string;
  fieldsOfStudy?: string[];
  citationCount?: number;
  openAccessUrl?: string;
  unavailableReason?: string;
};

const detailsCache = new Map<string, Promise<PaperDetails>>();

function reconstructAbstract(index: unknown): string | undefined {
  if (typeof index !== "object" || index === null) return undefined;
  const positions: [number, string][] = [];
  for (const [word, pos] of Object.entries(index as Record<string, unknown>)) {
    if (!Array.isArray(pos)) continue;
    for (const p of pos) {
      if (typeof p === "number") positions.push([p, word]);
    }
  }
  if (positions.length === 0) return undefined;
  return positions.sort((a, b) => a[0] - b[0]).map(([, w]) => w).join(" ");
}

async function fetchFromSemanticScholar(doi: string): Promise<PaperDetails | null> {
  try {
    const res = await fetch(
      `https://api.semanticscholar.org/graph/v1/paper/DOI:${encodeURIComponent(doi)}?fields=title,abstract,year,authors,venue,citationCount,fieldsOfStudy,openAccessPdf`,
    );
    if (!res.ok) return null;
    const d = (await res.json()) as {
      abstract?: unknown; fieldsOfStudy?: unknown; citationCount?: unknown;
      openAccessPdf?: { url?: unknown };
    };
    if (typeof d.abstract !== "string" || !d.abstract.trim()) return null;
    return {
      doi,
      abstract: d.abstract,
      fieldsOfStudy: Array.isArray(d.fieldsOfStudy) ? d.fieldsOfStudy.filter((f): f is string => typeof f === "string") : [],
      citationCount: typeof d.citationCount === "number" ? d.citationCount : undefined,
      openAccessUrl: typeof d.openAccessPdf?.url === "string" ? d.openAccessPdf.url : undefined,
    };
  } catch {
    return null;
  }
}

async function fetchFromOpenAlex(doi: string): Promise<PaperDetails | null> {
  try {
    const res = await fetch(
      `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(doi)}?select=id,doi,title,publication_year,cited_by_count,primary_location,abstract_inverted_index`,
    );
    if (!res.ok) return null;
    const d = (await res.json()) as { abstract_inverted_index?: unknown; cited_by_count?: unknown; primary_location?: { landing_page_url?: unknown } };
    const abstract = reconstructAbstract(d.abstract_inverted_index);
    if (!abstract) return null;
    return {
      doi,
      abstract,
      fieldsOfStudy: [],
      citationCount: typeof d.cited_by_count === "number" ? d.cited_by_count : undefined,
      openAccessUrl: typeof d.primary_location?.landing_page_url === "string" ? d.primary_location.landing_page_url : undefined,
    };
  } catch {
    return null;
  }
}

export function fetchPaperDetails(doi: string): Promise<PaperDetails> {
  const key = doi.toLowerCase();
  const existing = detailsCache.get(key);
  if (existing) return existing;
  const promise = (async (): Promise<PaperDetails> => {
    const fromS2 = await fetchFromSemanticScholar(doi);
    if (fromS2) return fromS2;
    const fromOA = await fetchFromOpenAlex(doi);
    if (fromOA) return fromOA;
    return {
      doi,
      unavailableReason:
        "Details are not available for this paper right now — neither database answered for its DOI. Its title, authors and year below are still real; only the abstract analysis is missing.",
    };
  })();
  detailsCache.set(key, promise);
  return promise;
}

/* ----- Signals read out of a real abstract (keyword matching, labelled as such) ----- */

export type AbstractSignals = {
  methods: string[];
  populations: string[];
  sampleSize?: number;
  limitationSentences: string[];
};

const METHOD_TERMS: [string, RegExp][] = [
  ["Survey / questionnaire", /\b(survey|questionnaire)s?\b/i],
  ["Interviews", /\binterviews?\b/i],
  ["Focus group", /focus groups?/i],
  ["Experiment", /\bexperiments?\b|\bexperimental\b/i],
  ["Randomised controlled trial", /randomi[sz]ed controlled trial/i],
  ["Quasi-experimental", /quasi-experimental/i],
  ["Case study", /case stud(y|ies)/i],
  ["Observation", /\bobservations?\b|\bobservational\b/i],
  ["Mixed methods", /mixed[- ]methods/i],
  ["Quantitative", /\bquantitative\b/i],
  ["Qualitative", /\bqualitative\b/i],
  ["Systematic review", /systematic review/i],
  ["Meta-analysis", /meta-analysis/i],
  ["Longitudinal", /\blongitudinal\b/i],
  ["Cross-sectional", /cross-sectional/i],
];

const POPULATION_TERMS: [string, RegExp][] = [
  ["University students", /university students?/i],
  ["School students", /(school|secondary|primary) students?/i],
  ["Students (general)", /\bstudents?\b/i],
  ["Teachers", /\bteachers?\b/i],
  ["Patients", /\bpatients?\b/i],
  ["Children", /\bchildren\b/i],
  ["Adolescents", /\badolescents?\b/i],
  ["Adults", /\badults?\b/i],
  ["Women", /\bwomen\b/i],
  ["Nurses", /\bnurses?\b/i],
  ["Doctors / physicians", /\b(doctor|physician)s?\b/i],
  ["Parents", /\bparents?\b/i],
];

const LIMITATION_MARKERS = [
  "limitation", "limited", "limiting", "future research", "further research",
  "future work", "future studies", "small sample", "generalizab", "shortcoming", "weakness",
];

export function extractSignals(abstract: string): AbstractSignals {
  const sentences = abstract
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  const methods = METHOD_TERMS.filter(([, re]) => re.test(abstract)).map(([label]) => label);
  const populations = POPULATION_TERMS.filter(([, re]) => re.test(abstract)).map(([label]) => label);
  const sampleMatch = abstract.match(/\bn\s*=\s*(\d{1,7})\b/i);
  const sampleSize = sampleMatch ? Number(sampleMatch[1]) : undefined;
  const limitationSentences = sentences
    .filter((s) => LIMITATION_MARKERS.some((m) => s.toLowerCase().includes(m)))
    .slice(0, 3);
  return { methods, populations, sampleSize, limitationSentences };
}

/* ----- Candidate gaps: computed observations, always labelled "candidate" ----- */

export type AnalysedPaper = {
  work: LiteratureWork;
  details?: PaperDetails;
  signals?: AbstractSignals;
};

export type CandidateGap = { id: string; title: string; basis: string };

export function candidateGaps(papers: AnalysedPaper[]): CandidateGap[] {
  const gaps: CandidateGap[] = [];
  const n = papers.length;
  if (n < 2) return gaps;
  const withSignals = papers.filter((p) => p.signals);

  // Method gap: at least 2 papers with a detected method, all the same one.
  const withMethods = withSignals.filter((p) => (p.signals?.methods.length ?? 0) > 0);
  const allMethods = new Set(withMethods.flatMap((p) => p.signals?.methods ?? []));
  if (withMethods.length >= 2 && allMethods.size === 1) {
    const only = [...allMethods][0];
    gaps.push({
      id: "method",
      title: `Every paper with a detected method used ${only.toLowerCase()}`,
      basis: `In this set of ${n} papers, no other method appears. A different method (for example an experiment or interviews) could be your gap — verify with a wider search before choosing.`,
    });
  }

  // Population gap: at least 2 papers with a detected SPECIFIC population,
  // all the same one. The generic "Students (general)" catch-all is excluded
  // — in education papers it is true of almost everything and proves nothing.
  const SPECIFIC = (x: string) => x !== "Students (general)";
  const withPops = withSignals.filter((p) => (p.signals?.populations ?? []).some(SPECIFIC));
  const allPops = new Set(withPops.flatMap((p) => (p.signals?.populations ?? []).filter(SPECIFIC)));
  if (withPops.length >= 2 && allPops.size === 1) {
    const only = [...allPops][0];
    gaps.push({
      id: "population",
      title: `Every paper studies ${only.toLowerCase()}`,
      basis: `No other group appears in this set of ${n} papers. Studying a different group could be your gap — verify with a wider search before choosing.`,
    });
  }

  // Recency gap: the newest paper is old.
  const years = papers.map((p) => p.work.year).filter((y): y is number => typeof y === "number");
  const newest = years.length ? Math.max(...years) : undefined;
  const thisYear = new Date().getFullYear();
  if (typeof newest === "number" && thisYear - newest >= 3) {
    gaps.push({
      id: "recency",
      title: `The newest paper in your set is from ${newest}`,
      basis: `Nothing in this set is newer than ${newest}. The field may have moved on — run a fresh search in the Discover tab to check what has appeared since.`,
    });
  }

  // Sample-size gap: all detected samples are small.
  const sizes = withSignals.map((p) => p.signals?.sampleSize).filter((s): s is number => typeof s === "number");
  if (sizes.length >= 2) {
    const max = Math.max(...sizes);
    if (max < 200) {
      gaps.push({
        id: "sample",
        title: `Samples in this set are small (largest n = ${max})`,
        basis: `A larger-sample study could be your gap — but first check whether bigger studies exist outside this small set.`,
      });
    }
  }

  return gaps;
}

export function groupByField(papers: AnalysedPaper[]): { field: string; papers: AnalysedPaper[] }[] {
  const groups = new Map<string, AnalysedPaper[]>();
  for (const p of papers) {
    // Field of study first; the journal/venue second (papers in one venue
    // usually share a theme); "Other fields" only when neither exists.
    const field = p.details?.fieldsOfStudy?.[0] ?? p.work.venue ?? "Other fields";
    const list = groups.get(field) ?? [];
    list.push(p);
    groups.set(field, list);
  }
  return [...groups.entries()]
    .map(([field, list]) => ({ field, papers: list }))
    .sort((a, b) => b.papers.length - a.papers.length);
}
