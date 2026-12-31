/**
 * Job-posting reader for the ATS Checker / Fixer "paste just the link"
 * feature. It fetches ONE public URL the visitor supplied, extracts the
 * job description text, and returns it for the visitor to review — nothing
 * is stored, and no resume data is ever involved.
 *
 * Limits, stated honestly: plain HTML fetch only (no JavaScript rendering),
 * so JS-only boards return little or nothing; boards that block bots
 * return a plain error instead of a faked description. Private/internal
 * addresses are refused outright (no open-proxy behaviour).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_HTML_BYTES = 2_000_000;
const MAX_TEXT_CHARS = 12_000;
const FETCH_TIMEOUT_MS = 15_000;

function isBlockedHost(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h === "[::1]") return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  return false;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

/** Strip markup but keep the document's structure: block ends become newlines,
 *  so bullets, numbered lists and section breaks survive instead of merging
 *  into one unreadable blob. */
function cleanText(s: string): string {
  const withBreaks = s
    .replace(/<(br|hr)\b[^>]*>/gi, "\n")
    .replace(/<\/(p|li|h[1-6]|div|tr|section|article|ul|ol|blockquote)>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  const decoded = decodeEntities(withBreaks);
  const lines = decoded.split("\n").map((l) => l.replace(/[ \t ]+/g, " ").trim());
  const out: string[] = [];
  for (const l of lines) {
    if (!l) { if (out.length && out[out.length - 1] !== "") out.push(""); continue; }
    out.push(l);
  }
  while (out.length && out[0] === "") out.shift();
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join("\n");
}

/** Markers that prove the posting itself is dead. Kept tight on purpose:
 *  a false hit only costs the user a paste fallback, but a missed hit
 *  scores a resume against a dead posting. */
const CLOSED_MARKERS = [
  "job unavailable",
  "this job has expired",
  "no longer available",
  "position has been filled",
  "position has been closed",
  "no longer accepting applications",
  "this posting is no longer accepting applications",
];

function looksClosed(text: string): boolean {
  const low = text.toLowerCase();
  return CLOSED_MARKERS.some((m) => low.includes(m));
}

/** Remove the junk the whole-body fallback typically carries. Only the
 *  body-text path uses this — the structured-data path is already clean. */
function stripBodyJunk(text: string): string {
  let t = text.replace(/Google Chrome Microsoft Edge Apple Safari Mozilla Firefox\s*/gi, "");
  t = t.replace(/^Back to jobs\s*/i, "");
  const tailMarkers = [
    "Get future opportunities sent straight to your email",
    "× Submit Confirm",
    "Scroll to top",
    "Autofill my application",
    "Create alert",
    "Create a Job Alert",
  ];
  let cut = -1;
  for (const m of tailMarkers) {
    const i = t.indexOf(m);
    if (i >= 0 && (cut < 0 || i < cut)) cut = i;
  }
  if (cut >= 0) t = t.slice(0, cut).trim();
  // Repeated navigation blocks: keep the first copy of any long line.
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const l of t.split("\n")) {
    const key = l.trim();
    if (key.length >= 20) {
      if (seen.has(key)) continue;
      seen.add(key);
    }
    kept.push(l);
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function capText(text: string): string {
  if (text.length <= MAX_TEXT_CHARS) return text;
  return text.slice(0, MAX_TEXT_CHARS).trimEnd() + "\n\n[Description cut at 12,000 characters — the full posting may continue.]";
}

interface JobPostingMeta {
  description: string;
  title: string | null;
  company: string | null;
  location: string | null;
}

function oneLine(s: string): string {
  return cleanText(s).replace(/\s+/g, " ").trim() || "";
}

function orgName(v: unknown): string | null {
  if (typeof v === "string") return oneLine(v) || null;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o.name === "string") return oneLine(o.name) || null;
  }
  return null;
}

function locationText(v: unknown): string | null {
  if (typeof v === "string") return oneLine(v) || null;
  if (Array.isArray(v)) {
    for (const item of v) { const t = locationText(item); if (t) return t; }
    return null;
  }
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const addr = o.address;
    if (typeof addr === "string") return oneLine(addr) || null;
    if (addr && typeof addr === "object") {
      const a = addr as Record<string, unknown>;
      const parts = [a.addressLocality, a.addressRegion, a.addressCountry]
        .filter((p): p is string => typeof p === "string")
        .map((p) => oneLine(p))
        .filter(Boolean);
      if (parts.length) return parts.join(", ");
    }
    if (typeof o.name === "string") return oneLine(o.name) || null;
  }
  return null;
}

/** Prefer the posting's own structured data (schema.org JobPosting).
 *  Title, company and location are returned only when the posting itself
 *  publishes them — never guessed from the page text. */
