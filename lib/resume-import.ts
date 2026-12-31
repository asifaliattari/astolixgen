/**
 * Resume file import — runs entirely in the visitor's browser.
 *
 * No file is ever uploaded to a server. Text extraction uses well-known
 * client-side libraries loaded on demand from public CDNs (only when the
 * user actually uploads that file type, so the normal page stays light):
 *  - PDF text: pdf.js 3.11.174 (cdnjs)
 *  - DOCX text: mammoth 1.6.0 (cdnjs)
 *  - Scanned pages / photos: tesseract.js 6.0.1 (jsDelivr), English only,
 *    with the projectnaptha tessdata path (tesseract.js v7's default data
 *    URL is unreliable and v7's SIMD build hangs in this VM — do not bump).
 * If a CDN is blocked, the caller gets a plain error and the user can still
 * paste text or upload a .txt file.
 */

export interface ParsedExperience {
  title: string; company: string; location: string;
  start: string; end: string; bullets: string;
}
export interface ParsedEducation {
  degree: string; school: string; year: string; details: string;
}
export interface ParsedResume {
  name: string; headline: string; email: string; phone: string; location: string;
  linkedin: string; portfolio: string; role: string; years: string; summary: string;
  experience: ParsedExperience[]; education: ParsedEducation[];
  skills: string; certifications: string; projects: string;
  languages: string; volunteer: string; references: string;
  rawText: string; method: string;
}

const win = () => window as unknown as Record<string, unknown>;

