/**
 * Shery ResearchHub AI — citation library (Phase 4).
 *
 * Citation Checker: paste a reference list, get one of four honest
 * verdicts per reference — Verified / Mismatch / Not found / Could not
 * check — from live Crossref lookups (OpenAlex as fallback). Nothing is
 * guessed: "Not found" means the database has no such record, and the
 * limits are stated next to the result.
 *
 * Citation Manager: deterministic APA 7th, BibTeX and RIS exports from
 * the project's stored reference fields.
 */

import type { HubReference } from "./types";

/* ---------------- Parsing ---------------- */

export type ParsedReference = {
  raw: string;
  doi?: string;
  year?: number;
  firstAuthor?: string;
  title?: string;
};

const DOI_RE = /10\.\d{4,9}\/[^\s,;\]]+/i;

export function parseReference(line: string): ParsedReference {
  const raw = line.trim();
  const out: ParsedReference = { raw };
  const doiMatch = raw.match(DOI_RE);
  if (doiMatch) out.doi = doiMatch[0].replace(/[.,;)]+$/, "");
  const yearMatch = raw.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) out.year = Number(yearMatch[0]);

  // First author = surname before the year (or before the first "(").
  const beforeYear = yearMatch ? raw.slice(0, yearMatch.index ?? 0) : raw.split("(")[0];
  const cleaned = beforeYear.replace(/^\s*(\[\d+\]|\d+[.)])\s*/, "").trim();
  const surname = cleaned.split(/,|\(/)[0].trim();
  if (surname && surname.length >= 2 && !/^\d+$/.test(surname)) {
    // Keep up to two words (e.g. "Von Hippel").
    out.firstAuthor = surname.split(/\s+/).slice(0, 2).join(" ");
  }

  // Title = text after the year, up to the next sentence boundary.
  let after = yearMatch ? raw.slice((yearMatch.index ?? 0) + yearMatch[0].length) : raw.slice(cleaned.length);
  after = after.replace(/^[\s).:–-]+/, "").replace(/https?:\/\/doi\.org\/\S+/gi, "").replace(/doi:\s*\S+/gi, "").trim();
  const end = after.search(/\.\s+[A-Z]/);
  const title = (end > 0 ? after.slice(0, end) : after).replace(/\.$/, "").trim();
  if (title.length >= 5) out.title = title.slice(0, 240);
  return out;
}

/* ---------------- Title similarity (word-set Jaccard) ---------------- */

const TITLE_STOP = new Set([
  "the", "and", "for", "with", "from", "into", "using", "based", "among", "between",
  "study", "studies", "research", "analysis", "review", "approach", "case", "its",
  "their", "this", "that", "what", "when", "where", "how", "why", "new", "effect",
  "effects", "role", "impact", "within", "per", "via", "under", "over", "during",
  "before", "after", "about", "across", "students", "student", "learning", "education",
  "performance", "online", "system", "model", "data", "results", "paper", "into", "for",
]);

function titleWords(t: string): Set<string> {
  const words = new Set<string>();
  for (const raw of t.toLowerCase().split(/[^a-z\u00C0-\u024F]+/)) {
    if (raw.length >= 3 && !TITLE_STOP.has(raw)) words.add(raw);
  }
  return words;
}

export function titleSimilarity(a: string, b: string): number {
  const wa = titleWords(a);
  const wb = titleWords(b);
  if (wa.size === 0 || wb.size === 0) return 0;
  let inter = 0;
  for (const w of wa) if (wb.has(w)) inter++;
  return inter / (wa.size + wb.size - inter);
}

function normName(s: string): string {
  return s.toLowerCase().replace(/[^a-z\u00C0-\u024F]+/g, " ").trim();
}

/* ---------------- Live checking ---------------- */

export type Verdict = "verified" | "mismatch" | "not-found" | "could-not-check";

export type CheckedReference = {
  ref: ParsedReference;
  verdict: Verdict;
  found?: { title: string; authors: string; year?: number; venue?: string; doi?: string; url?: string };
  differences: string[];
  note?: string;
};

type CrossrefWork = {
  message?: {
    DOI?: string;
    title?: string[];
    author?: { given?: string; family?: string }[];
    "container-title"?: string[];
    published?: { "date-parts"?: number[][] };
    "published-print"?: { "date-parts"?: number[][] };
    "published-online"?: { "date-parts"?: number[][] };
    created?: { "date-parts"?: number[][] };
    URL?: string;
  };
};

