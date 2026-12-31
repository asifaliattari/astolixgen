"use client";

import { useEffect, useRef, useState } from "react";
import { COUNTRIES, SKILL_BANK, generateSummary, improveBullet, analyzeResume, type AtsResult } from "@/lib/career";
import { extractResumeFile, parseResumeText, type ParsedResume } from "@/lib/resume-import";
import { checkAiConfigured, generateAi } from "@/lib/ai-client";
import { Card, CopyButton, Field, PrivacyNote, HonestAiNote, btnGhost, btnPrimary, downloadFile, inputCls } from "./ui";
import CountryGuidance from "./CountryGuidance";
import ResumeQuality from "./ResumeQuality";
import ApplicationPackage from "./ApplicationPackage";

interface Exp { id: number; title: string; company: string; location: string; start: string; end: string; bullets: string }
interface Edu { id: number; degree: string; school: string; year: string; details: string }
interface Data {
  name: string; headline: string; email: string; phone: string; location: string;
  linkedin: string; portfolio: string; country: string; role: string; years: string;
  summary: string; experience: Exp[]; education: Edu[]; skills: string;
  certifications: string; projects: string; languages: string; volunteer: string;
  references: string; template: string; order: string[]; hidden: string[];
}

const SECTION_LABELS: Record<string, string> = {
  summary: "Professional Summary", experience: "Work Experience", education: "Education",
  skills: "Skills", certifications: "Certifications & Training", projects: "Projects",
  languages: "Languages", volunteer: "Volunteer Experience & Awards", references: "References",
};
const DEFAULT_ORDER = ["summary", "experience", "education", "skills", "certifications", "projects", "languages", "volunteer", "references"];

const TEMPLATES: Record<string, { label: string; note: string; font: string; name: string; head: string }> = {
  "ats-classic": { label: "ATS Classic", note: "Single column, standard headings — the safest choice for online applications.", font: "Georgia, 'Times New Roman', serif", name: "text-[27px] font-bold text-slate-900", head: "mt-5 border-b border-slate-700 pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-slate-900" },
  "modern-professional": { label: "Modern Professional", note: "Clean sans-serif with a cyan accent. Still single-column and ATS-readable.", font: "Inter, Arial, sans-serif", name: "text-[27px] font-bold text-slate-900", head: "mt-5 border-b-2 border-cyan-600 pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-cyan-800" },
  executive: { label: "Executive", note: "Centred name, wide letter-spacing — for senior and leadership roles.", font: "Georgia, serif", name: "text-center text-[28px] font-bold tracking-wide text-slate-900", head: "mt-5 border-b border-slate-300 pb-1 text-center text-[12px] font-bold uppercase tracking-[0.3em] text-slate-600" },
  "fresh-graduate": { label: "Fresh Graduate", note: "Education moves above experience — right for your first applications.", font: "Inter, Arial, sans-serif", name: "text-[27px] font-bold text-slate-900", head: "mt-5 border-b-2 border-violet-500 pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-violet-800" },
  "technical-it": { label: "Technical & IT", note: "Skills-forward layout for engineering and IT roles.", font: "Inter, Arial, sans-serif", name: "text-[26px] font-bold text-slate-900", head: "mt-5 border-b border-slate-200 pb-1 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-slate-800" },
  "international-minimalist": { label: "International Minimalist", note: "Quiet, spacious, neutral — travels well across countries and cultures.", font: "Inter, Arial, sans-serif", name: "text-[25px] font-light tracking-wide text-slate-900", head: "mt-6 pb-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500" },
};

const emptyData: Data = {
  name: "", headline: "", email: "", phone: "", location: "", linkedin: "", portfolio: "",
  country: "pakistan", role: "", years: "", summary: "",
  experience: [{ id: 1, title: "", company: "", location: "", start: "", end: "", bullets: "" }],
  education: [{ id: 2, degree: "", school: "", year: "", details: "" }],
  skills: "", certifications: "", projects: "", languages: "", volunteer: "", references: "",
  template: "ats-classic", order: DEFAULT_ORDER, hidden: [],
};

const SAMPLE: Data = {
  ...emptyData,
  name: "Ayesha Khan", headline: "Data Analyst — SQL · Power BI · Python", email: "ayesha.khan@email.com",
  phone: "+92 300 1234567", location: "Karachi, Pakistan", linkedin: "linkedin.com/in/ayeshakhan",
  country: "uae", role: "Data Analyst", years: "3 years",
  summary: "Data analyst with 3 years of experience turning operational data into decisions using SQL, Power BI and Python. Built dashboards used by 40+ managers and automated weekly reporting that saved 6 hours per week. Strong on data cleaning, KPI design and presenting findings to non-technical teams.",
  experience: [{ id: 1, title: "Data Analyst", company: "Retail Group (Pvt) Ltd", location: "Karachi", start: "Jan 2023", end: "Present", bullets: "Built Power BI dashboards tracking sales for 28 stores, used daily by regional managers\nAutomated weekly reporting in Python, cutting preparation time by 6 hours per week\nCleaned and standardised 3 years of sales data, improving report accuracy\nPartnered with merchandising team to identify slow-moving stock and reduce excess inventory" }],
  education: [{ id: 2, degree: "BS Computer Science", school: "University of Karachi", year: "2022", details: "Final-year project: sales forecasting with machine learning" }],
  skills: "SQL, Power BI (DAX, Power Query), Python (pandas), Excel, Data Cleaning, Dashboard Design, Reporting",
  certifications: "Microsoft PL-300: Data Analyst Associate (2024)\nGoogle Data Analytics Certificate (2023)",
  projects: "Sales Insights Dashboard — public sample built on anonymised retail data",
  languages: "English (fluent), Urdu (native), Arabic (basic)",
  volunteer: "", references: "Available on request", template: "modern-professional",
  order: DEFAULT_ORDER, hidden: ["volunteer"],
};

const STEPS = [
  "Personal information", "Target role & country", "Summary", "Experience",
  "Education", "Skills", "Additional sections", "Import", "Review & export", "Next steps",
];