function jsonLdPosting(html: string): JobPostingMeta | null {
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  const blocks: unknown[] = [];
  while ((m = re.exec(html)) !== null) {
    try { blocks.push(JSON.parse(m[1])); } catch { /* ignore malformed blocks */ }
  }
  const walk = (v: unknown): JobPostingMeta | null => {
    if (!v || typeof v !== "object") return null;
    if (Array.isArray(v)) {
      for (const item of v) { const r = walk(item); if (r) return r; }
      return null;
    }
    const o = v as Record<string, unknown>;
    const types = Array.isArray(o["@type"]) ? o["@type"] : [o["@type"]];
    if (types.includes("JobPosting") && typeof o.description === "string") {
      const t = cleanText(o.description);
      if (t.length >= 80) {
        return {
          description: t,
          title: typeof o.title === "string" ? oneLine(o.title) || null : null,
          company: orgName(o.hiringOrganization),
          location: locationText(o.jobLocation),
        };
      }
    }
    if (o["@graph"]) { const r = walk(o["@graph"]); if (r) return r; }
    return null;
  };
  for (const b of blocks) { const r = walk(b); if (r) return r; }
  return null;
}

interface TextSection { label: string; body: string; }

/** Known description headings (normalised) → review labels. The splitter is
 *  REVIEW ONLY: it never changes the text that gets scored. */
const SECTION_HEADINGS: Record<string, string> = {
  "about the role": "Job Overview", "role overview": "Job Overview", "job overview": "Job Overview",
  "overview": "Job Overview", "about the job": "Job Overview", "job description": "Job Overview",
  "about this role": "Job Overview", "the role": "Job Overview", "position overview": "Job Overview",
  "about the position": "Job Overview", "role summary": "Job Overview", "job summary": "Job Overview",
  "about the company": "Job Overview", "about us": "Job Overview",
  "responsibilities": "Responsibilities & Duties", "key responsibilities": "Responsibilities & Duties",
  "main responsibilities": "Responsibilities & Duties", "primary responsibilities": "Responsibilities & Duties",
  "essential duties": "Responsibilities & Duties", "duties": "Responsibilities & Duties",
  "duties and responsibilities": "Responsibilities & Duties", "responsibilities and duties": "Responsibilities & Duties",
  "what you'll do": "Responsibilities & Duties", "what you will do": "Responsibilities & Duties",
  "what you will be doing": "Responsibilities & Duties", "your responsibilities": "Responsibilities & Duties",
  "role responsibilities": "Responsibilities & Duties", "key duties": "Responsibilities & Duties",
  "job responsibilities": "Responsibilities & Duties", "core responsibilities": "Responsibilities & Duties",
  "main duties": "Responsibilities & Duties",
  "qualifications": "Qualifications", "required qualifications": "Qualifications",
  "minimum qualifications": "Qualifications", "requirements": "Qualifications",
  "job requirements": "Qualifications", "what we're looking for": "Qualifications",
  "what we are looking for": "Qualifications", "what you'll bring": "Qualifications",
  "what you will bring": "Qualifications", "what you bring": "Qualifications",
  "ideal candidate": "Qualifications", "who we're looking for": "Qualifications",
  "who we are looking for": "Qualifications", "about you": "Qualifications",
  "who you are": "Qualifications", "candidate requirements": "Qualifications",
  "key qualifications": "Qualifications", "must have": "Qualifications", "must-haves": "Qualifications",
  "experience": "Experience", "required experience": "Experience", "work experience": "Experience",
  "professional experience": "Experience", "relevant experience": "Experience",
  "technical skills": "Technical Skills", "required skills": "Technical Skills", "skills": "Technical Skills",
  "key skills": "Technical Skills", "technical requirements": "Technical Skills",
  "tools and technologies": "Technical Skills", "technologies": "Technical Skills",
  "soft skills": "Soft Skills", "personal skills": "Soft Skills", "interpersonal skills": "Soft Skills",
  "education": "Education & Certifications", "education and experience": "Education & Certifications",
  "education requirements": "Education & Certifications", "education and certifications": "Education & Certifications",
  "certifications": "Education & Certifications", "certification": "Education & Certifications",
  "licenses and certifications": "Education & Certifications", "academic requirements": "Education & Certifications",
  "preferred qualifications": "Preferred Qualifications", "preferred": "Preferred Qualifications",
  "nice to have": "Preferred Qualifications", "nice-to-haves": "Preferred Qualifications",
  "nice to have skills": "Preferred Qualifications", "bonus": "Preferred Qualifications",
  "bonus points": "Preferred Qualifications", "preferred experience": "Preferred Qualifications",
  "desirable": "Preferred Qualifications", "a plus": "Preferred Qualifications",
  "languages": "Language Requirements", "language requirements": "Language Requirements",
  "language": "Language Requirements", "language skills": "Language Requirements",
};

/** Split a description into labelled sections for the review display.
 *  Conservative by design: only exact known headings on short lines split;
 *  everything else stays in the surrounding section. Text with no headings
 *  becomes a single "Full description" section. */
