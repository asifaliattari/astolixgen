"use client";

import { useMemo, useState } from "react";
import {
  ACTION_VERBS,
  SKILL_BANK,
  analyzeResume,
  grammarCheck,
} from "@/lib/career";
import { Card, CopyButton, Field, inputCls } from "./ui";

/**
 * ResumeQuality — deeper, honest quality review for the resume builder.
 *
 * This is NOT a replacement for the builder's ATS card (analyzeResume).
 * It reuses analyzeResume only for the optional job-description block
 * (matched / missing skills and keyword rate). Everything else here is
 * a plain-language quality check over the structured builder fields.
 *
 * SCORING FORMULA (also rendered on screen, under the score):
 *   Contact            email 4 + phone 4 + location 2 .............. max 10
 *   Professional summary  >=25 words 8 · 1-24 words 3 · empty 0 ..... max  8
 *   Employment dates   all jobs dated 8 · some dated 4 · none 0 .... max  8
 *   Education complete all entries complete 8 · some 4 · none 0 ..... max  8
 *   Action verbs       round(verb-start share of bullets x 8) ...... max  8
 *   Quantified results round(share of bullets containing digits x 7)  max  7
 *   Originality        no duplicates and no verb used 3+ times 8 ...
 *                      one of those problems 4 · both problems 0 .... max  8
 *   Clear job titles   no single generic word as a whole title 5 .... max  5
 *   Relevant skills    round(best-category skill coverage x 10) .... max 10
 *   Spelling/format    0 mechanical errors 8 · 1-2 errors 5 .........
 *                      3-5 errors 3 · 6+ errors 0 ................... max  8
 *   Length             250-1200 words 5 · over 1200 words 3 .........
 *                      under 250 words 2 ........................... max  5
 *   JD coverage        ONLY when a job description is supplied: ....
 *                      round(analyzeResume keywordRate x 12) ........ max 12
 *   TOTAL max 85 without a job description, 97 with one. The displayed
 *   total is the exact sum of the breakdown rows, clamped to 2-97
 *   (same clamp as analyzeResume). The thin-length floor is 2, not 0,
 *   so the row sum can never fall below the clamp floor — the rows
 *   always sum exactly to the displayed total.
 *
 * Honesty rules, enforced throughout:
 * - Nothing is ever invented: no facts, qualifications or numbers are
 *   added, and job titles are never rewritten — a generic title is only
 *   flagged with "consider being more specific".
 * - Missing skills are suggestions only, always paired with the warning
 *   "add only skills you truly have".
 * - Spelling fixes are shown as an optional suggestion to copy, never
 *   applied automatically to the user's resume.
 * - No guarantee language anywhere: the score is an estimate, not a
 *   promise of an ATS pass or an interview.
 * - Everything runs locally in the browser; no network calls are made.
 */

export interface ResumeQualityInput {
  name: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  role: string;
  country: string;
  summary: string;
  experience: {
    title: string;
    company: string;
    start: string;
    end: string;
    bullets: string;
  }[];
  education: {
    degree: string;
    school: string;
    year: string;
    details: string;
  }[];
  skills: string;
  certifications: string;
  projects: string;
  languages: string;
  references: string;
}

export interface ResumeQualityBreakdown {
  label: string;
  points: number;
  max: number;
  detail: string;
}

export interface ResumeQualityIssue {
  check: string;
  ok: boolean;
  detail: string;
}

export interface ResumeQualityResult {
  score: number;
  breakdown: ResumeQualityBreakdown[];
  issues: ResumeQualityIssue[];
}

const GENERIC_TITLES = new Set([
  "manager",
  "executive",
  "associate",
  "assistant",
  "officer",
  "coordinator",
  "specialist",
  "supervisor",
  "consultant",
  "analyst",
  "representative",
  "agent",
]);