type ExportStyle = {
  nameAlign: "left" | "center"; nameWeight: number; nameLetterSpacing: string;
  headColor: string; headBorder: string; headAlign: "left" | "center";
  headLetterSpacing: string; headSize: string; headFont?: string;
};
const EXPORT_STYLES: Record<string, ExportStyle> = {
  "ats-classic": { nameAlign: "left", nameWeight: 700, nameLetterSpacing: "normal", headColor: "#0f172a", headBorder: "1.5px solid #334155", headAlign: "left", headLetterSpacing: ".12em", headSize: "13px" },
  "modern-professional": { nameAlign: "left", nameWeight: 700, nameLetterSpacing: "normal", headColor: "#155e75", headBorder: "2px solid #0891b2", headAlign: "left", headLetterSpacing: ".12em", headSize: "13px" },
  executive: { nameAlign: "center", nameWeight: 700, nameLetterSpacing: ".025em", headColor: "#475569", headBorder: "1px solid #cbd5e1", headAlign: "center", headLetterSpacing: ".3em", headSize: "12px" },
  "fresh-graduate": { nameAlign: "left", nameWeight: 700, nameLetterSpacing: "normal", headColor: "#5b21b6", headBorder: "2px solid #8b5cf6", headAlign: "left", headLetterSpacing: ".12em", headSize: "13px" },
  "technical-it": { nameAlign: "left", nameWeight: 700, nameLetterSpacing: "normal", headColor: "#1e293b", headBorder: "1px solid #e2e8f0", headAlign: "left", headLetterSpacing: ".08em", headSize: "13px", headFont: "ui-monospace, monospace" },
  "international-minimalist": { nameAlign: "left", nameWeight: 300, nameLetterSpacing: ".05em", headColor: "#64748b", headBorder: "none", headAlign: "left", headLetterSpacing: ".28em", headSize: "11px" },
};

const hasContent = (x: Data): boolean => Boolean(
  x.name || x.headline || x.email || x.phone || x.location || x.linkedin || x.portfolio ||
  x.role || x.years || x.summary || x.skills || x.certifications || x.projects ||
  x.languages || x.volunteer || x.references ||
  x.experience.some((e) => e.title || e.company || e.bullets) ||
  x.education.some((e) => e.degree || e.school),
);

const LS_KEY = "astolixgen-resume-v1";
const lines = (s: string) => s.split(/\n+/).map((l) => l.trim()).filter(Boolean);

function sectionContent(d: Data, key: string): string[] {
  switch (key) {
    case "summary": return d.summary.trim() ? [d.summary.trim()] : [];
    case "skills": return d.skills.split(",").map((s) => s.trim()).filter(Boolean);
    case "certifications": return lines(d.certifications);
    case "projects": return lines(d.projects);
    case "languages": return d.languages.trim() ? [d.languages.trim()] : [];
    case "volunteer": return lines(d.volunteer);
    case "references": return d.references.trim() ? [d.references.trim()] : [];
    default: return [];
  }
}

function orderedKeys(d: Data): string[] {
  let keys = d.order.filter((k) => !d.hidden.includes(k));
  if (d.template === "fresh-graduate") {
    keys = keys.filter((k) => k !== "education");
    const i = keys.indexOf("summary");
    keys.splice(i + 1, 0, "education");
  }
  return keys;
}

