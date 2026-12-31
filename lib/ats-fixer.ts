import { improveBullet, COMMON_MISSPELLINGS } from "./career";
import type { ParsedResume } from "./resume-import";

/**
 * ATS Resume Fixer — rule-based, in-browser only.
 * It never invents facts: it standardises headings and order, cleans
 * formatting artefacts, dedupes skills and bullets, and strengthens weak
 * bullet openings with the same rules as the Bullet Improver. Anything
 * that needs the applicant's own facts (numbers, missing skills) is
 * reported as "still needs you" instead of being guessed.
 */

function clean(s: string): string {
  return s
    .replace(/[│─═|]{2,}/g, " ")
    .replace(/[•·]/g, "•")
    .replace(/\s+/g, " ")
    .trim();
}

function fixSpelling(s: string): string {
  let out = s;
  for (const [wrong, right] of Object.entries(COMMON_MISSPELLINGS)) {
    out = out.replace(new RegExp(`\\b${wrong}\\b`, "gi"), right);
  }
  return out;
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase().trim();
    if (key && !seen.has(key)) { seen.add(key); out.push(item.trim()); }
  }
  return out;
}

function splitSkills(skills: string): string[] {
  return dedupe(skills.split(/[,;\n•]+/).map((s) => clean(s)).filter(Boolean));
}

function splitLines(s: string): string[] {
  return dedupe(s.split(/\n+/).map((l) => clean(l.replace(/^[-•*]\s*/, ""))).filter(Boolean));
}

export interface FixerResult {
  text: string;
  fixes: string[];
  remaining: string[];
  stats: { wordsBefore: number; wordsAfter: number; bulletsFixed: number; duplicatesRemoved: number };
}