const CATEGORY_KEYWORDS: [string, string[]][] = [
  ["software", ["software", "developer", "programmer", "frontend", "front-end", "backend", "back-end", "fullstack", "full-stack", "web", "devops", "qa", "tester"]],
  ["data", ["data", "analyst", "analytics", "business intelligence", "statistic", "database", "scientist"]],
  ["office", ["office", "administrator", "admin", "clerk", "secretary", "receptionist"]],
  ["support", ["support", "customer", "helpdesk", "help desk", "service desk"]],
  ["sales", ["sales", "business development", "account manager", "retail"]],
  ["marketing", ["marketing", "social media", "content", "seo", "digital", "brand", "advertising"]],
  ["finance", ["finance", "accountant", "accounting", "bookkeeper", "bookkeeping", "auditor", "audit", "payroll", "bank"]],
  ["teaching", ["teacher", "teaching", "instructor", "lecturer", "trainer", "tutor", "professor", "educator"]],
];

const PRESENT_ENDS = new Set(["present", "current"]);

function wordsOf(text: string): string[] {
  return text.split(/\s+/).map((w) => w.trim()).filter(Boolean);
}

function bulletLines(bullets: string): string[] {
  return bullets
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*\s]+/, "").trim())
    .filter(Boolean);
}

function normaliseBullet(line: string): string {
  return line
    .replace(/^[-•*\s]+/, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.\s]+$/, "")
    .trim();
}

function openingVerb(line: string): string {
  const first = normaliseBullet(line).split(" ")[0] ?? "";
  return first.replace(/[^a-z]/g, "");
}

function isActionVerbStart(line: string): boolean {
  const verb = openingVerb(line);
  return verb.length > 0 && ACTION_VERBS.includes(verb);
}

/** Best-matching SKILL_BANK category for a role title; "general" fallback. */
function categoryForRole(role: string): string {
  const low = ` ${role.toLowerCase()} `;
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((k) => low.includes(k))) return category;
  }
  return "general";
}