function splitSections(text: string): TextSection[] {
  const raw: TextSection[] = [];
  const prelude: string[] = [];
  let current: TextSection | null = null;
  const pushLine = (line: string) => {
    if (current) current.body = current.body ? `${current.body}\n${line}` : line;
    else prelude.push(line);
  };
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) { pushLine(""); continue; }
    const norm = line.replace(/^[-•*·▪\s]+/, "").replace(/[:\-–—\s]+$/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    const label = line.length < 80 ? SECTION_HEADINGS[norm] : undefined;
    if (label) {
      const existing = raw.find((s) => s.label === label);
      current = existing ?? { label, body: "" };
      if (!existing) raw.push(current);
      continue;
    }
    pushLine(rawLine.trimEnd());
  }
  if (raw.length === 0) return [{ label: "Full description", body: text.trim() }];
  const out: TextSection[] = [];
  for (const s of raw) {
    const body = s.body.replace(/\n{3,}/g, "\n\n").trim();
    if (body) out.push({ label: s.label, body });
  }
  const pre = prelude.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (pre) {
    const ov = out.find((s) => s.label === "Job Overview");
    if (ov) ov.body = `${pre}\n\n${ov.body}`;
    else out.unshift({ label: "Job Overview", body: pre });
  }
  if (!out.length) return [{ label: "Full description", body: text.trim() }];
  return out;
}

/** Honest incompleteness warnings: what the extraction could not provide.
 *  Never a reason to invent — the user checks the full text instead. */
function buildWarnings(meta: JobPostingMeta | null, sections: TextSection[]): string[] {
  const warnings: string[] = [];
  const missingMeta: string[] = [];
  if (!meta?.title) missingMeta.push("Title");
  if (!meta?.company) missingMeta.push("Company");
  if (!meta?.location) missingMeta.push("Location");
  if (missingMeta.length) {
    warnings.push(`${missingMeta.join(", ")} not available from this page — it publishes no structured job data. Check the full text.`);
  }
  const labels = new Set(sections.map((s) => s.label));
  if (sections.length === 1 && sections[0].label === "Full description") {
    warnings.push("No section headings detected — showing the full text for review.");
  } else {
    if (!labels.has("Responsibilities & Duties")) warnings.push("No responsibilities section found — the duties may be written as paragraphs. Check the full text.");
    if (!labels.has("Qualifications")) warnings.push("No qualifications section found — check the full text.");
  }
  return warnings;
}

function bodyText(html: string): string {
  const t = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(nav|footer|header|aside|form|noscript)[\s\S]*?<\/\1>/gi, " ");
  const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(t)?.[1] ?? t;
  return stripBodyJunk(cleanText(body));
}

export async function POST(req: Request) {
  let url: unknown;
  try { url = (await req.json()).url; } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof url !== "string" || !/^https?:\/\//i.test(url)) {
    return Response.json({ error: "Paste a full job link starting with http:// or https://." }, { status: 400 });
  }
  let parsed: URL;
  try { parsed = new URL(url); } catch {
    return Response.json({ error: "That link is not valid." }, { status: 400 });
  }
  if (isBlockedHost(parsed.hostname)) {
    return Response.json({ error: "That address is not fetchable." }, { status: 400 });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(parsed.toString(), {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AstolixGen-JobReader/1.0; +https://astolixgen.com/tools/ats-resume-checker)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
  } catch (e) {
    clearTimeout(timer);
    if (e instanceof Error && e.name === "AbortError") {
      return Response.json({ error: "The site took too long to respond. Paste the description instead." }, { status: 504 });
    }
    return Response.json({ error: "Could not reach that link. Paste the description instead." }, { status: 502 });
  }
  clearTimeout(timer);
  if (!res.ok) {
    return Response.json({ error: `The site returned ${res.status} and blocked automatic reading. Paste the description instead.` }, { status: 502 });
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType && !/text\/html|application\/xhtml/i.test(contentType)) {
    return Response.json({ error: "That link is not a web page. Paste the description instead." }, { status: 400 });
  }
  const len = Number(res.headers.get("content-length") || 0);
  if (len > MAX_HTML_BYTES) {
    return Response.json({ error: "That page is too large to read. Paste the description instead." }, { status: 400 });
  }
  let html: string;
  try { html = (await res.text()).slice(0, MAX_HTML_BYTES); } catch {
    return Response.json({ error: "Could not read that page. Paste the description instead." }, { status: 502 });
  }
  const posting = jsonLdPosting(html);
  if (posting) {
    if (looksClosed(posting.description)) {
      return Response.json({ error: "This posting looks closed — the page says the job is no longer available. Scoring against a closed posting would mislead you, so nothing was loaded. Paste a live posting's description instead.", closed: true });
    }
    const capped = capText(posting.description);
    const sections = splitSections(capped);
    return Response.json({ text: capped, source: "the posting's structured data", title: posting.title, company: posting.company, location: posting.location, sections, warnings: buildWarnings(posting, sections) });
  }
  const text = bodyText(html);
  if (text.length < 80) {
    return Response.json({ error: "No readable job description was found on that page — it may need JavaScript or block readers. Paste the description instead." }, { status: 502 });
  }
  if (looksClosed(text)) {
    return Response.json({ error: "This posting looks closed — the page says the job is no longer available. Scoring against a closed posting would mislead you, so nothing was loaded. Paste a live posting's description instead.", closed: true });
  }
  const capped = capText(text);
  const sections = splitSections(capped);
  return Response.json({ text: capped, source: "the page text", title: null, company: null, location: null, sections, warnings: buildWarnings(null, sections) });
}