function workToFound(msg: NonNullable<CrossrefWork["message"]>): NonNullable<CheckedReference["found"]> {
  const year =
    msg["published-print"]?.["date-parts"]?.[0]?.[0] ??
    msg["published-online"]?.["date-parts"]?.[0]?.[0] ??
    msg.published?.["date-parts"]?.[0]?.[0] ??
    msg.created?.["date-parts"]?.[0]?.[0];
  const authors = (msg.author ?? [])
    .map((a) => [a.given, a.family].filter(Boolean).join(" "))
    .filter(Boolean)
    .join("; ");
  return {
    title: msg.title?.[0] ?? "",
    authors,
    year,
    venue: msg["container-title"]?.[0],
    doi: msg.DOI,
    url: msg.URL ?? (msg.DOI ? `https://doi.org/${msg.DOI}` : undefined),
  };
}

function compareFields(ref: ParsedReference, found: NonNullable<CheckedReference["found"]>): { verdict: Verdict; differences: string[] } {
  const differences: string[] = [];
  const sim = ref.title && found.title ? titleSimilarity(ref.title, found.title) : 0;
  const titleOk = !ref.title || sim >= 0.6;
  if (ref.title && !titleOk) {
    differences.push(`Title differs (similarity ${Math.round(sim * 100)}%) — the record's title is “${found.title.slice(0, 120)}”.`);
  }
  let authorOk = true;
  if (ref.firstAuthor) {
    const surname = normName(ref.firstAuthor).split(" ").pop() ?? "";
    const foundAuthors = normName(found.authors);
    authorOk = surname.length >= 3 && foundAuthors.includes(surname);
    if (!authorOk) differences.push(`First author differs — your reference says “${ref.firstAuthor}”; the record lists “${found.authors.split(";")[0] || "unknown"}”.`);
  }
  let yearOk = true;
  if (ref.year && found.year) {
    yearOk = ref.year === found.year;
    if (!yearOk) differences.push(`Year differs — your reference says ${ref.year}; the record says ${found.year}.`);
  }
  if (!ref.title && !ref.firstAuthor && !ref.year) {
    return { verdict: "could-not-check", differences: ["Too little was parsed from this line to compare it. Check the line's format."] };
  }
  const verified = titleOk && authorOk && yearOk && (sim >= 0.6 || authorOk);
  return { verdict: verified ? "verified" : "mismatch", differences };
}

async function fetchCrossrefByDoi(doi: string): Promise<CrossrefWork | "not-found" | "error"> {
  try {
    const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}?mailto=astolixgen@gmail.com`);
    if (res.status === 404) return "not-found";
    if (!res.ok) return "error";
    return (await res.json()) as CrossrefWork;
  } catch {
    return "error";
  }
}

async function searchCrossrefByTitle(title: string): Promise<CrossrefWork["message"] | null> {
  try {
    const params = new URLSearchParams({
      "query.bibliographic": title,
      rows: "3",
      select: "DOI,title,author,published,container-title,URL",
      mailto: "astolixgen@gmail.com",
    });
    const res = await fetch(`https://api.crossref.org/works?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { message?: { items?: CrossrefWork["message"][] } };
    return data.message?.items?.[0] ?? null;
  } catch {
    return null;
  }
}

