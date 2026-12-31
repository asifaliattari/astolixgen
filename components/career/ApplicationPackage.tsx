"use client";

import { useMemo, useState } from "react";
import { ACTION_VERBS, analyzeResume, improveBullet, type AtsResult } from "@/lib/career";
import { Card, CopyButton, Field, PrivacyNote, HonestAiNote, btnGhost, btnPrimary, downloadFile, inputCls } from "./ui";

/**
 * Phase E — Application package ("Next steps" step of the resume builder).
 *
 * Everything in this component runs locally in the browser: no data is sent
 * anywhere by this package. Nothing generates without a click, and nothing
 * here re-asks for resume fields — every section is prefilled from the
 * resume the user already built. AI is available only via the linked
 * dedicated tools, which disclose their own sending.
 *
 * Honesty rules, mirrored from CoverLetter / EmailGenerator / lib/career:
 * - Only the user's own facts are used; placeholders mark anything missing.
 * - improveBullet() rewrites wording only — it never adds facts.
 * - Suggestions are shown side-by-side and are never auto-applied.
 * - No score, suggestion or question guarantees an ATS pass or interview.
 */

export interface ApplicationExperience {
  title: string;
  company: string;
  start: string;
  end: string;
  /** One bullet per line when a string, or one entry per bullet when an array. */
  bullets: string | string[];
}

export interface ApplicationEducation {
  degree: string;
  school: string;
  year: string;
}

export interface ApplicationResumeData {
  name: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  role: string;
  years: string;
  summary: string;
  experience: ApplicationExperience[];
  education: ApplicationEducation[];
  /** Comma/newline separated when a string, or one entry per skill when an array. */
  skills: string | string[];
  certifications: string | string[];
  projects: string | string[];
  languages: string | string[];
  /** Country slug as used by the builder (e.g. "italy", "pakistan"). */
  country: string;
}

export interface ApplicationPackageProps {
  resumeData: ApplicationResumeData;
  /** Plain-text resume, as the builder's buildText produces. Used for the keyword match. */
  resumeText: string;
}

function toList(value: string | string[], splitOnComma = false): string[] {
  const items = Array.isArray(value) ? value : value.split("\n");
  const flat = splitOnComma ? items.flatMap((item) => item.split(",")) : items;
  return flat.map((item) => item.trim()).filter(Boolean);
}

function toBullets(value: string | string[]): string[] {
  return toList(value).map((b) => b.replace(/^[-•*\s]+/, "").trim()).filter(Boolean);
}

function stripTrailingPeriod(text: string): string {
  return text.trim().replace(/\.$/, "");
}

const ITALY_GDPR_LINE =
  "Autorizzo il trattamento dei miei dati personali ai sensi del D.lgs 196/2003 e del GDPR (Regolamento UE 2016/679).";

type Tone = "professional" | "warm" | "confident" | "formal";
type LetterLength = "standard" | "short";
type EmailVersion = "short" | "medium" | "formal";