export function buildFixedResume(p: ParsedResume): FixerResult {
  const fixes: string[] = [];
  const remaining: string[] = [];
  let bulletsFixed = 0;
  let duplicatesRemoved = 0;

  const lines: string[] = [];
  const push = (s: string) => { if (s.trim()) lines.push(s.trim()); };

  if (p.name) push(p.name.toUpperCase());
  if (p.headline) push(clean(fixSpelling(p.headline)));
  const contact = [p.location, p.phone, p.email, p.linkedin, p.portfolio].map((s) => clean(s)).filter(Boolean);
  if (contact.length) push(contact.join(" | "));
  if (!p.email) remaining.push("Add a professional email address near the top — ATS parsers and recruiters both look for it.");
  if (!p.phone) remaining.push("Add a phone number near the top.");
  lines.push("");

  if (p.summary) {
    push("PROFESSIONAL SUMMARY");
    push(fixSpelling(clean(p.summary)));
    lines.push("");
  } else {
    remaining.push("Add a 2–3 line professional summary under your name, tailored to the role you are applying for.");
  }

  if (p.experience.length) {
    push("WORK EXPERIENCE");
    for (const job of p.experience) {
      const head = [job.title, job.company].map((s) => clean(s)).filter(Boolean).join(" | ");
      const start = clean(job.start);
      const end = clean(job.end);
      // Never default a missing end date to "Present": a past job must not
      // be rendered as current employment. Leave the date open and flag it.
      if (start && !end) {
        remaining.push(`Add an end date for your role as ${clean(job.title) || "an employee"} at ${clean(job.company) || "that employer"} — it was left blank rather than assumed to be current.`);
      }
      const dates = [start, end].filter(Boolean).join(" - ");
      push([head, dates].filter(Boolean).join(" | "));
      const seenBullets = new Set<string>();
      for (const raw of job.bullets.split(/\n+/)) {
        const b = clean(fixSpelling(raw.replace(/^[-•*]\s*/, "")));
        if (!b) continue;
        const key = b.toLowerCase();
        if (seenBullets.has(key)) { duplicatesRemoved++; continue; }
        seenBullets.add(key);
        const improved = improveBullet(b);
        if (improved !== b) bulletsFixed++;
        push(`- ${improved}`);
      }
      lines.push("");
    }
  } else {
    remaining.push("No work experience section was detected — check the upload, or add your jobs manually.");
  }

  const skills = splitSkills(p.skills);
  if (skills.length) {
    push("SKILLS");
    push(skills.join("; "));
    lines.push("");
  } else {
    remaining.push("Add a Skills section with 8–14 skills you genuinely have, using the job posting's exact tool names.");
  }

  if (p.certifications) {
    push("CERTIFICATIONS");
    for (const c of splitLines(p.certifications)) push(`- ${c}`);
    lines.push("");
  }
  if (p.education.length) {
    push("EDUCATION");
    for (const e of p.education) {
      push(`- ${[clean(e.degree), clean(e.school), clean(e.year)].filter(Boolean).join(" - ")}${e.details ? ` (${clean(e.details)})` : ""}`);
    }
    lines.push("");
  }
  if (p.projects) {
    push("PROJECTS");
    for (const pr of splitLines(p.projects)) push(`- ${pr}`);
    lines.push("");
  }
  if (p.languages) {
    push("LANGUAGES");
    push(clean(p.languages));
    lines.push("");
  }
  if (p.volunteer) {
    push("VOLUNTEER WORK");
    for (const v of splitLines(p.volunteer)) push(`- ${v}`);
    lines.push("");
  }
  if (clean(p.references)) {
    remaining.push("References were not carried over into the fixed version — re-add them if you want them on the fixed resume.");
  }

  // Experience bullets without a number — the fixer cannot invent these.
  const expBullets = p.experience.flatMap((j) => j.bullets.split(/\n+/).map((b) => b.trim()).filter(Boolean));
  const noNumber = expBullets.filter((b) => !/\d/.test(b)).length;
  if (expBullets.length && noNumber) {
    remaining.push(`${noNumber} of ${expBullets.length} experience bullets carry no number. Add a true count, percentage, time saved or amount to each — numbers are the strongest credibility signal, and this tool will not invent them.`);
  }
  const longBullets = expBullets.filter((b) => b.split(/\s+/).length > 35).length;
  if (longBullets) remaining.push(`${longBullets} bullet(s) run over 35 words — split each into two shorter achievement lines.`);

  // The claimed order must match the sections actually present: claiming a
  // Certifications heading when the resume has none overpromises the fix.
  const presentOrder = [
    p.summary ? "Summary" : "",
    p.experience.length ? "Work Experience" : "",
    skills.length ? "Skills" : "",
    clean(p.certifications) ? "Certifications" : "",
    p.education.length ? "Education" : "",
  ].filter(Boolean);
  if (presentOrder.length) fixes.push(`Standard ATS headings in a fixed order (${presentOrder.join(", ")}) — parsers file sections correctly.`);
  fixes.push("Single-column plain text: no tables, text boxes, graphics or multi-column layout to scramble a parser.");
  if (bulletsFixed) fixes.push(`${bulletsFixed} weak bullet opening(s) strengthened (e.g. "responsible for" → "Managed", "provided" → "Delivered") without changing the facts.`);
  if (duplicatesRemoved) fixes.push(`${duplicatesRemoved} duplicate bullet(s) removed.`);
  if (skills.length) fixes.push("Skills deduped and written as one clean semicolon-separated list so every skill is parsed.");

  const text = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  return {
    text,
    fixes,
    remaining,
    stats: {
      wordsBefore: p.rawText.split(/\s+/).filter(Boolean).length,
      wordsAfter: text.split(/\s+/).filter(Boolean).length,
      bulletsFixed,
      duplicatesRemoved,
    },
  };
}

export function fixedResumeToHtml(text: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const body = text.split("\n").map((line) => {
    if (!line.trim()) return "<p>&nbsp;</p>";
    if (/^[A-Z][A-Z '&-]+$/.test(line.trim()) && line.trim().length < 40) return `<p><b>${esc(line.trim())}</b></p>`;
    return `<p>${esc(line)}</p>`;
  }).join("");
  return `<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt">${body}</body></html>`;
}