async function searchOpenAlexByTitle(title: string): Promise<CrossrefWork["message"] | null> {
  try {
    const params = new URLSearchParams({ search: title, per_page: "1", select: "id,doi,title,publication_year,authorships,primary_location" });
    const res = await fetch(`https://api.openalex.org/works?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      results?: {
        doi?: string; title?: string; publication_year?: number;
        authorships?: { author?: { display_name?: string } }[];
        primary_location?: { source?: { display_name?: string } };
      }[];
    };
    const r = data.results?.[0];
    if (!r) return null;
    const authors = (r.authorships ?? [])
      .map((a) => a.author?.display_name)
      .filter((n): n is string => typeof n === "string")
      .map((n) => {
        const parts = n.split(" ");
        return { given: parts.slice(0, -1).join(" "), family: parts[parts.length - 1] };
      });
    return {
      DOI: r.doi?.replace(/^https:\/\/doi\.org\//, ""),
      title: r.title ? [r.title] : [],
      author: authors,
      "container-title": r.primary_location?.source?.display_name ? [r.primary_location.source.display_name] : [],
      published: { "date-parts": r.publication_year ? [[r.publication_year]] : [] },
    };
  } catch {
    return null;
  }
}

export async function checkReference(ref: ParsedReference): Promise<CheckedReference> {
  // Path 1: DOI present — look the record up directly.
  if (ref.doi) {
    const result = await fetchCrossrefByDoi(ref.doi);
    if (result === "not-found") {
      return { ref, verdict: "not-found", differences: [], note: "No record exists for this DOI in Crossref — this reference looks invented or mistyped. Search by hand before deleting." };
    }
    if (result === "error" || !result.message) {
      return { ref, verdict: "could-not-check", differences: [], note: "Crossref did not answer for this DOI. Try again in a moment." };
    }
    const found = workToFound(result.message);
    const { verdict, differences } = compareFields(ref, found);
    return { ref, verdict, found, differences };
  }

  // Path 2: no DOI — search by title, Crossref first, OpenAlex second.
  if (!ref.title) {
    return { ref, verdict: "could-not-check", differences: [], note: "No DOI and no title could be read from this line. Check the line's format." };
  }
  const hit = await searchCrossrefByTitle(ref.title);
  if (hit) {
    const found = workToFound(hit);
    const { verdict, differences } = compareFields(ref, found);
    return { ref, verdict, found, differences };
  }
  const fallback = await searchOpenAlexByTitle(ref.title);
  if (fallback) {
    const found = workToFound(fallback);
    const { verdict, differences } = compareFields(ref, found);
    return { ref, verdict, found, differences, note: "Matched through OpenAlex (Crossref had no match for this title)." };
  }
  return { ref, verdict: "not-found", differences: [], note: "No matching paper was found by title in Crossref or OpenAlex. It may be a book, a very new paper or a journal outside these databases — search by hand before deleting." };
}

/** Check a list with at most 3 requests in flight, keeping the original order. */
export async function checkReferences(
  refs: ParsedReference[],
  onProgress?: (done: number, total: number) => void,
): Promise<CheckedReference[]> {
  const out: CheckedReference[] = new Array(refs.length);
  let next = 0;
  let done = 0;
  const worker = async () => {
    for (;;) {
      const i = next++;
      if (i >= refs.length) return;
      out[i] = await checkReference(refs[i]);
      done++;
      onProgress?.(done, refs.length);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return out;
}

/* ---------------- Formatting: APA 7th, BibTeX, RIS ---------------- */

function apaAuthorList(authors: string): string {
  const names = authors.split(";").map((a) => a.trim()).filter(Boolean);
  const formatted = names.map((n) => {
    // Stored form is "Family, Given" — keep the family name first.
    if (n.includes(",")) {
      const [family, ...givenParts] = n.split(",");
      const given = givenParts.join(" ").trim();
      const initials = given.split(/\s+/).filter(Boolean).map((p) => `${p[0]}.`).join(" ");
      return initials ? `${family.trim()}, ${initials}` : family.trim();
    }
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return n;
    const family = parts[parts.length - 1];
    const initials = parts.slice(0, -1).map((p) => `${p[0]}.`).join(" ");
    return initials ? `${family}, ${initials}` : family;
  });
  if (formatted.length === 0) return "";
  if (formatted.length === 1) return formatted[0];
  return `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
}

export function formatAPA(r: HubReference): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  if (!r.authors) warnings.push("author missing");
  if (!r.year) warnings.push("year missing");
  if (!r.venue) warnings.push("venue missing");
  const authors = r.authors ? apaAuthorList(r.authors) : "Unknown author";
  const year = r.year ? `(${r.year}).` : "(n.d.).";
  const title = r.title ? `${r.title}.` : "(untitled).";
  const venue = r.venue ? ` ${r.venue}.` : "";
  const doi = r.doi ? ` https://doi.org/${r.doi}` : r.url ? ` ${r.url}` : "";
  return { text: `${authors} ${year} ${title}${venue}${doi}`.replace(/\s+/g, " ").trim(), warnings };
}

export function bibKey(r: HubReference): string {
  const first = r.authors.split(";")[0]?.trim() ?? "";
  // Stored form is "Family, Given" — the family name is before the comma.
  const family = first.includes(",")
    ? first.split(",")[0].trim()
    : first.split(/\s+/).filter(Boolean).pop() ?? "unknown";
  return `${family.replace(/[^a-zA-Z]/g, "")}${r.year || "nodate"}`;
}

function bibEscape(s: string): string {
  return s.replace(/[{}]/g, "");
}

export function toBibTeX(refs: HubReference[]): string {
  return refs
    .map((r) => {
      const lines: string[] = [`@article{${bibKey(r)},`];
      if (r.authors) lines.push(`  author = {${r.authors.split(";").map((a) => a.trim()).join(" and ")}},`);
      if (r.title) lines.push(`  title = {${bibEscape(r.title)}},`);
      if (r.venue) lines.push(`  journal = {${bibEscape(r.venue)}},`);
      if (r.year) lines.push(`  year = {${r.year}},`);
      if (r.doi) lines.push(`  doi = {${r.doi}},`);
      if (r.url) lines.push(`  url = {${r.url}},`);
      lines.push("}");
      return lines.join("\n");
    })
    .join("\n\n");
}

export function toRIS(refs: HubReference[]): string {
  return refs
    .map((r) => {
      const lines = ["TY  - JOUR"];
      for (const a of r.authors.split(";").map((x) => x.trim()).filter(Boolean)) lines.push(`AU  - ${a}`);
      if (r.year) lines.push(`PY  - ${r.year}`);
      if (r.title) lines.push(`TI  - ${r.title}`);
      if (r.venue) lines.push(`JO  - ${r.venue}`);
      if (r.doi) lines.push(`DO  - ${r.doi}`);
      if (r.url) lines.push(`UR  - ${r.url}`);
      lines.push("ER  - ");
      return lines.join("\n");
    })
    .join("\n\n");
}

/** Group reference ids that share a DOI (case-insensitive) — duplicates to merge. */
export function findDuplicateDois(refs: HubReference[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const r of refs) {
    if (!r.doi) continue;
    const key = r.doi.toLowerCase();
    const list = groups.get(key) ?? [];
    list.push(r.id);
    groups.set(key, list);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

/** Sample list for the "Load sample" button — 3 real, 1 wrong year, 1 fake.
 * Every DOI below was verified live against Crossref (see RESEARCHHUB.md). */
export const SAMPLE_REFERENCES: string[] = [
  "Von Hippel, P. T., & Hofflinger, A. (2021). The data revolution comes to higher education: Identifying students at risk of dropout in Chile. Journal of Higher Education Policy and Management. https://doi.org/10.1080/1360080x.2020.1739800",
  "Zhou, F., Yu, T., Du, R., Fan, G., Liu, Y., Liu, Z., Xiang, J., Wang, Y., Song, B., Gu, X., Guan, L., Wei, Y., Li, H., Wu, X., Xu, J., Tu, S., Zhang, Y., Chen, H., & Cao, B. (2020). Clinical course and risk factors for mortality of adult inpatients with COVID-19 in Wuhan, China: a retrospective cohort study. The Lancet, 395(10229), 1054-1062. https://doi.org/10.1016/S0140-6736(20)30566-3",
  "Gabriel, K. F. (2016). At-risk and unprepared students in US higher education. Routledge Handbook of the Sociology of Higher Education. https://doi.org/10.4324/9781315772233-16",
  "Zhou, F., Yu, T., Du, R., Fan, G., Liu, Y., Liu, Z., Xiang, J., Wang, Y., Song, B., Gu, X., Guan, L., Wei, Y., Li, H., Wu, X., Xu, J., Tu, S., Zhang, Y., Chen, H., & Cao, B. (2019). Clinical course and risk factors for mortality of adult inpatients with COVID-19 in Wuhan, China: a retrospective cohort study. The Lancet, 395(10229), 1054-1062. https://doi.org/10.1016/S0140-6736(20)30566-3",
  "Smith, A. B. (2023). The impact of underwater basket weaving on student grades. Journal of Imaginary Studies, 12(3), 45-67. https://doi.org/10.9999/fake.2023.001",
];