export default function ApplicationPackage({ resumeData, resumeText }: ApplicationPackageProps) {
  const d = resumeData;

  const skills = useMemo(() => toList(d.skills, true), [d.skills]);
  const topSkills = useMemo(() => skills.slice(0, 3), [skills]);
  const roleLabel = d.role || d.headline || "[Job Title]";
  const nameLabel = d.name || "[Your Name]";
  const contactLine = [d.email, d.phone].filter(Boolean).join(" · ");

  // Strongest bullet = first bullet carrying a real number, else the first bullet.
  const strongestBullet = useMemo(() => {
    const all = d.experience.flatMap((job) => toBullets(job.bullets));
    return all.find((b) => /\d/.test(b)) ?? all[0] ?? "";
  }, [d.experience]);

  /* ---------------- Section 1 — Tailored cover letter ---------------- */
  const [company, setCompany] = useState("");
  const [manager, setManager] = useState("");
  const [tone, setTone] = useState<Tone>("professional");
  const [length, setLength] = useState<LetterLength>("standard");
  const [source, setSource] = useState("");
  const [letter, setLetter] = useState("");

  const generateLetter = () => {
    const companyLabel = company || "[Company Name]";
    const greeting = manager ? `Dear ${manager},` : "Dear Hiring Manager,";
    const skillLine = topSkills.length
      ? `My strengths in ${topSkills.join(", ")} match the core of what this role requires, and I would welcome the chance to show you the work behind those claims.`
      : "The requirements of this role match my experience closely, and I would welcome the chance to discuss how I can contribute.";
    const achievementLine = strongestBullet
      ? `One result I am proud of: ${stripTrailingPeriod(strongestBullet)}. It reflects how I work — carefully, measurably, and with the team's goal in front of me.`
      : "";
    const opener =
      length === "short"
        ? `I am applying for the ${roleLabel} position at ${companyLabel}. ${d.role ? `I currently work as ${d.role}${d.years ? `, with ${d.years} of experience` : ""}. ` : ""}${skillLine}`
        : `I am writing to apply for the ${roleLabel} position at ${companyLabel}${source ? `, which I saw ${source}` : ""}. ${d.role ? `I currently work as ${d.role}${d.years ? ` and bring ${d.years} of experience` : ""}. ` : ""}This letter summarises why I believe I fit the role — and my resume carries the detail behind every claim in it.`;
    const middle = length === "short" ? achievementLine : `${skillLine}${achievementLine ? `\n\n${achievementLine}` : ""}`;
    const closer =
      tone === "warm"
        ? `I would genuinely enjoy the chance to speak with you about the role. Thank you for your time and consideration — I hope we can talk soon.`
        : tone === "confident"
          ? `I am confident I can contribute to ${companyLabel} from the first month. I welcome the opportunity to discuss my application in an interview at your convenience. Thank you for your consideration.`
          : `I would welcome the opportunity to discuss my application in an interview. Thank you for your time and consideration.`;
    const italyNote = d.country === "italy" ? `\n\n${ITALY_GDPR_LINE}` : "";
    setLetter(
      `${greeting}\n\n${opener}\n\n${middle}\n\n${closer}\n\n${tone === "formal" ? "Yours faithfully," : "Kind regards,"}\n${nameLabel}${contactLine ? `\n${contactLine}` : ""}${italyNote}`
    );
  };

  /* ---------------- Section 2 — Professional application email ---------------- */
  const [emailCompany, setEmailCompany] = useState("");
  const [addressedTo, setAddressedTo] = useState("");
  const [jobRef, setJobRef] = useState("");
  const [emailVersion, setEmailVersion] = useState<EmailVersion>("medium");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const generateEmail = () => {
    const companyLabel = emailCompany || "[Company]";
    const to = addressedTo || "Hiring Manager";
    const sign = emailVersion === "formal" ? "Yours faithfully" : "Kind regards";
    const sig = `\n${sign},\n${nameLabel}${d.phone ? `\n${d.phone}` : ""}`;
    const subject = `Application for ${roleLabel}${jobRef ? ` — Ref: ${jobRef}` : ""} | ${nameLabel}`;
    const body =
      emailVersion === "short"
        ? `Dear ${to},\n\nI am applying for the ${roleLabel} position${jobRef ? ` (reference: ${jobRef})` : ""} at ${companyLabel}. My resume and cover letter are attached. I meet the core requirements of the role and would welcome an interview.\n${sig}`
        : `Dear ${to},\n\nI am pleased to apply for the ${roleLabel} position at ${companyLabel}${jobRef ? ` (reference: ${jobRef})` : ""}. After reading the requirements carefully, I believe my experience matches the role well, and I have attached my resume and cover letter for your review.\n\nKey points from my background are detailed in the attachments; I would be glad to discuss them in an interview at your convenience. Thank you for considering my application.\n${sig}`;
    setEmailSubject(subject);
    setEmailBody(body);
  };

  /* ---------------- Section 3 — Keyword match ---------------- */
  const [jdText, setJdText] = useState("");
  const [atsResult, setAtsResult] = useState<AtsResult | null>(null);

  const runKeywordMatch = () => {
    setAtsResult(analyzeResume(resumeText, jdText));
  };

  /* ---------------- Section 4 — Achievement improvement ---------------- */
  const [showImprovements, setShowImprovements] = useState(false);
  const jobsWithBullets = useMemo(
    () =>
      d.experience
        .map((job) => ({ job, bullets: toBullets(job.bullets) }))
        .filter((entry) => entry.bullets.length > 0),
    [d.experience]
  );

  /* ---------------- Section 5 — Interview questions ---------------- */
  const [questions, setQuestions] = useState<string[] | null>(null);

  const generateQuestions = () => {
    const list: string[] = [];
    if (topSkills[0]) {
      list.push(`How have you used ${topSkills[0]} in a real project or job, and what was the result?`);
    }
    if (topSkills[1]) {
      list.push(`Walk me through a time you used ${topSkills[1]} to solve a real problem. What did you do, and what changed?`);
    }
    if (topSkills.length < 2) {
      list.push(`What part of working as a ${roleLabel} do you do best, and can you give a real example?`);
    }
    for (const job of d.experience.slice(0, 2)) {
      if (job.title && job.company) {
        list.push(`At ${job.company} as ${job.title}, what was your biggest contribution, and how was it measured?`);
      }
    }
    list.push(
      "Tell me about a time you handled a difficult deadline or a heavy workload. What was the situation, what did you do, and what was the result?",
      "Tell me about a time you disagreed with a colleague or manager. How did you handle it, and what happened next?",
      `Walk me through your resume — starting from your most recent role, why did you make each move, and why this ${roleLabel} role now?`
    );
    setQuestions(list);
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <p className="text-xs leading-relaxed text-slate-400">
        This application package runs entirely in your browser — no data is sent anywhere by
        this package, and nothing here is saved. Your name, role, experience and skills below
        are prefilled from the resume you already built; you never re-enter them. AI is
        available only via the linked dedicated tools: there, the facts you enter are sent
        through the AstolixGen server to OpenAI, are not stored by us, and are limited to
        20 uses per day per visitor.
      </p>

      {/* ---------- Section 1: Tailored cover letter ---------- */}
      <Card title="1 · Tailored cover letter — prefilled from your resume">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company you are applying to">
            <input className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Retail Group (Pvt) Ltd" />
          </Field>
          <Field label="Hiring manager name (optional)">
            <input className={inputCls} value={manager} onChange={(e) => setManager(e.target.value)} placeholder="e.g. Ms. Fatima Noor" />
          </Field>
          <Field label="Tone">
            <select className={inputCls} value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
              <option value="professional">Professional</option>
              <option value="warm">Warm</option>
              <option value="confident">Confident</option>
              <option value="formal">Formal</option>
            </select>
          </Field>
          <Field label="Length">
            <select className={inputCls} value={length} onChange={(e) => setLength(e.target.value as LetterLength)}>
              <option value="standard">Standard</option>
              <option value="short">Short</option>
            </select>
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Where you saw the job (optional)">
            <input className={inputCls} value={source} onChange={(e) => setSource(e.target.value)} placeholder="on LinkedIn / in Dawn / on their careers page" />
          </Field>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Prefilled from your resume: {nameLabel} · {roleLabel}
          {d.years ? ` · ${d.years}` : ""}
          {topSkills.length ? ` · top skills: ${topSkills.join(", ")}` : ""}
          {strongestBullet ? ` · achievement: “${strongestBullet}”` : " · no achievement bullet found yet — add one to your resume first."}
        </p>
        <button type="button" className={`${btnPrimary} mt-4`} onClick={generateLetter}>
          Generate cover letter
        </button>
        {d.country === "italy" && (
          <p className="mt-3 text-xs text-slate-400">
            Italy selected: the GDPR authorisation line Italian employers expect is added to the end of your letter automatically.
          </p>
        )}
        {letter && (
          <div className="mt-5 space-y-3">
            <textarea className={inputCls} rows={16} value={letter} onChange={(e) => setLetter(e.target.value)} aria-label="Generated cover letter — editable" />
            <div className="flex flex-wrap gap-2">
              <CopyButton text={letter} />
              <button type="button" className={btnGhost} onClick={() => downloadFile("cover-letter.txt", letter)}>
                Download .txt
              </button>
              <a href="/tools/cover-letter-generator" className={btnGhost}>
                Open the full Cover Letter Generator for the AI version →
              </a>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Edit before sending — read every line and check that every claim is true. A letter
              that sounds like you beats a polished letter that does not.
            </p>
            <HonestAiNote />
          </div>
        )}
      </Card>

      {/* ---------- Section 2: Professional application email ---------- */}
      <Card title="2 · Professional application email — apply for a specific vacancy">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company">
            <input className={inputCls} value={emailCompany} onChange={(e) => setEmailCompany(e.target.value)} />
          </Field>
          <Field label="Addressed to (optional)">
            <input className={inputCls} value={addressedTo} onChange={(e) => setAddressedTo(e.target.value)} placeholder="Ms. Khan / HR Team" />
          </Field>
          <Field label="Job reference (optional)">
            <input className={inputCls} value={jobRef} onChange={(e) => setJobRef(e.target.value)} />
          </Field>
          <Field label="Version">
            <select className={inputCls} value={emailVersion} onChange={(e) => setEmailVersion(e.target.value as EmailVersion)}>
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="formal">Formal</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Prefilled from your resume: {nameLabel} · {roleLabel}
          {d.phone ? ` · ${d.phone}` : ""}
        </p>
        <button type="button" className={`${btnPrimary} mt-4`} onClick={generateEmail}>
          Generate email
        </button>
        {emailBody && (
          <div className="mt-5 space-y-4">
            <Field label="Subject">
              <input className={inputCls} value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
            </Field>
            <Field label="Body">
              <textarea className={inputCls} rows={10} value={emailBody} onChange={(e) => setEmailBody(e.target.value)} aria-label="Generated application email body — editable" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={`Subject: ${emailSubject}\n\n${emailBody}`} label="Copy email" />
              <a href="/tools/job-application-email-generator" className={btnGhost}>
                Other email types → Job Application Email Generator
              </a>
            </div>
            <p className="text-xs text-slate-500">
              Attach your resume as a PDF named “YourName-Resume.pdf” before sending — and double-check the company and role names.
            </p>
          </div>
        )}
      </Card>

      {/* ---------- Section 3: Keyword match ---------- */}
      <Card title="3 · Keyword match — check your resume against a job description">
        <Field label="Paste the job description here">
          <textarea
            className={inputCls}
            rows={6}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the full job posting — requirements, skills and responsibilities."
          />
        </Field>
        <button type="button" className={`${btnPrimary} mt-4`} disabled={!jdText.trim() || !resumeText.trim()} onClick={runKeywordMatch}>
          Check keyword match
        </button>
        {!resumeText.trim() && (
          <p className="mt-3 text-xs text-slate-500">Your resume text is empty, so there is nothing to check yet — finish the resume steps above first.</p>
        )}
        {atsResult && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-200">
              Match score: <strong className="text-white">{atsResult.score}/100</strong>
              {" · "}Keyword match: <strong className="text-white">{Math.round(atsResult.keywordRate * 100)}%</strong>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Matched skills ({atsResult.matchedSkills.length})
                </p>
                {atsResult.matchedSkills.length ? (
                  <ul className="space-y-1 text-sm text-slate-200">
                    {atsResult.matchedSkills.map((s) => <li key={s}>✓ {s}</li>)}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">None of the posting&apos;s recognised skills appear in your resume yet.</p>
                )}
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Missing skills ({atsResult.missingSkills.length})
                </p>
                {atsResult.missingSkills.length ? (
                  <ul className="space-y-1 text-sm text-slate-200">
                    {atsResult.missingSkills.map((s) => <li key={s}>· {s}</li>)}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">No missing recognised skills — the posting&apos;s listed skills are all covered.</p>
                )}
              </div>
            </div>
            {atsResult.recommendations.length > 0 && (
              <ul className="space-y-1 text-sm text-slate-300">
                {atsResult.recommendations.map((r, i) => <li key={i}>→ {r}</li>)}
              </ul>
            )}
            <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
              ⚠️ Add only skills you truly have — never claim a skill to raise this score. And
              remember: no score guarantees an ATS pass or an interview.
            </p>
          </div>
        )}
      </Card>

      {/* ---------- Section 4: Achievement improvement ---------- */}
      <Card title="4 · Achievement improvement — wording suggestions, never auto-applied">
        <p className="text-sm text-slate-400">
          Each bullet from your resume is shown next to a suggested rewrite. Nothing here changes
          your resume — copy a suggestion into the builder yourself, and edit it until it is true.
        </p>
        <button type="button" className={`${btnPrimary} mt-4`} disabled={jobsWithBullets.length === 0} onClick={() => setShowImprovements(true)}>
          Show improvement suggestions
        </button>
        {jobsWithBullets.length === 0 && (
          <p className="mt-3 text-xs text-slate-500">No experience bullets found yet — add bullets to a job in the resume steps above first.</p>
        )}
        {showImprovements && (
          <div className="mt-5 space-y-6">
            {jobsWithBullets.map(({ job, bullets }, jobIdx) => (
              <div key={`${job.company}-${job.title}-${jobIdx}`}>
                <p className="mb-3 text-sm font-semibold text-white">
                  {job.title || "[Job title]"}{job.company ? ` — ${job.company}` : ""}
                  {job.start || job.end ? ` (${[job.start, job.end].filter(Boolean).join(" – ")})` : ""}
                </p>
                <div className="space-y-4">
                  {bullets.map((bullet, bulletIdx) => {
                    const improved = improveBullet(bullet);
                    const firstWord = bullet.replace(/^[-•*\s]+/, "").split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "";
                    const hasStrongVerb = ACTION_VERBS.includes(firstWord);
                    const hasNumber = /\d/.test(bullet);
                    const weak = !hasStrongVerb || !hasNumber;
                    return (
                      <div key={bulletIdx} className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Your bullet</p>
                          <p className="text-sm leading-relaxed text-slate-200">{bullet}</p>
                          {weak && (
                            <p className="mt-2 text-xs leading-relaxed text-amber-200">
                              ⚠️ Weak bullet: {!hasStrongVerb && "does not start with a strong action verb. "}
                              {!hasNumber && "has no number — [add your real number] (volume, %, or time saved) only if it is true; never invent one."}
                            </p>
                          )}
                        </div>
                        <div className="rounded-xl border border-accent/25 bg-accent/5 px-4 py-3">
                          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Suggested rewrite (copy manually)</p>
                          <p className="text-sm leading-relaxed text-slate-200">{improved}</p>
                          {improved === bullet ? (
                            <p className="mt-2 text-xs text-slate-500">No wording change suggested — this bullet already starts strongly. Check only whether a real number belongs here.</p>
                          ) : (
                            <p className="mt-2 text-xs text-slate-500">Wording only — no facts added. Edit before using.</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ---------- Section 5: Interview questions ---------- */}
      <Card title="5 · Interview questions — practise from your own resume">
        <p className="text-sm text-slate-400">
          Questions built from your target role, your top skills and your recent jobs — so every
          answer you practise comes from real experience, not invented stories.
        </p>
        <button type="button" className={`${btnPrimary} mt-4`} onClick={generateQuestions}>
          Generate interview questions
        </button>
        {questions && (
          <div className="mt-5 space-y-4">
            <ol className="space-y-2">
              {questions.map((q, i) => (
                <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-slate-200">
                  <span className="mr-2 font-semibold text-white">{i + 1}.</span>
                  {q}
                </li>
              ))}
            </ol>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="mb-2 text-sm font-semibold text-white">Answer with STAR</p>
              <p className="text-sm leading-relaxed text-slate-300">
                <strong className="text-slate-100">S — Situation:</strong> where were you, briefly.{" "}
                <strong className="text-slate-100">T — Task:</strong> what needed doing.{" "}
                <strong className="text-slate-100">A — Action:</strong> what you personally did.{" "}
                <strong className="text-slate-100">R — Result:</strong> what changed, with a real number
                where you have one. Build every answer from real experience — never invent a story,
                a project or a result.
              </p>
            </div>
            <a href="/tools/interview-question-generator" className={btnGhost}>
              More questions → Interview Question Generator
            </a>
          </div>
        )}
      </Card>
    </div>
  );
}