function loadScript(src: string, globalKey: string): Promise<void> {
  const g = win();
  if (g[globalKey]) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load the ${globalKey} library (network/CDN blocked). Try again, or paste the resume text instead.`));
    document.head.appendChild(s);
  });
}

const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const MAMMOTH = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";
const TESSERACT = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";

async function ocrImage(
  image: string | HTMLCanvasElement,
  onProgress?: (msg: string) => void,
): Promise<string> {
  await loadScript(TESSERACT, "Tesseract");
  const T = win().Tesseract as {
    recognize: (img: unknown, lang: string, opts?: Record<string, unknown>) => Promise<{ data: { text: string } }>;
  };
  const res = await T.recognize(image, "eng", {
    langPath: "https://tessdata.projectnaptha.com/4.0.0_best",
    errorHandler: (e: unknown) => { console.error("OCR error:", e); },
    logger: (m: { status?: string; progress?: number }) => {
      if (m.status && onProgress) onProgress(`OCR: ${m.status}${typeof m.progress === "number" ? ` ${Math.round(m.progress * 100)}%` : ""}`);
    },
  });
  return res?.data?.text ?? "";
}

async function extractPdfText(
  buf: ArrayBuffer,
  opts: { ocr: boolean; onProgress?: (msg: string) => void },
): Promise<{ text: string; method: string }> {
  await loadScript(PDFJS, "pdfjsLib");
  const pdfjs = win().pdfjsLib as {
    GlobalWorkerOptions: { workerSrc: string };
    getDocument: (src: { data: ArrayBuffer }) => { promise: Promise<unknown> };
  };
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const pdf = await pdfjs.getDocument({ data: buf }).promise as {
    numPages: number;
    getPage: (n: number) => Promise<{
      getTextContent: () => Promise<{ items: { str: string; transform?: number[] }[] }>;
      getViewport: (o: { scale: number }) => { width: number; height: number };
      render: (o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
    }>;
  };
  const pages: string[] = [];
  const maxPages = Math.min(pdf.numPages, 6);
  for (let p = 1; p <= maxPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const items = (tc.items as { str: string; transform?: number[] }[]).filter((i) => i.str);
    // Group items into lines by their vertical position, so the parser
    // below sees real resume lines instead of one long paragraph.
    let lastY: number | null = null;
    let line = "";
    const pageLines: string[] = [];
    for (const item of items) {
      const y = item.transform ? Math.round(item.transform[5]) : 0;
      if (lastY !== null && Math.abs(y - lastY) > 3) { pageLines.push(line.trim()); line = ""; }
      line += (line ? " " : "") + item.str;
      lastY = y;
    }
    if (line.trim()) pageLines.push(line.trim());
    pages.push(pageLines.join("\n"));
  }
  const text = pages.join("\n").trim();
  if (text.length >= 120 || !opts.ocr) {
    return { text, method: text.length >= 120 ? "PDF text" : "PDF (no readable text found)" };
  }
  // Looks scanned: render pages and OCR them.
  const ocrPages: string[] = [];
  for (let p = 1; p <= maxPages; p++) {
    opts.onProgress?.(`Scanned PDF detected — OCR page ${p} of ${maxPages}…`);
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) break;
    await page.render({ canvasContext: ctx, viewport }).promise;
    ocrPages.push(await ocrImage(canvas, opts.onProgress));
  }
  const ocrText = ocrPages.join("\n").trim();
  return { text: ocrText || text, method: ocrText ? "PDF + OCR (scanned)" : "PDF (OCR found no text)" };
}

export async function extractResumeFile(
  file: File,
  opts: { ocr: boolean; onProgress?: (msg: string) => void },
): Promise<{ text: string; method: string }> {
  const name = file.name.toLowerCase();
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("That file is over 15 MB. Please use a smaller resume file (most are under 2 MB).");
  }
  if (name.endsWith(".txt") || name.endsWith(".md")) {
    return { text: await file.text(), method: "Text file" };
  }
  if (name.endsWith(".docx")) {
    await loadScript(MAMMOTH, "mammoth");
    const mammoth = win().mammoth as {
      extractRawText: (src: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;
    };
    const res = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: (res.value || "").trim(), method: "Word (DOCX)" };
  }
  if (name.endsWith(".pdf")) {
    return extractPdfText(await file.arrayBuffer(), opts);
  }
  if (/\.(png|jpe?g|webp)$/.test(name)) {
    if (!opts.ocr) throw new Error("Photos and scans need OCR — please tick “Use OCR for scanned files / photos” and try again.");
    opts.onProgress?.("OCR in progress — this can take 20–60 seconds for a photo…");
    const url = URL.createObjectURL(file);
    try {
      const text = await ocrImage(url, opts.onProgress);
      return { text: text.trim(), method: "Photo + OCR" };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  throw new Error("Unsupported file. Please upload a PDF, DOCX, TXT, or a photo (PNG/JPG) of your resume.");
}

// ---------------------------------------------------------------- parsing

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /(\+\d[\d\s()-]{7,}\d|\b\d[\d\s()-]{9,}\d)/;
const MONTHS = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATE_RANGE_RE = new RegExp(
  `(${MONTHS}\\s+\\d{4}|\\d{4})\\s*(?:–|—|-|to)\\s*(present|current|now|${MONTHS}\\s+\\d{4}|\\d{4})`, "i",
);
const YEAR_RE = /\b(19|20)\d{2}\b/;

const cleanLine = (l: string) => l.replace(/^[-•*·▪\s]+/, "").replace(/\s+/g, " ").trim();

function headingKey(line: string): string | null {
  // Headings are SHORT whole lines. The old version used unanchored
  // alternatives ("training", "awards", …), so any body sentence containing
  // those words — e.g. a summary ending in "team training" — switched the
  // section mid-paragraph and dropped the summary, skills and half the jobs.
  // Every pattern below is anchored to the whole normalised line, and lines
  // over 60 characters are never headings.
  const t = line.toLowerCase().replace(/[:•\-–—]+$/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  if (t.length > 60) return null;
  if (/^(professional summary|summary|profile|objective|about me|career summary|personal statement)$/.test(t)) return "summary";
  if (/^(work experience|experience|employment|employment history|professional experience|work history)$/.test(t)) return "experience";
  if (/^education(\s.*)?$/.test(t) || /^(academic qualifications|academic|qualifications)$/.test(t)) return "education";
  if (/^(core .* skills|technical skills|key skills|skills|competencies|expertise)$/.test(t)) return "skills";
  if (/^(maritime certifications?( documents)?|certifications?|certificates|training|licenses?.*|courses)$/.test(t)) return "certifications";
  if (/^(projects?|portfolio)$/.test(t)) return "projects";
  if (/^languages?$/.test(t)) return "languages";
  if (/^additional information$/.test(t)) return "additional";
  if (/^(volunteer( experience)?|awards|achievements|volunteer and awards)$/.test(t)) return "volunteer";
  if (/^references$/.test(t)) return "references";
  return null;
}

function splitSections(rawLines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = { header: [] };
  let cur = "header";
  for (const raw of rawLines) {
    const line = raw.trim();
    if (!line) continue;
    const key = headingKey(line);
    if (key && cur !== key) { cur = key; sections[cur] = sections[cur] ?? []; continue; }
    (sections[cur] = sections[cur] ?? []).push(line);
  }
  return sections;
}

function parseJobHeader(header: string): { title: string; company: string; location: string; start: string; end: string } {
  let h = header.trim();
  let start = "", end = "";
  const dm = h.match(DATE_RANGE_RE);
  if (dm) {
    start = dm[1]; end = dm[2];
    // Strip ONLY the date (and any trailing separator it leaves behind).
    // The old code replaced every "|" with a space first, which destroyed
    // the "Title | Company" separator and merged them into one title.
    h = h.replace(dm[0], "").replace(/[\s|–—-]+$/g, "").replace(/\s+/g, " ").trim();
  }
  let title = h, company = "", location = "";
  const sep = h.split(/\s+(?:—|–|\|)\s+|\s+at\s+/);
  if (sep.length >= 2) {
    title = sep[0].trim();
    const rest = sep.slice(1).join(", ").trim();
    const comma = rest.indexOf(",");
    if (comma >= 0) { company = rest.slice(0, comma).trim(); location = rest.slice(comma + 1).trim(); }
    else company = rest;
  } else if (h.includes(",")) {
    const parts = h.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2 && parts[0].split(" ").length <= 6) { title = parts[0]; company = parts[1]; location = parts.slice(2).join(", "); }
  }
  return { title, company, location, start, end };
}

function parseExperience(rawLines: string[]): ParsedExperience[] {
  const jobs: ParsedExperience[] = [];
  let cur: ParsedExperience | null = null;
  const push = () => { if (cur && (cur.title || cur.company || cur.bullets)) jobs.push(cur); cur = null; };
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) continue;
    const isBullet = /^[-•*·▪]/.test(line) || /^\d+[.)]\s/.test(line);
    if (isBullet) {
      if (!cur) cur = { title: "", company: "", location: "", start: "", end: "", bullets: "" };
      cur.bullets = cur.bullets ? `${cur.bullets}\n${cleanLine(line)}` : cleanLine(line);
      continue;
    }
    // A bare date-range line ("2022 - 2024") belongs to the job above it.
    // Without this it starts a phantom job and the next bullet becomes
    // that phantom's "company", while the real job loses its dates.
    // (A leading bare date line, with no job above it, is skipped: it
    // carries no usable information on its own.)
    if (DATE_RANGE_RE.test(line) && line.replace(DATE_RANGE_RE, "").replace(/[\s|–—-]+/g, "") === "") {
      if (cur && !cur.start) {
        const parsed = parseJobHeader(line);
        cur.start = parsed.start; cur.end = parsed.end;
      }
      continue;
    }
    const hasDate = DATE_RANGE_RE.test(line);
    const looksHeader = hasDate || (cur !== null && cur.bullets.length > 0 && /\s+(?:—|–|\|)\s+|\s+at\s+/.test(line) && line.split(" ").length <= 9 && !line.endsWith("."));
    if (looksHeader) {
      push();
      const parsed = parseJobHeader(line);
      cur = { ...parsed, bullets: "" };
      continue;
    }
    if (!cur) {
      const parsed = parseJobHeader(line);
      cur = { ...parsed, bullets: "" };
      continue;
    }
    if (!cur.company && !cur.bullets && line.split(" ").length <= 8) { cur.company = cleanLine(line); continue; }
    if (!cur.start && DATE_RANGE_RE.test(line)) {
      const parsed = parseJobHeader(line);
      cur.start = parsed.start; cur.end = parsed.end; continue;
    }
    // A plain sentence under a job is a responsibility/achievement line.
    cur.bullets = cur.bullets ? `${cur.bullets}\n${cleanLine(line)}` : cleanLine(line);
  }
  push();
  return jobs;
}

function parseEducation(rawLines: string[]): ParsedEducation[] {
  const out: ParsedEducation[] = [];
  for (const raw of rawLines) {
    const line = cleanLine(raw);
    if (!line) continue;
    if (/^(cgpa|gpa|grade|project|thesis|relevant coursework)/i.test(line) && out.length) {
      out[out.length - 1].details = out[out.length - 1].details ? `${out[out.length - 1].details}; ${line}` : line;
      continue;
    }
    const year = line.match(YEAR_RE)?.[0] ?? "";
    const noYear = line.replace(/\(?\b(19|20)\d{2}\)?/g, "").replace(/\s+/g, " ").trim().replace(/[|]+$/g, "").trim();
    const parts = noYear.split(/\s+(?:—|–|\||,)\s+/).map((p) => p.trim()).filter(Boolean);
    let degree = parts[0] ?? line, school = parts.slice(1).join(", ");
    const schoolIdx = parts.findIndex((p) => /university|college|school|institute|board|academy/i.test(p));
    if (schoolIdx > 0) { degree = parts.slice(0, schoolIdx).join(" "); school = parts.slice(schoolIdx).join(", "); }
    else if (schoolIdx === 0 && parts.length > 1) { school = parts[0]; degree = parts.slice(1).join(" "); }
    // Clean year-removal leftovers such as "Aptech, ." after "Aptech, 2024."
    degree = degree.replace(/[,\s]+$/g, "").replace(/\.$/, "");
    degree = degree ? degree.charAt(0).toUpperCase() + degree.slice(1) : degree;
    school = school.replace(/,\s*\./g, "").replace(/[,\s]+$/g, "").replace(/\.$/, "");
    // A generic second half ("certification/training") is not an institution
    // — leave the institution blank rather than printing nonsense there.
    if (/^(certification|training|certificate|programme|program)/i.test(school)) school = "";
    out.push({ degree, school, year, details: "" });
  }
  return out;
}

export function parseResumeText(text: string, method = ""): ParsedResume {
  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections = splitSections(rawLines);
  const header = sections.header ?? [];
  const empty: ParsedResume = {
    name: "", headline: "", email: "", phone: "", location: "", linkedin: "", portfolio: "",
    role: "", years: "", summary: "", experience: [], education: [], skills: "", certifications: "",
    projects: "", languages: "", volunteer: "", references: "", rawText: text, method,
  };
  if (!rawLines.length) return empty;

  // ---- contact + name from the header block
  const email = text.match(EMAIL_RE)?.[0] ?? "";
  const phone = text.match(PHONE_RE)?.[0]?.replace(/\s+/g, " ").trim() ?? "";
  const linkedin = text.match(/linkedin\.com\/in\/[A-Za-z0-9\-_./]+/i)?.[0] ?? "";
  const portfolio = text.match(/github\.com\/[A-Za-z0-9\-_./]+/i)?.[0]
    ?? (text.match(/https?:\/\/(?!.*linkedin)[\w.-]+\.[a-z]{2,}(?:\/\S*)?/gi) ?? [])
      .find((u) => !/linkedin/i.test(u)) ?? "";
  let name = "", headline = "", location = "";
  for (const line of header) {
    const low = line.toLowerCase();
    if (EMAIL_RE.test(line) || PHONE_RE.test(line) || /linkedin|github|http/.test(low)) {
      // Contact lines are skipped as name/headline, but they often carry
      // the "City, Country" — extract just that part before skipping.
      if (!location) {
        const cm = line.match(/([A-Za-z][A-Za-z .]+,\s*(?:Pakistan|India|Bangladesh|UAE|United Arab Emirates|Saudi Arabia|Qatar|Kuwait|Bahrain|Oman|United Kingdom|UK|USA|United States|Canada|Australia|Germany|Italy|New Zealand))/i);
        if (cm) location = cm[1].trim();
      }
      continue;
    }
    if (/^(curriculum vitae|resume|cv|résumé)\b/.test(low)) continue;
    if (!name && line.split(" ").length <= 5 && !/\d/.test(line) && line.length <= 60) { name = cleanLine(line); continue; }
    if (name && !headline && line.length <= 110) { headline = cleanLine(line); continue; }
    if (!location) {
      // Extract just "City, Country" from a combined contact line, never
      // the whole line (which also holds phone/email/LinkedIn).
      const m = line.match(/([A-Za-z][A-Za-z .]+,\s*(?:Pakistan|India|Bangladesh|UAE|United Arab Emirates|Saudi Arabia|Qatar|Kuwait|Bahrain|Oman|United Kingdom|UK|USA|United States|Canada|Australia|Germany|Italy|New Zealand))/i);
      if (m) location = m[1].trim();
    }
  }

  const joined = (key: string) => (sections[key] ?? []).map(cleanLine).filter(Boolean);
  const summary = joined("summary").join(" ");
  const experience = parseExperience(sections.experience ?? []);
  const education = parseEducation(sections.education ?? []);
  let skills = joined("skills").join(" ").split(/[,;•·|/]+/).map((s) => s.trim()).filter((s) => s && s.length < 80).join(", ");
  if (!skills) {
    // No skills heading: fall back to recognised skill terms in the text,
    // so a one-page unstructured CV still fills the skills box.
    try {
      // Lazy import would be circular in the other direction, so use a
      // small built-in term list here; the full lexicon lives in career.ts.
      const terms = ["SQL", "Power BI", "Excel", "Python", "JavaScript", "TypeScript", "React", "Node.js", "Word", "MS Office", "Communication", "Teamwork", "Git", "Docker", "AWS", "Tableau", "Data entry", "Customer service"];
      skills = terms.filter((t) => new RegExp(`\\b${t.replace(/[.+]/g, "\\$&")}\\b`, "i").test(text)).join(", ");
    } catch { /* leave blank */ }
  }
  // Target role: the headline's first segment is the person's TARGET title
  // ("IT OFFICER | …"), while the first job title is their PAST title. Using
  // the past title as the target (the old behaviour) put "Communication
  // Technician" in the target field for a CV whose target is IT Officer.
  const headlineRole = headline.split(/[-—|·]/)[0].trim();
  const role = (headlineRole && headlineRole.split(" ").length <= 4 && headlineRole.length <= 40)
    ? headlineRole
    : (experience[0]?.title || headlineRole);
  const yearsNum = (sections.summary ?? []).join(" ").match(/(\d+)\s+(?:years|yrs)\s+of\s+(?:service|experience)/i)?.[1];
  const yearsMatch = yearsNum ? `${yearsNum} years` : "";
  const langMatch = text.match(/Languages:\s*([^\n|]+)/i)?.[1]?.trim() ?? "";

  // Unstructured CV (no headings at all): keep the text usable instead of
  // dropping it — first paragraph becomes the summary prompt for editing.
  const hasSections = Object.keys(sections).some((k) => k !== "header");
  const finalSummary = summary || (!hasSections && header.length > 2
    ? header.slice(2).join(" ").slice(0, 500)
    : summary);

  return {
    ...empty, name, headline, email, phone, location, linkedin, portfolio,
    role, years: yearsMatch, summary: finalSummary, experience, education, skills,
    certifications: joined("certifications").join("\n"),
    projects: joined("projects").join("\n"),
    languages: joined("languages").join("\n") || langMatch,
    volunteer: joined("volunteer").join("\n"),
    references: joined("references").join("\n"),
  };
}