/** Lenient keyword presence: full phrase, or any long word of the phrase. */
function skillPresent(skillsLow: string, skill: string): boolean {
  const base = skill.split("(")[0].split("/")[0].trim().toLowerCase();
  if (base && skillsLow.includes(base)) return true;
  const tokens = base.split(/[^a-z0-9+#]+/).filter((t) => t.length >= 3);
  return tokens.some((t) => new RegExp(`\\b${t.replace(/[+#]/g, "\\$&")}\\b`).test(skillsLow));
}

function buildResumeText(input: ResumeQualityInput): string {
  const parts: string[] = [];
  if (input.name) parts.push(input.name);
  if (input.headline) parts.push(input.headline);
  const contact = [input.location, input.phone, input.email].filter(Boolean).join(" | ");
  if (contact) parts.push(contact);
  if (input.summary) parts.push(`Professional Summary\n${input.summary}`);
  const jobs = input.experience.filter((e) => e.title || e.company || e.bullets);
  if (jobs.length) {
    parts.push("Work Experience");
    for (const job of jobs) {
      parts.push(`${job.title}${job.company ? ` — ${job.company}` : ""} (${job.start} – ${job.end})`);
      for (const b of bulletLines(job.bullets)) parts.push(`- ${b}`);
    }
  }
  const edus = input.education.filter((e) => e.degree || e.school || e.details);
  if (edus.length) {
    parts.push("Education");
    for (const e of edus) {
      parts.push(`${e.degree} — ${e.school} (${e.year})${e.details ? ` — ${e.details}` : ""}`);
    }
  }
  if (input.skills) parts.push(`Skills\n${input.skills}`);
  if (input.certifications) parts.push(`Certifications\n${input.certifications}`);
  if (input.projects) parts.push(`Projects\n${input.projects}`);
  if (input.languages) parts.push(`Languages\n${input.languages}`);
  return parts.join("\n");
}

export function reviewResume(
  input: ResumeQualityInput,
  jdText?: string
): ResumeQualityResult {
  const breakdown: ResumeQualityBreakdown[] = [];
  const issues: ResumeQualityIssue[] = [];
  const push = (label: string, points: number, max: number, detail: string) => {
    breakdown.push({ label, points, max, detail });
  };

  /* ---- Contact: email, phone, location each checked ---- */
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(input.email || "");
  const hasPhone = (input.phone || "").replace(/\D/g, "").length >= 7;
  const hasLocation = input.location.trim().length > 0;
  const contactPoints = (hasEmail ? 4 : 0) + (hasPhone ? 4 : 0) + (hasLocation ? 2 : 0);
  push(
    "Contact information",
    contactPoints,
    10,
    `Email ${hasEmail ? "found" : "missing"} (4 pts), phone ${hasPhone ? "found" : "missing"} (4 pts), location ${hasLocation ? "found" : "missing"} (2 pts).`
  );
  issues.push({ check: "Email address", ok: hasEmail, detail: hasEmail ? "Email address found." : "Add a professional email address near the top of your resume." });
  issues.push({ check: "Phone number", ok: hasPhone, detail: hasPhone ? "Phone number found." : "Add a phone number recruiters can reach you on." });
  issues.push({ check: "Location", ok: hasLocation, detail: hasLocation ? "Location found." : "Add your city (and country, if applying abroad) — city alone is enough; never put your full home address." });

  /* ---- Professional summary ---- */
  const summaryWords = wordsOf(input.summary || "").length;
  const summaryPoints = summaryWords >= 25 ? 8 : summaryWords > 0 ? 3 : 0;
  push(
    "Professional summary",
    summaryPoints,
    8,
    summaryWords === 0
      ? "No summary found."
      : `Summary is ${summaryWords} words (${summaryWords >= 25 ? "at least 25 words" : "under 25 words"}).`
  );
  issues.push({
    check: "Professional summary",
    ok: summaryWords >= 25,
    detail:
      summaryWords === 0
        ? "Add a 2–3 line professional summary under your name, tailored to the role you want."
        : summaryWords < 25
          ? `Your summary is only ${summaryWords} words — expand it to about 25–60 words covering your role, key skills and one real strength.`
          : `Summary is ${summaryWords} words — a reasonable length for the top of a resume.`,
  });

  /* ---- Employment dates (blank placeholder entries ignored) ---- */
  const jobs = input.experience.filter((e) => e.title || e.company || e.bullets);
  // A job counts as dated when it has a start date and an end date, or an
  // end date of "Present"/"Current" (a missing end date is not excused).
  const properlyDated = jobs.filter(
    (e) =>
      e.start.trim().length > 0 &&
      (PRESENT_ENDS.has(e.end.trim().toLowerCase()) || e.end.trim().length > 0)
  );
  const undated = jobs.filter((e) => !properlyDated.includes(e));
  const datesPoints = jobs.length === 0 ? 0 : properlyDated.length === jobs.length ? 8 : properlyDated.length > 0 ? 4 : 0;
  push(
    "Employment dates",
    datesPoints,
    8,
    jobs.length === 0
      ? "No work experience entries found."
      : `${properlyDated.length} of ${jobs.length} job(s) have a start date and an end date (or "Present"/"Current").`
  );
  issues.push({
    check: "Employment dates",
    ok: jobs.length > 0 && undated.length === 0,
    detail:
      jobs.length === 0
        ? "No work experience entries yet — add each role with its start and end dates (use “Present” for a current role)."
        : undated.length === 0
          ? "Every job has a start date and an end date (or “Present” for a current role)."
          : `Missing dates on: ${undated.map((e) => e.title || e.company || "an unnamed role").join(", ")} — add the start date and the end date (or “Present” if you still hold the role). Dates are never guessed; use your real dates.`,
  });
  /* ---- Education completeness (blank placeholder entries ignored) ---- */
  const edus = input.education.filter((e) => e.degree || e.school || e.details);
  const completeEdus = edus.filter((e) => e.degree.trim() && e.school.trim() && e.year.trim());
  const incompleteEdus = edus.filter((e) => !completeEdus.includes(e));
  const eduPoints = edus.length === 0 ? 0 : completeEdus.length === edus.length ? 8 : completeEdus.length > 0 ? 4 : 0;
  push(
    "Education details",
    eduPoints,
    8,
    edus.length === 0
      ? "No education entries found."
      : `${completeEdus.length} of ${edus.length} education entries have a degree, school and year.`
  );
  issues.push({
    check: "Education details",
    ok: edus.length > 0 && incompleteEdus.length === 0,
    detail:
      edus.length === 0
        ? "Add your education: degree, school or university, and year for each qualification."
        : incompleteEdus.length === 0
          ? "Every education entry has a degree, school and year."
          : `Incomplete entries: ${incompleteEdus.map((e) => e.degree || e.school || "an unnamed entry").join(", ")} — fill in whichever of degree, school or year is missing. Only list qualifications you truly hold.`,
  });

  /* ---- Bullets: verbs, quantification, duplicates, repeated verbs ---- */
  const allBullets = jobs.flatMap((e) => bulletLines(e.bullets));
  const verbBullets = allBullets.filter(isActionVerbStart);
  const quantifiedBullets = allBullets.filter((b) => /\d/.test(b));
  const verbRate = allBullets.length ? verbBullets.length / allBullets.length : 0;
  const quantRate = allBullets.length ? quantifiedBullets.length / allBullets.length : 0;
  push(
    "Action verbs",
    Math.round(verbRate * 8),
    8,
    allBullets.length === 0
      ? "No achievement bullets found."
      : `${verbBullets.length} of ${allBullets.length} bullets start with a strong action verb.`
  );
  push(
    "Quantified results",
    Math.round(quantRate * 7),
    7,
    allBullets.length === 0
      ? "No achievement bullets found."
      : `${quantifiedBullets.length} of ${allBullets.length} bullets contain numbers. Add only numbers that are true.`
  );
  const weakBullets = allBullets.filter((b) => !isActionVerbStart(b));
  issues.push({
    check: "Bullets start with action verbs",
    ok: allBullets.length > 0 && weakBullets.length === 0,
    detail:
      allBullets.length === 0
        ? "No achievement bullets found — describe each role as short lines starting with a verb (Built, Managed, Delivered…)."
        : weakBullets.length === 0
          ? "Every bullet starts with a strong action verb."
          : `These bullets do not start with a strong action verb: ${weakBullets.slice(0, 3).map((b) => `“${b.slice(0, 60)}”`).join("; ")}${weakBullets.length > 3 ? `, and ${weakBullets.length - 3} more` : ""} — rewrite the opening with a verb that matches what you actually did.`,
  });

  const seen = new Map<string, number>();
  for (const b of allBullets) {
    const key = normaliseBullet(b);
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const duplicates = [...seen.entries()].filter(([, n]) => n > 1).map(([k]) => k);
  const verbCounts = new Map<string, number>();
  for (const b of allBullets) {
    const v = openingVerb(b);
    if (v) verbCounts.set(v, (verbCounts.get(v) ?? 0) + 1);
  }
  const overused = [...verbCounts.entries()]
    .filter(([, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1]);
  const originalityPoints = allBullets.length === 0 ? 0 : duplicates.length === 0 && overused.length === 0 ? 8 : duplicates.length > 0 && overused.length > 0 ? 0 : 4;
  push(
    "Originality (no repeats)",
    originalityPoints,
    8,
    allBullets.length === 0
      ? "No achievement bullets found."
      : duplicates.length === 0 && overused.length === 0
        ? "No duplicate bullets and no opening verb used 3 or more times."
        : `${duplicates.length} duplicate bullet(s); ${overused.length} verb(s) used 3+ times.`
  );
  issues.push({
    check: "No duplicate bullets",
    ok: duplicates.length === 0,
    detail:
      duplicates.length === 0
        ? "No bullet appears twice."
        : `Repeated bullet(s): ${duplicates.slice(0, 3).map((d) => `“${d.slice(0, 60)}”`).join("; ")} — keep the strongest version once and delete the rest.`,
  });
  issues.push({
    check: "Varied opening verbs",
    ok: overused.length === 0,
    detail:
      overused.length === 0
        ? "No opening verb is used 3 or more times."
        : `Overused opening verb(s): ${overused.map(([v, n]) => `“${v}” × ${n}`).join(", ")} — vary the verbs so the resume does not read as repetitive. Only use a verb for work you actually did.`,
  });

  /* ---- Job titles: single generic word flagged, never rewritten ---- */
  const genericTitles = jobs
    .map((e) => e.title.trim())
    .filter((t) => t.length > 0 && !t.includes(" ") && GENERIC_TITLES.has(t.toLowerCase()));
  push(
    "Clear job titles",
    jobs.length === 0 ? 0 : genericTitles.length === 0 ? 5 : 0,
    5,
    jobs.length === 0
      ? "No job titles found."
      : genericTitles.length === 0
        ? "No job title is a single generic word."
        : `${genericTitles.length} title(s) are a single generic word.`
  );
  issues.push({
    check: "Specific job titles",
    ok: genericTitles.length === 0,
    detail:
      genericTitles.length === 0
        ? "Job titles look specific enough."
        : `Consider being more specific (e.g. add function or seniority) for: ${genericTitles.join(", ")}. Your title is not rewritten here — only you should change it, and only to a title you truly held.`,
  });

  /* ---- Relevant skills vs the best-matching SKILL_BANK category ---- */
  const category = categoryForRole(input.role);
  const categorySkills = SKILL_BANK[category] ?? SKILL_BANK.general;
  const skillsLow = (input.skills || "").toLowerCase();
  const presentSkills = categorySkills.filter((s) => skillPresent(skillsLow, s));
  const missingCategorySkills = categorySkills.filter((s) => !skillPresent(skillsLow, s));
  const coverage = categorySkills.length ? presentSkills.length / categorySkills.length : 0;
  push(
    "Relevant skills",
    Math.round(coverage * 10),
    10,
    `Best-matching category for “${input.role || "no role given"}”: ${category} — ${presentSkills.length} of ${categorySkills.length} commonly-screened skills found in your skills list.`
  );
  issues.push({
    check: "Relevant skills for the role",
    ok: coverage >= 0.5,
    detail:
      missingCategorySkills.length === 0
        ? `Your skills list covers the commonly-screened skills for the ${category} category.`
        : `Commonly-screened ${category} skills not found in your skills list: ${missingCategorySkills.join(", ")} — add only skills you truly have.`,
  });

  /* ---- Spelling and formatting (grammarCheck; fixes never auto-applied) ---- */
  const grammarText = [input.summary, ...allBullets].filter(Boolean).join("\n");
  const grammar = grammarCheck(grammarText);
  const mechanical = grammar.issues.filter((i) => i.type !== "Clean");
  const counts = new Map<string, number>();
  for (const i of mechanical) counts.set(i.type, (counts.get(i.type) ?? 0) + 1);
  const mechanicalErrors = mechanical.filter((i) =>
    ["Spelling", "Punctuation", "Spacing", "Capitalisation"].includes(i.type)
  ).length;
  // Empty text is not "clean": grammarCheck reports no issues on empty input,
  // which would otherwise award full spelling points to a blank resume.
  const hasTextToCheck = grammarText.trim().length > 0;
  const spellingPoints = !hasTextToCheck ? 0 : mechanicalErrors === 0 ? 8 : mechanicalErrors <= 2 ? 5 : mechanicalErrors <= 5 ? 3 : 0;
  push(
    "Spelling & formatting",
    spellingPoints,
    8,
    !hasTextToCheck
      ? "Nothing written yet to check — write a summary or achievement bullets first."
      : mechanical.length === 0
        ? "No common spelling or formatting issues found by the basic checker."
        : `Issues by type: ${[...counts.entries()].map(([t, n]) => `${t} × ${n}`).join(", ")}. A human proofread is still recommended.`
  );
  issues.push({
    check: "Spelling & formatting",
    ok: hasTextToCheck && mechanicalErrors === 0,
    detail:
      !hasTextToCheck
        ? "Nothing written yet to check — write a summary or achievement bullets first."
        : mechanical.length === 0
          ? "No common issues found by the basic checker. A human proofread is still recommended — this free check covers common patterns only."
          : `Issue counts by type: ${[...counts.entries()].map(([t, n]) => `${t} × ${n}`).join(", ")}. See the optional corrected-text suggestion below — it is a suggestion to copy and edit, not an automatic change.`,
  });

  /* ---- Length bands ---- */
  const fullText = [
    input.headline,
    input.summary,
    ...jobs.flatMap((e) => [e.title, e.company, e.bullets]),
    ...edus.flatMap((e) => [e.degree, e.school, e.details]),
    input.skills,
    input.certifications,
    input.projects,
    input.languages,
  ].join(" ");
  const totalWords = wordsOf(fullText).length;
  const lengthPoints = totalWords >= 250 && totalWords <= 1200 ? 5 : totalWords > 1200 ? 3 : 2;
  push(
    "Length",
    lengthPoints,
    5,
    `About ${totalWords} words — ${totalWords < 250 ? "thin (under 250)" : totalWords > 1200 ? "long (over 1200)" : "healthy for 1–2 pages (250–1200)"}.`
  );
  issues.push({
    check: "Resume length",
    ok: totalWords >= 250 && totalWords <= 1200,
    detail:
      totalWords < 250
        ? `Only about ${totalWords} words — thin for most roles. Add real experience, projects or skills detail (only true content) to reach roughly 350–800 words.`
        : totalWords > 1200
          ? `About ${totalWords} words — long for most roles. Trim older or less relevant detail and keep the strongest, most recent achievements.`
          : `About ${totalWords} words — a healthy range for a 1–2 page resume.`,
  });

  /* ---- Job-description coverage (only when a JD is supplied) ---- */
  const jd = (jdText || "").trim();
  if (jd) {
    const ats = analyzeResume(buildResumeText(input), jd);
    push(
      "Job-description coverage",
      Math.round(ats.keywordRate * 12),
      12,
      `${Math.round(ats.keywordRate * 100)}% of the job description's key terms appear in this resume; ${ats.matchedSkills.length} matched skill(s), ${ats.missingSkills.length} missing skill(s).`
    );
    issues.push({
      check: "Job-description keyword coverage",
      ok: ats.keywordRate >= 0.5,
      detail:
        ats.matchedSkills.length > 0 || ats.missingSkills.length > 0
          ? `Matched skills: ${ats.matchedSkills.join(", ") || "none"}. Missing skills (add only ones you truly have): ${ats.missingSkills.join(", ") || "none"}. Keyword coverage: ${Math.round(ats.keywordRate * 100)}%.`
          : `Keyword coverage: ${Math.round(ats.keywordRate * 100)}% — mirror the posting's own wording for experience you genuinely have.`,
    });
  }

  const total = breakdown.reduce((sum, b) => sum + b.points, 0);
  const score = Math.max(2, Math.min(97, total));
  return { score, breakdown, issues };
}

export interface ResumeQualityProps {
  input: ResumeQualityInput;
  jdText?: string;
}

export default function ResumeQuality({ input, jdText }: ResumeQualityProps) {
  const [internalJd, setInternalJd] = useState("");
  // When the caller passes jdText (even an empty string), it owns the JD.
  // Otherwise this card keeps its own pasted-JD textarea.
  const effectiveJd = jdText !== undefined ? jdText : internalJd;

  const review = useMemo(
    () => reviewResume(input, effectiveJd.trim() ? effectiveJd : undefined),
    [input, effectiveJd]
  );
  const maxScore = useMemo(
    () => review.breakdown.reduce((sum, b) => sum + b.max, 0),
    [review]
  );
  const jdCoverage = useMemo(() => {
    if (!effectiveJd.trim()) return null;
    return analyzeResume(buildResumeText(input), effectiveJd);
  }, [input, effectiveJd]);

  const grammarSuggestion = useMemo(() => {
    const jobs = input.experience.filter((e) => e.title || e.company || e.bullets);
    const text = [input.summary, ...jobs.flatMap((e) => bulletLines(e.bullets))]
      .filter(Boolean)
      .join("\n");
    if (!text.trim()) return null;
    const result = grammarCheck(text);
    const real = result.issues.filter((i) => i.type !== "Clean");
    if (real.length === 0) return null;
    return result.fixed;
  }, [input]);

  const passed = review.issues.filter((i) => i.ok).length;

  return (
    <Card title="Resume quality review — deeper checks">
      <div className="space-y-5 text-sm leading-relaxed text-slate-300">
        <div>
          <p className="text-2xl font-bold text-white">
            Quality score: {review.score} / {maxScore}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {passed} of {review.issues.length} checks pass.
            {effectiveJd.trim()
              ? " Scored out of 97 with a job description."
              : " Scored out of 85 without a job description — paste one below (or pass jdText) to add the 12-point job-description coverage."}
          </p>
          <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-xs leading-relaxed text-amber-100/90">
            An estimate for this resume only — different employers use different ATS
            systems, so no score guarantees an ATS pass or a job interview.
          </p>
        </div>

        <div>
          <p className="mb-2 font-semibold text-white">Score breakdown</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Component</th>
                  <th className="py-2 pr-3 font-semibold">Points</th>
                  <th className="py-2 font-semibold">What it measures</th>
                </tr>
              </thead>
              <tbody>
                {review.breakdown.map((b) => (
                  <tr key={b.label} className="border-b border-white/5 align-top">
                    <td className="py-2 pr-3 font-semibold text-white">{b.label}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      {b.points} / {b.max}
                    </td>
                    <td className="py-2 text-slate-400">{b.detail}</td>
                  </tr>
                ))}
                <tr className="font-semibold text-white">
                  <td className="py-2 pr-3">Total</td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {review.score} / {maxScore}
                  </td>
                  <td className="py-2 text-slate-400">
                    Sum of the rows above, clamped to 2–97.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Formula: Contact (email 4 + phone 4 + location 2) + Summary (≥25 words 8,
            1–24 words 3) + Employment dates (all 8, some 4) + Education (all complete
            8, some 4) + Action verbs (verb-start share × 8) + Quantified results
            (share with numbers × 7) + Originality (no repeats 8, one problem 4) +
            Clear titles (5) + Relevant skills (category coverage × 10) + Spelling
            &amp; formatting (0 errors 8, 1–2 errors 5, 3–5 errors 3, 6+ errors 0) +
            Length (250–1200 words 5, over 1200 words 3, under 250 words 2)
            {effectiveJd.trim()
              ? " + Job-description coverage (keyword rate × 12)."
              : "."}{" "}
            Total clamped to 2–97.
          </p>
        </div>

        <div>
          <p className="mb-2 font-semibold text-white">Checks</p>
          <ul className="space-y-1.5">
            {review.issues.map((issue, i) => (
              <li key={i}>
                {issue.ok ? "✓" : "✗"}{" "}
                <span className="font-semibold text-white">{issue.check}:</span>{" "}
                {issue.detail}
              </li>
            ))}
          </ul>
        </div>

        {jdCoverage && (
          <div>
            <p className="mb-2 font-semibold text-white">
              Job-description coverage ({Math.round(jdCoverage.keywordRate * 100)}% of
              key terms)
            </p>
            {jdCoverage.matchedSkills.length > 0 && (
              <p>
                <span className="font-semibold text-white">Matched skills:</span>{" "}
                {jdCoverage.matchedSkills.join(", ")}
              </p>
            )}
            {jdCoverage.missingSkills.length > 0 && (
              <p className="mt-1">
                <span className="font-semibold text-white">
                  Missing skills (add only ones you truly have):
                </span>{" "}
                {jdCoverage.missingSkills.join(", ")}
              </p>
            )}
            {jdCoverage.matchedSkills.length === 0 &&
              jdCoverage.missingSkills.length === 0 && (
                <p className="text-slate-400">
                  No lexicon skills were detected in this job description, so only
                  keyword coverage is reported.
                </p>
              )}
          </div>
        )}

        {jdText === undefined && (
          <Field label="Paste a job description (optional — adds JD coverage to the score)">
            <textarea
              className={inputCls}
              rows={4}
              value={internalJd}
              onChange={(e) => setInternalJd(e.target.value)}
              placeholder="Paste the job posting here…"
            />
          </Field>
        )}

        {grammarSuggestion && (
          <div>
            <p className="mb-2 font-semibold text-white">
              Optional corrected-text suggestion (summary + bullets)
            </p>
            <p className="mb-2 text-xs leading-relaxed text-slate-500">
              Suggestion only — nothing has been changed in your resume. Copy it,
              edit it, and paste back only what is true.
            </p>
            <textarea
              className={inputCls}
              rows={5}
              readOnly
              value={grammarSuggestion}
            />
            <div className="mt-2">
              <CopyButton text={grammarSuggestion} label="Copy suggestion" />
            </div>
          </div>
        )}

        <p className="text-xs leading-relaxed text-slate-500">
          🔒 Private by design: this review runs entirely in your browser. No
          network calls are made, nothing is uploaded, and no facts,
          qualifications or numbers are ever added to your resume.
        </p>
      </div>
    </Card>
  );
}