function buildHtml(d: Data): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ex = EXPORT_STYLES[d.template] ?? EXPORT_STYLES["ats-classic"];
  const tplFont = TEMPLATES[d.template]?.font ?? "Arial,Helvetica,sans-serif";
  const align = ex.nameAlign;
  const contact = [d.location, d.phone, d.email, d.linkedin, d.portfolio].filter(Boolean).map(esc).join(" &nbsp;|&nbsp; ");
  let body = `<h1 style="font-size:26px;margin:0;text-align:${align};font-weight:${ex.nameWeight};letter-spacing:${ex.nameLetterSpacing}">${esc(d.name || "Your Name")}</h1>`;
  if (d.headline) body += `<p style="margin:2px 0 0;color:#334155;text-align:${align}">${esc(d.headline)}</p>`;
  if (contact) body += `<p style="margin:4px 0 0;font-size:12px;color:#475569;text-align:${align}">${contact}</p>`;
  for (const key of orderedKeys(d)) {
    if (key === "experience") {
      const exps = d.experience.filter((e) => e.title || e.company);
      if (!exps.length) continue;
      body += `<h2>${SECTION_LABELS[key]}</h2>`;
      for (const e of exps) {
        body += `<div class="entry"><p style="margin:8px 0 0"><strong>${esc(e.title)}</strong>${e.company ? ` — ${esc(e.company)}` : ""}${e.location ? `, ${esc(e.location)}` : ""}<span style="float:right;color:#475569">${esc(e.start)}${e.end ? ` – ${esc(e.end)}` : ""}</span></p>`;
        const bs = lines(e.bullets);
        if (bs.length) body += `<ul>${bs.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
        body += `</div>`;
      }
    } else if (key === "education") {
      const edus = d.education.filter((e) => e.degree || e.school);
      if (!edus.length) continue;
      body += `<h2>${SECTION_LABELS[key]}</h2>`;
      for (const e of edus) {
        body += `<div class="entry"><p style="margin:8px 0 0"><strong>${esc(e.degree)}</strong>${e.school ? ` — ${esc(e.school)}` : ""}${e.year ? ` (${esc(e.year)})` : ""}</p>`;
        if (e.details) body += `<p style="margin:2px 0 0">${esc(e.details)}</p>`;
        body += `</div>`;
      }
    } else {
      const items = sectionContent(d, key);
      if (!items.length) continue;
      body += `<h2>${SECTION_LABELS[key]}</h2>`;
      if (key === "skills") body += `<p>${items.map(esc).join(" · ")}</p>`;
      else if (key === "summary" || key === "languages" || key === "references") body += `<p>${esc(items[0])}</p>`;
      else body += `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    }
  }
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.name || "Resume")} — Resume</title><style>
    body{font-family:${tplFont};color:#0f172a;max-width:760px;margin:32px auto;padding:0 24px;line-height:1.5;font-size:14px}
    h2{font-size:${ex.headSize};text-transform:uppercase;letter-spacing:${ex.headLetterSpacing};border-bottom:${ex.headBorder};color:${ex.headColor};padding-bottom:3px;margin:20px 0 6px;text-align:${ex.headAlign};break-after:avoid${ex.headFont ? `;font-family:${ex.headFont}` : ""}}
    .entry{break-inside:avoid}
    ul{margin:4px 0 0 18px;padding:0} li{margin:2px 0} p{margin:4px 0}
    @media print{body{margin:0}}
  </style></head><body>${body}</body></html>`;
}

function buildText(d: Data): string {
  const out: string[] = [d.name || "Your Name"];
  if (d.headline) out.push(d.headline);
  const c = [d.location, d.phone, d.email, d.linkedin, d.portfolio].filter(Boolean).join(" | ");
  if (c) out.push(c);
  for (const key of orderedKeys(d)) {
    if (key === "experience") {
      const exps = d.experience.filter((e) => e.title || e.company);
      if (!exps.length) continue;
      out.push("", SECTION_LABELS[key].toUpperCase());
      for (const e of exps) {
        const dates = [e.start, e.end].filter(Boolean).join(" – ");
        out.push(`${e.title}${e.company ? ` — ${e.company}` : ""}${dates ? ` (${dates})` : ""}`);
        lines(e.bullets).forEach((b) => out.push(`- ${b}`));
      }
    } else if (key === "education") {
      const edus = d.education.filter((e) => e.degree || e.school);
      if (!edus.length) continue;
      out.push("", SECTION_LABELS[key].toUpperCase());
      edus.forEach((e) => out.push(`${e.degree}${e.school ? ` — ${e.school}` : ""}${e.year ? ` (${e.year})` : ""}${e.details ? ` — ${e.details}` : ""}`));
    } else {
      const items = sectionContent(d, key);
      if (!items.length) continue;
      out.push("", SECTION_LABELS[key].toUpperCase(), key === "skills" ? items.join(", ") : items.join("\n"));
    }
  }
  return out.join("\n");
}

export default function ResumeBuilder() {
  const [d, setD] = useState<Data>(emptyData);
  const [loaded, setLoaded] = useState(false);
  const [importText, setImportText] = useState("");
  const [importBusy, setImportBusy] = useState("");
  const [importOcr, setImportOcr] = useState(true);
  const [atsJd, setAtsJd] = useState("");
  const [atsResult, setAtsResult] = useState<AtsResult | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [aiBusy, setAiBusy] = useState("");
  const [aiError, setAiError] = useState("");
  // null = availability check not finished yet; false = AI is not set up.
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [aiBulletJob, setAiBulletJob] = useState<number | null>(null);
  const [aiBullets, setAiBullets] = useState("");
  const [imported, setImported] = useState(false);
  const [rwBusy, setRwBusy] = useState("");
  const [rwError, setRwError] = useState("");
  const [rwSummary, setRwSummary] = useState("");
  const [rwBullets, setRwBullets] = useState<Record<number, string>>({});
  const [summaryVariants, setSummaryVariants] = useState<string[]>([]);
  const [skillCat, setSkillCat] = useState("data");
  const [notice, setNotice] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [step, setStep] = useState(0);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const idRef = useRef(100);
  const nextId = () => ++idRef.current;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      let next: Data = emptyData;
      if (saved) next = { ...emptyData, ...JSON.parse(saved) };
      const q = new URLSearchParams(window.location.search);
      const c = q.get("country");
      if (c && COUNTRIES.some((x) => x.slug === c)) next = { ...next, country: c };
      const t = q.get("template");
      if (t && TEMPLATES[t]) next = { ...next, template: t };
      const a = q.get("audience");
      if (a === "graduate" || a === "internship") next = { ...next, template: "fresh-graduate" };
      else if (a === "career-change") next = { ...next, template: "modern-professional" };
      setD(next);
      setShowWelcome(!hasContent(next));
    } catch { /* fresh start */ setShowWelcome(true); }
    setLoaded(true);
    let alive = true;
    checkAiConfigured().then((ok) => { if (alive) setAiConfigured(ok); });
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    if (loaded) try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch { /* storage full/blocked */ }
  }, [d, loaded]);

  const set = (patch: Partial<Data>) => { setIsSample(false); setD((p) => ({ ...p, ...patch })); };
  const tpl = TEMPLATES[d.template];

  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(""), 3500); };

  const resetAll = () => {
    if (confirm("Erase everything and start again? This only clears this browser.")) {
      setD(emptyData); setIsSample(false);
      try { localStorage.removeItem(LS_KEY); } catch { /* noop */ }
    }
  };
  const startNewFromWelcome = () => {
    if (hasContent(d) && !confirm("Start a new resume? Your current entries will be cleared from this browser.")) return;
    setD(emptyData); setIsSample(false);
    try { localStorage.removeItem(LS_KEY); } catch { /* noop */ }
    setStep(0); setShowWelcome(false);
  };
  const goToImportStep = () => {
    setShowWelcome(false); setStep(7);
    setTimeout(() => { document.getElementById("resume-builder-wizard")?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 0);
  };
  const loadSampleFromWelcome = () => {
    setD(SAMPLE); setIsSample(true); setShowWelcome(false); setStep(0);
    flash("Sample resume loaded — replace it with your real details.");
  };

  const applyParsed = (p: ParsedResume) => {
    const patch: Partial<Data> = {};
    if (p.name) patch.name = p.name;
    if (p.headline) patch.headline = p.headline;
    if (p.email) patch.email = p.email;
    if (p.phone) patch.phone = p.phone;
    if (p.location) patch.location = p.location;
    if (p.linkedin) patch.linkedin = p.linkedin;
    if (p.portfolio) patch.portfolio = p.portfolio;
    if (p.role) patch.role = p.role;
    if (p.years) patch.years = p.years;
    if (p.summary) patch.summary = p.summary;
    if (p.experience.length) patch.experience = p.experience.map((e) => ({ id: nextId(), ...e }));
    if (p.education.length) patch.education = p.education.map((e) => ({ id: nextId(), ...e }));
    if (p.skills) patch.skills = p.skills;
    if (p.certifications) patch.certifications = p.certifications;
    if (p.projects) patch.projects = p.projects;
    if (p.languages) patch.languages = p.languages;
    if (p.volunteer) patch.volunteer = p.volunteer;
    if (p.references) patch.references = p.references;
    set(patch);
    const filled = [
      p.name && "name", p.experience.length && `${p.experience.length} job(s)`, p.education.length && `${p.education.length} qualification(s)`,
      p.skills && "skills", p.summary && "summary",
    ].filter(Boolean).join(", ");
    flash(`Imported via ${p.method} — filled: ${filled || "contact details"}. Please check every field: OCR and automatic parsing can misread names and dates, and nothing was invented.`);
  };

  const doImport = (text: string) => {
    setImportText(text);
    applyParsed(parseResumeText(text, "Pasted text"));
  };

  const handleUpload = async (f: File) => {
    setImportBusy(`Reading ${f.name}…`);
    try {
      const { text, method } = await extractResumeFile(f, { ocr: importOcr, onProgress: (m) => setImportBusy(m) });
      if (!text.trim()) {
        flash("No readable text found in that file. If it is a photo or scan, make sure “Use OCR” is ticked and try again — or paste the text instead.");
        return;
      }
      setImportText(text);
      applyParsed(parseResumeText(text, method));
      setImported(true);
      setRwSummary(""); setRwBullets({}); setRwError("");
    } catch (e) {
      flash(e instanceof Error ? e.message : "Could not read that file. Please paste the resume text instead.");
    } finally {
      setImportBusy("");
    }
  };

  const runAiRewrite = async () => {
    const snap = d;
    setRwError(""); setRwSummary(""); setRwBullets({});
    try {
      // All sections in parallel: a single OpenAI call took ~25s in live
      // testing, so sequential calls would make a full rewrite take minutes.
      // allSettled (not all): one section failing must not discard the
      // sections that worked — successful results are kept and shown.
      setRwBusy("Rewriting your summary and job bullets with AI… (this can take ~30 seconds)");
      const jobs = snap.experience.filter((j) => lines(j.bullets).length > 0);
      const results = await Promise.allSettled([
        generateAi("summary", {
          role: snap.role || snap.headline, years: snap.years, skills: snap.skills,
          experience: snap.experience.map((e) => `${e.title} at ${e.company}: ${lines(e.bullets).slice(0, 3).join("; ")}`).join("\n"),
        }),
        ...jobs.map((j) => generateAi("bullet", { lines: lines(j.bullets) })),
      ]);
      const failed: string[] = [];
      if (results[0].status === "fulfilled") setRwSummary(results[0].value);
      else failed.push("summary");
      const bullets: Record<number, string> = {};
      jobs.forEach((j, i) => {
        const r = results[i + 1];
        if (r.status === "fulfilled") bullets[j.id] = r.value;
        else failed.push(j.title || "a job");
      });
      setRwBullets(bullets);
      if (failed.length > 0) {
        setRwError(`AI rewrite failed for: ${failed.join(", ")}. The sections that worked are shown below — check them, then try the failed ones again.`);
      }
    } catch (e) {
      setRwError(e instanceof Error ? e.message : "AI rewrite failed.");
    } finally {
      setRwBusy("");
    }
  };

  const applyAiRewrite = () => {
    set({
      summary: rwSummary || d.summary,
      experience: d.experience.map((x) => (rwBullets[x.id] ? { ...x, bullets: rwBullets[x.id] } : x)),
    });
    flash("AI rewrite applied — please check every line: it only rewords your facts, but you must confirm each one is true.");
  };

  const exportPdf = () => {
    const w = window.open("", "_blank");
    if (!w) {
      downloadFile("resume.html", buildHtml(d), "text/html");
      flash("Your browser blocked the print window, so the resume was downloaded as resume.html instead. Allow pop-ups for this site to use Print / save as PDF.");
      return;
    }
    w.document.write(buildHtml(d));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  const moveSection = (key: string, dir: number) => {
    const order = [...d.order];
    const i = order.indexOf(key);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    set({ order });
  };

  return (
    <div className="space-y-6">
      <PrivacyNote savesLocally />
      {notice && <p className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">{notice}</p>}
      {isSample && <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">Sample data loaded — replace every field with your real details before downloading.</p>}

      {showWelcome ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-xl font-bold text-white">Build your resume — free, in your browser</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Fill in your real details step by step and watch the live preview build itself. It is free, with no sign-up and no account: your documents are processed in your browser — only text you send via an optional AI button leaves your browser (to OpenAI via our server, not stored) — and your work autosaves locally on this device, so you can close the page and pick up where you left off. Choose from 6 templates, or import an existing resume to fill the form for you.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
            <li>Free, no sign-up, no account needed</li>
            <li>Autosaves locally in this browser — your data stays in this browser</li>
            <li>6 templates, live preview, and an ATS check against a job description</li>
            <li>Import a PDF, Word file, photo, or pasted text — nothing is uploaded to a server</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={startNewFromWelcome}>Start New Resume</button>
            <button type="button" className={btnGhost} onClick={goToImportStep}>Import Existing Resume</button>
            <button type="button" className={btnGhost} onClick={loadSampleFromWelcome}>Load sample (fictional example)</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">The sample uses fictional details — replace every field with your real details before downloading. Your data stays in this browser; nothing is uploaded.</p>
        </div>
      ) : (
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- FORM ---------- */}
        <div id="resume-builder-wizard" className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
              <p className="text-xs text-slate-400">{Math.round(((step + 1) / STEPS.length) * 100)}% complete</p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-cyan-400 transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STEPS.map((t, i) => (
                <button key={t} type="button" onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined} className={`rounded-full border px-2.5 py-1 text-xs ${step === i ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200" : "border-white/10 text-slate-400 hover:border-cyan-400/40 hover:text-slate-200"}`}>
                  {i + 1} · {t}
                </button>
              ))}
            </div>
          </div>
          {step === 0 && (<Card title="1 · Personal information" action={<button type="button" className={btnGhost} onClick={() => { setD(SAMPLE); setIsSample(true); flash("Sample resume loaded — replace it with your real details."); }}>Load sample</button>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Ahmed Raza" /></Field>
              <Field label="Professional headline"><input className={inputCls} value={d.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="e.g. Data Analyst — SQL · Power BI" /></Field>
              <Field label="Email"><input className={inputCls} value={d.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@email.com" /></Field>
              <Field label="Phone (with country code)"><input className={inputCls} value={d.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+92 3XX XXXXXXX" /></Field>
              <Field label="Location (city, country)"><input className={inputCls} value={d.location} onChange={(e) => set({ location: e.target.value })} placeholder="Karachi, Pakistan" /></Field>
              <Field label="LinkedIn (optional)"><input className={inputCls} value={d.linkedin} onChange={(e) => set({ linkedin: e.target.value })} placeholder="linkedin.com/in/you" /></Field>
              <Field label="Portfolio / GitHub (optional)"><input className={inputCls} value={d.portfolio} onChange={(e) => set({ portfolio: e.target.value })} placeholder="github.com/you or your site" /></Field>
            </div>
          </Card>)}

          {step === 1 && (<Card title="2 · Target market & role">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Target country">
                <select className={inputCls} value={d.country} onChange={(e) => set({ country: e.target.value })}>
                  {COUNTRIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Target job title"><input className={inputCls} value={d.role} onChange={(e) => set({ role: e.target.value })} placeholder="e.g. Data Analyst" /></Field>
            </div>
            <div className="mt-4">
              <CountryGuidance countrySlug={d.country} role={d.role} />
            </div>
          </Card>)}

          {step === 2 && (<Card title="3 · Professional summary" action={<span className="flex gap-2">
            <button type="button" className={btnGhost} onClick={() => setSummaryVariants(generateSummary({ role: d.role || d.headline || "professional", years: d.years, skills: d.skills.split(",").map((s) => s.trim()) }))}>Generate suggestions</button>
            <button type="button" className={btnGhost} disabled={!!aiBusy || aiConfigured === false} onClick={async () => {
              setAiError(""); setAiSummary(""); setAiBusy("Writing your summary with AI…");
              try {
                const text = await generateAi("summary", {
                  role: d.role || d.headline, years: d.years, skills: d.skills,
                  experience: d.experience.map((e) => `${e.title} at ${e.company}: ${lines(e.bullets).slice(0, 3).join("; ")}`).join("\n"),
                });
                setAiSummary(text);
              } catch (e) { setAiError(e instanceof Error ? e.message : "AI generation failed."); }
              finally { setAiBusy(""); }
            }}>{aiBusy ? "Working…" : "Generate with AI"}</button>
          </span>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Years of experience"><input className={inputCls} value={d.years} onChange={(e) => set({ years: e.target.value })} placeholder="e.g. 3 years" /></Field>
            </div>
            <div className="mt-4">
              <Field label="Summary (2–4 lines, your own true facts)">
                <textarea className={inputCls} rows={4} value={d.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="Write it yourself, or generate a suggestion and edit it." />
              </Field>
            </div>
            {summaryVariants.length > 0 && (
              <div className="mt-3 space-y-2">
                {summaryVariants.map((v, i) => (
                  <button key={i} type="button" onClick={() => set({ summary: v })} className="block w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left text-sm leading-relaxed text-slate-300 transition hover:border-accent/50">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-accent">Use suggestion {i + 1}</span>{v}
                  </button>
                ))}
              </div>
            )}
            {aiBusy && <p className="mt-3 text-sm text-accent">{aiBusy}</p>}
            {aiError && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{aiError}</p>}
            {aiSummary && (
              <div className="mt-3 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm leading-relaxed text-slate-200">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">AI summary — check every fact, then use it</p>
                <p>{aiSummary}</p>
                <button type="button" className={`${btnGhost} mt-2`} onClick={() => set({ summary: aiSummary })}>Use this summary</button>
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500">“Generate with AI” sends only this section's facts through our server to OpenAI (your key is never in the page, nothing is stored by us). If AI is not set up yet, use the free suggestions above — they work with no key. AI use is limited to 20 rewrites per day per visitor.</p>
            {aiConfigured === false && <p className="mt-2 text-xs text-slate-400">AI is not set up yet — the “Generate with AI” button is disabled. The free suggestions above work with no key.</p>}
          </Card>)}

          {step === 3 && (<Card title="4 · Work experience" action={<button type="button" className={btnGhost} onClick={() => set({ experience: [...d.experience, { id: nextId(), title: "", company: "", location: "", start: "", end: "", bullets: "" }] })}>+ Add job</button>}>
            <div className="space-y-5">
              {d.experience.map((e, idx) => (
                <div key={e.id} className="rounded-xl border border-white/10 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Job title"><input className={inputCls} value={e.title} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, title: ev.target.value } : x) })} /></Field>
                    <Field label="Company"><input className={inputCls} value={e.company} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, company: ev.target.value } : x) })} /></Field>
                    <Field label="Location"><input className={inputCls} value={e.location} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, location: ev.target.value } : x) })} /></Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Start"><input className={inputCls} value={e.start} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, start: ev.target.value } : x) })} placeholder="Jan 2023" /></Field>
                      <Field label="End"><input className={inputCls} value={e.end} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, end: ev.target.value } : x) })} placeholder="Present" /></Field>
                    </div>
                  </div>
                  <div className="mt-3">
                    <Field label="Achievements — one per line, start with a strong verb, add real numbers">
                      <textarea className={inputCls} rows={4} value={e.bullets} onChange={(ev) => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, bullets: ev.target.value } : x) })} placeholder={"Built weekly sales reports used by 12 managers\nReduced data errors by checking 500+ records daily"} />
                    </Field>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={btnGhost} onClick={() => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, bullets: lines(x.bullets).map(improveBullet).join("\n") } : x) })}>Improve bullet wording</button>
                    <button type="button" className={btnGhost} disabled={!!aiBusy || aiConfigured === false} onClick={async () => {
                      setAiError(""); setAiBullets(""); setAiBulletJob(e.id); setAiBusy("Improving bullets with AI…");
                      try {
                        const text = await generateAi("bullet", { lines: lines(e.bullets) });
                        setAiBullets(text);
                      } catch (err) { setAiError(err instanceof Error ? err.message : "AI generation failed."); }
                      finally { setAiBusy(""); }
                    }}>Improve with AI</button>
                    {d.experience.length > 1 && <button type="button" className={btnGhost} onClick={() => set({ experience: d.experience.filter((x) => x.id !== e.id) })}>Remove job {idx + 1}</button>}
                  </div>
                  {aiBulletJob === e.id && aiBullets && (
                    <div className="mt-3 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm leading-relaxed text-slate-200">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">AI bullets — check every fact, then use them</p>
                      <p className="whitespace-pre-line">{aiBullets}</p>
                      <button type="button" className={`${btnGhost} mt-2`} onClick={() => set({ experience: d.experience.map((x) => x.id === e.id ? { ...x, bullets: aiBullets } : x) })}>Use AI bullets</button>
                    </div>
                  )}
                  {aiBulletJob === e.id && aiError && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{aiError}</p>}
                  <p className="mt-2 text-xs text-slate-500">“Improve” only rewords your own lines into stronger verbs — it never adds facts. Add your real numbers yourself; they are what employers trust. “Improve with AI” counts towards your 20 AI rewrites per day per visitor.</p>
                  {aiConfigured === false && <p className="mt-2 text-xs text-slate-400">AI is not set up yet — “Improve with AI” is disabled. “Improve bullet wording” above works with no key.</p>}
                </div>
              ))}
            </div>
          </Card>)}

          {step === 4 && (<Card title="5 · Education" action={<button type="button" className={btnGhost} onClick={() => set({ education: [...d.education, { id: nextId(), degree: "", school: "", year: "", details: "" }] })}>+ Add education</button>}>
            <div className="space-y-4">
              {d.education.map((e) => (
                <div key={e.id} className="grid gap-3 rounded-xl border border-white/10 p-4 sm:grid-cols-2">
                  <Field label="Qualification"><input className={inputCls} value={e.degree} onChange={(ev) => set({ education: d.education.map((x) => x.id === e.id ? { ...x, degree: ev.target.value } : x) })} placeholder="BS Computer Science / FSc / Matric" /></Field>
                  <Field label="Institution"><input className={inputCls} value={e.school} onChange={(ev) => set({ education: d.education.map((x) => x.id === e.id ? { ...x, school: ev.target.value } : x) })} /></Field>
                  <Field label="Year"><input className={inputCls} value={e.year} onChange={(ev) => set({ education: d.education.map((x) => x.id === e.id ? { ...x, year: ev.target.value } : x) })} placeholder="2022" /></Field>
                  <Field label="Details (optional)"><input className={inputCls} value={e.details} onChange={(ev) => set({ education: d.education.map((x) => x.id === e.id ? { ...x, details: ev.target.value } : x) })} placeholder="Grade, project, honours" /></Field>
                </div>
              ))}
            </div>
          </Card>)}

          {step === 5 && (<Card title="6 · Skills" action={
            <span className="flex gap-2">
              <select className={`${inputCls} w-36`} value={skillCat} onChange={(e) => setSkillCat(e.target.value)}>
                {Object.keys(SKILL_BANK).map((k) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}
              </select>
              <button type="button" className={btnGhost} onClick={() => {
                const have = new Set(d.skills.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
                const add = SKILL_BANK[skillCat].filter((s) => !have.has(s.toLowerCase()));
                set({ skills: [...d.skills.split(",").map((s) => s.trim()).filter(Boolean), ...add].join(", ") });
                flash("Suggested skills added — now delete any you cannot honestly demonstrate in an interview.");
              }}>Suggest skills</button>
            </span>}>
            <Field label="Skills (comma separated — only skills you truly have)">
              <textarea className={inputCls} rows={3} value={d.skills} onChange={(e) => set({ skills: e.target.value })} placeholder="SQL, Power BI, Excel, Communication…" />
            </Field>
          </Card>)}

          {step === 6 && (<Card title="7 · More sections (one item per line)">
            <div className="grid gap-4">
              <Field label="Certifications & training"><textarea className={inputCls} rows={2} value={d.certifications} onChange={(e) => set({ certifications: e.target.value })} /></Field>
              <Field label="Projects & portfolio"><textarea className={inputCls} rows={2} value={d.projects} onChange={(e) => set({ projects: e.target.value })} /></Field>
              <Field label="Languages"><input className={inputCls} value={d.languages} onChange={(e) => set({ languages: e.target.value })} placeholder="English (fluent), Urdu (native), Arabic (basic)" /></Field>
              <Field label="Volunteer experience & awards"><textarea className={inputCls} rows={2} value={d.volunteer} onChange={(e) => set({ volunteer: e.target.value })} /></Field>
              <Field label="References"><input className={inputCls} value={d.references} onChange={(e) => set({ references: e.target.value })} placeholder="Available on request" /></Field>
            </div>
          </Card>)}

          {step === 7 && (<Card title="8 · Upload your existing resume — it fills the form for you">
            <div className="flex flex-wrap items-center gap-2">
              <label className={`${btnPrimary} cursor-pointer`}>
                {importBusy ? "Reading file…" : "Upload PDF / Word / photo"}
                <input type="file" accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp" className="hidden" disabled={!!importBusy} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ""; }} />
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300">
                <input type="checkbox" checked={importOcr} onChange={(e) => setImportOcr(e.target.checked)} />
                Use OCR for scanned files / photos
              </label>
            </div>
            {importBusy && <p className="mt-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">{importBusy}</p>}
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              PDF, Word (.docx), text and photos all work. Scanned PDFs and photos are read with OCR (English). PDFs: only the first 6 pages are read. Reading PDF, Word or scanned files loads open-source reader libraries (and English OCR data for scans) from public CDNs — PDF text: pdf.js 3.11.174 (cdnjs); Word: mammoth 1.6.0 (cdnjs); scans/photos: tesseract.js 6.0.1 (jsDelivr, English data via tessdata.projectnaptha.com 4.0.0_best); your file itself is never uploaded. The importer detects your name, contact details, summary, jobs, education, skills and other sections and fills every matching field — you only review and fix mistakes. Nothing is uploaded to a server: the file is read inside your browser only, and nothing is invented. After a file upload, an “AI rewrite” box appears below: one click rewrites your summary and job bullets with AI for your review.
            </p>
            <div className="mt-4">
              <Field label="Or paste your current resume text">
                <textarea className={inputCls} rows={4} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Paste plain text here…" />
              </Field>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" className={btnGhost} onClick={() => importText.trim() && doImport(importText)}>Import pasted text</button>
                <button type="button" className={btnGhost} onClick={() => importText.trim() && setImportText("")}>Clear pasted text</button>
              </div>
            </div>
          </Card>)}

          {step === 7 && imported && (
          <Card title="AI rewrite — your uploaded resume, rewritten">
            <p className="text-sm leading-relaxed text-slate-300">
              Your CV is imported above. One click rewrites the summary and every job's bullets with AI — same facts, stronger wording. Nothing is replaced until you press “Use” on a result, so you review everything first. AI use is limited to 20 rewrites per day per visitor.
            </p>
            <button type="button" className={`${btnPrimary} mt-4`} disabled={!!rwBusy || aiConfigured === false} onClick={runAiRewrite}>{rwBusy ? "Rewriting…" : "Rewrite my uploaded resume with AI"}</button>
            {rwBusy && <p className="mt-3 text-sm text-accent">{rwBusy}</p>}
            {aiConfigured === false && <p className="mt-3 text-xs text-slate-400">AI is not set up yet — the rewrite button is disabled. The free rule-based suggestions in each step work with no key.</p>}
            {rwError && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{rwError}</p>}
            {rwSummary && (
              <div className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm leading-relaxed text-slate-200">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">AI summary — check every fact</p>
                <p>{rwSummary}</p>
                <button type="button" className={`${btnGhost} mt-2`} onClick={() => set({ summary: rwSummary })}>Use this summary</button>
              </div>
            )}
            {d.experience.map((job) => rwBullets[job.id] ? (
              <div key={job.id} className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm leading-relaxed text-slate-200">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">AI bullets — {job.title || "job"} at {job.company || "—"} — check every fact</p>
                <p className="whitespace-pre-line">{rwBullets[job.id]}</p>
                <button type="button" className={`${btnGhost} mt-2`} onClick={() => set({ experience: d.experience.map((x) => x.id === job.id ? { ...x, bullets: rwBullets[job.id] } : x) })}>Use these bullets</button>
              </div>
            ) : null)}
            {(rwSummary || Object.keys(rwBullets).length > 0) && (
              <button type="button" className={`${btnPrimary} mt-4`} onClick={applyAiRewrite}>Use full AI rewrite</button>
            )}
            <p className="mt-2 text-xs text-slate-500">Clicking “Rewrite” sends only your imported resume facts through our server to OpenAI (nothing is stored by us). It uses one AI generation per section — a summary plus one per job — so it counts as a few of your 20-per-day visitor limit.</p>
          </Card>
          )}
            {step === 8 && (
              <>
<Card title="Template & layout">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Template">
                <select className={inputCls} value={d.template} onChange={(e) => set({ template: e.target.value })}>
                  {Object.entries(TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
                </select>
              </Field>
              <div className="flex items-end gap-2">
                <button type="button" className={btnPrimary} onClick={exportPdf}>Print / save as PDF</button>
                <button type="button" className={btnGhost} onClick={() => downloadFile(`${(d.name || "resume").replace(/\s+/g, "-")}-Resume.doc`, buildHtml(d), "application/msword")}>Word (.doc, Word-compatible)</button>
                <CopyButton text={buildText(d)} label="Copy text" />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">{tpl.note} PDF opens a clean print view — choose “Save as PDF”. The exported file uses a single-column ATS-safe layout with selectable text. Word (.doc) is a Word-compatible file — save as .docx from Word if an employer asks for one.</p>
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Template previews — click one to choose it</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {Object.entries(TEMPLATES).map(([key, t]) => {
                  const ex = EXPORT_STYLES[key] ?? EXPORT_STYLES["ats-classic"];
                  const selected = d.template === key;
                  return (
                    <button key={key} type="button" onClick={() => set({ template: key })} aria-pressed={selected} className={`rounded-xl border bg-white p-3 text-left ${selected ? "border-cyan-400 ring-2 ring-cyan-400" : "border-white/10"}`} style={{ fontFamily: t.font }}>
                      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">Preview · {t.label}</span>
                      <span className="block text-slate-900" style={{ fontSize: 16, fontWeight: ex.nameWeight, letterSpacing: ex.nameLetterSpacing, textAlign: ex.nameAlign }}>Your Name</span>
                      <span className="block text-[12px] text-slate-500" style={{ textAlign: ex.nameAlign }}>Professional headline</span>
                      <span className="mt-2 block uppercase" style={{ fontSize: 10, fontFamily: ex.headFont ?? t.font, letterSpacing: ex.headLetterSpacing, color: ex.headColor, borderBottom: ex.headBorder, paddingBottom: 2, textAlign: ex.headAlign }}>Experience</span>
                      <span className="mt-1 block text-[12px] text-slate-600">Job title — Company</span>
                      <span className="block text-[12px] text-slate-500">A real achievement, in your own words</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              {d.order.map((key) => (
                <div key={key} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-1.5 text-sm">
                  <span className={d.hidden.includes(key) ? "text-slate-500 line-through" : "text-slate-200"}>{SECTION_LABELS[key]}</span>
                  <span className="flex gap-1">
                    <button type="button" className="px-2 text-slate-400 hover:text-accent" onClick={() => moveSection(key, -1)} aria-label={`Move ${key} up`}>↑</button>
                    <button type="button" className="px-2 text-slate-400 hover:text-accent" onClick={() => moveSection(key, 1)} aria-label={`Move ${key} down`}>↓</button>
                    <button type="button" className="px-2 text-slate-400 hover:text-accent" onClick={() => set({ hidden: d.hidden.includes(key) ? d.hidden.filter((h) => h !== key) : [...d.hidden, key] })}>{d.hidden.includes(key) ? "Show" : "Hide"}</button>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={resetAll}>Reset all</button>
              <button type="button" className={btnGhost} onClick={resetAll}>Clear saved data</button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Your data stays in this browser — “Clear saved data” erases your saved resume from this browser, the same as “Reset all”.</p>
          </Card>
<Card title="ATS check — right here in the builder">
            <Field label="Paste the job description you are applying for">
              <textarea className={inputCls} rows={4} value={atsJd} onChange={(e) => setAtsJd(e.target.value)} placeholder="Paste the job posting here…" />
            </Field>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => {
                if (!atsJd.trim()) { flash("Paste a job description first — the percentage is your match against that specific posting."); return; }
                setAtsResult(analyzeResume(buildText(d), atsJd));
              }}>Check ATS score</button>
              <button type="button" className={btnGhost} onClick={() => setAtsResult(null)}>Clear result</button>
            </div>
            {atsResult && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
                <p className="text-2xl font-bold text-white">ATS score: {atsResult.score}%</p>
                <p className="text-xs text-slate-500">An estimate for this posting only — different employers use different ATS systems, so no tool can guarantee a pass. It uses the resume in the preview above, exactly as built.</p>
                {atsResult.matchedSkills.length > 0 && <p><span className="font-semibold text-white">Matched skills:</span> {atsResult.matchedSkills.join(", ")}</p>}
                {atsResult.missingSkills.length > 0 && <p><span className="font-semibold text-white">Missing skills (add only ones you truly have):</span> {atsResult.missingSkills.join(", ")}</p>}
                <ul className="space-y-1">
                  {atsResult.checks.map((c, i) => <li key={i}>{c.ok ? "✓" : "✗"} <span className="font-semibold text-white">{c.label}:</span> {c.detail}</li>)}
                </ul>
                <div>
                  <p className="font-semibold text-white">Fix first:</p>
                  <ul className="list-disc space-y-1 pl-5">
                    {atsResult.recommendations.slice(0, 4).map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
                <p className="text-xs text-slate-500">For the full breakdown, use the dedicated ATS Checker — it is the same engine, with the complete report.</p>
              </div>
            )}
          </Card>
          <ResumeQuality
            input={{
              name: d.name, email: d.email, phone: d.phone, location: d.location,
              headline: d.headline, role: d.role, country: d.country, summary: d.summary,
              experience: d.experience.map(({ title, company, start, end, bullets }) => ({ title, company, start, end, bullets })),
              education: d.education.map(({ degree, school, year, details }) => ({ degree, school, year, details })),
              skills: d.skills, certifications: d.certifications, projects: d.projects,
              languages: d.languages, references: d.references,
            }}
            jdText={atsJd || undefined}
          />
          <p className="mt-2 text-xs text-slate-500">Review the preview, then export above — or continue to Next steps for your cover letter, email and interview prep.</p>
              </>
            )}
            {step === 9 && (
              <ApplicationPackage
                resumeData={{
                  name: d.name, email: d.email, phone: d.phone, location: d.location,
                  headline: d.headline, role: d.role, years: d.years, summary: d.summary,
                  experience: d.experience.map((x) => ({ title: x.title, company: x.company, start: x.start, end: x.end, bullets: x.bullets })),
                  education: d.education.map((x) => ({ degree: x.degree, school: x.school, year: x.year })),
                  skills: d.skills, certifications: d.certifications, projects: d.projects,
                  languages: d.languages, country: d.country,
                }}
                resumeText={buildText(d)}
              />
            )}
            <div className="flex items-center justify-between gap-3">
              <button type="button" className={btnGhost} disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← Back</button>
              {step < 9 ? (
                <button type="button" className={btnPrimary} onClick={() => setStep((s) => Math.min(9, s + 1))}>Continue →</button>
              ) : (
                <p className="text-right text-xs text-slate-500">Your application package is ready — copy what you need, then go back to step 9 to export your resume.</p>
              )}
            </div>
        </div>

        {/* ---------- PREVIEW ---------- */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          

          

          <button type="button" className={`${btnGhost} lg:hidden`} onClick={() => setShowPreview((v) => !v)}>{showPreview ? "Hide preview" : "Show preview"}</button>
          <div className={showPreview ? "space-y-6" : "hidden space-y-6 lg:block"}>
          <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="max-h-[900px] overflow-y-auto p-7 text-slate-800" style={{ fontFamily: tpl.font }}>
              <h3 className={tpl.name}>{d.name || "Your Name"}</h3>
              {d.headline && <p className={`mt-1 text-[15px] text-slate-600 ${d.template === "executive" ? "text-center" : ""}`}>{d.headline}</p>}
              <p className={`mt-1 text-[12.5px] text-slate-500 ${d.template === "executive" ? "text-center" : ""}`}>
                {[d.location, d.phone, d.email, d.linkedin, d.portfolio].filter(Boolean).join("  |  ") || "City · Phone · Email"}
              </p>
              {orderedKeys(d).map((key) => {
                if (key === "experience") {
                  const exps = d.experience.filter((e) => e.title || e.company);
                  if (!exps.length) return null;
                  return (
                    <div key={key}>
                      <h4 className={tpl.head}>{SECTION_LABELS[key]}</h4>
                      {exps.map((e) => (
                        <div key={e.id} className="mt-2.5">
                          <p className="text-[14.5px]"><strong>{e.title}</strong>{e.company ? ` — ${e.company}` : ""}{e.location ? `, ${e.location}` : ""}<span className="float-right text-[12.5px] text-slate-500">{e.start}{e.end ? ` – ${e.end}` : ""}</span></p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13.5px] leading-relaxed">
                            {lines(e.bullets).map((b, i) => <li key={i}>{b}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (key === "education") {
                  const edus = d.education.filter((e) => e.degree || e.school);
                  if (!edus.length) return null;
                  return (
                    <div key={key}>
                      <h4 className={tpl.head}>{SECTION_LABELS[key]}</h4>
                      {edus.map((e) => (
                        <p key={e.id} className="mt-2 text-[13.5px]"><strong>{e.degree}</strong>{e.school ? ` — ${e.school}` : ""}{e.year ? ` (${e.year})` : ""}{e.details ? <span className="block text-slate-600">{e.details}</span> : null}</p>
                      ))}
                    </div>
                  );
                }
                const items = sectionContent(d, key);
                if (!items.length) return null;
                return (
                  <div key={key}>
                    <h4 className={tpl.head}>{SECTION_LABELS[key]}</h4>
                    {key === "skills" ? (
                      <p className="mt-1.5 text-[13.5px] leading-relaxed">{items.join(" · ")}</p>
                    ) : key === "summary" || key === "languages" || key === "references" ? (
                      <p className="mt-1.5 text-[13.5px] leading-relaxed">{items[0]}</p>
                    ) : (
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13.5px] leading-relaxed">
                        {items.map((i, x) => <li key={x}>{i}</li>)}
                      </ul>
                    )}
                  </div>
                );
              })}
              {!d.name && <p className="mt-6 text-center text-[13px] text-slate-400">Start filling in the steps — your resume builds itself here. Or press “Load sample” to see a finished example.</p>}
            </div>
          </div>
          <HonestAiNote />
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
