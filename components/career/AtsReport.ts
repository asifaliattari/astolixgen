/**
 * ATS Checker report helpers — PURE module (no browser APIs, no fetch).
 *
 * Everything here re-derives values from the AtsResult produced by
 * analyzeResume() in lib/career.ts plus the resume text the user supplied,
 * using the SAME definitions as that function (which this module never
 * edits):
 *  - score (job-match) = round(skillRate*45) + round(keywordRate*10)
 *          + structureOk*5 + contact(10/5/0)
 *          + (bullets ? round(verbRate*8) + round(quantRate*7) : 5),
 *    clamped to 2–97.
 *  - score (resume-only, no job description) = round(jdFreeRaw/45*100),
 *    clamped to 2–97, where jdFreeRaw = structureOk*5 + contact(10/5/0)
 *    + (bullets ? round(verbRate*8) + round(quantRate*7) : 5) — the same
 *    JD-independent points, scaled to 100. Skills and keywords are NOT
 *    scored in this mode (there is nothing to match against).
 *  - skillRate = matched/(matched+missing), or keywordRate when the job
 *    description has no recognised skills.
 *  - structureOk = count of ok among checks[1..4] (the four section checks:
 *    summary, experience, education, skills — NOT the formatting check).
 *  - bullets = resume lines longer than 25 chars (lines = text split on
 *    newlines, trimmed, non-empty).
 *  - verbRate / quantRate = share of those bullets starting with a strong
 *    action verb / containing a digit, using the same ACTION_VERBS list.
 *
 * No qualifications, skills, dates or numbers are ever invented here:
 * every suggested correction is a template with an explicit blank for the
 * user to fill with a true value.
 */

import { ACTION_VERBS, detectSectionHeadings, type AtsResult } from "@/lib/career";

export const ATS_DISCLAIMER =
  "This score is an estimate for this resume only — different employers use different ATS systems, so no score guarantees an ATS pass or a job interview.";

export const CONFIRMATION_NOTE =
  "Yes — confirmation required: nothing is auto-applied. The Checker never edits your resume text; copy a correction only if you approve it, and only if it is true.";

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /(\+?\d[\d\s-]{7,}\d)/;

export function splitResumeLines(text: string): string[] {
  return (text || "")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function statementLines(text: string): string[] {
  return splitResumeLines(text).filter((l) => l.length > 25);
}

function startsWithActionVerb(line: string): boolean {
  const first = line
    .replace(/^[-•* ]+/, "")
    .split(/\s+/)[0]
    ?.toLowerCase()
    .replace(/[^a-z]/g, "");
  return !!first && ACTION_VERBS.includes(first);
}

/** Contact presence, using the same patterns as analyzeResume(). */
export function contactPresence(text: string): { email: boolean; phone: boolean } {
  return { email: EMAIL_RE.test(text || ""), phone: PHONE_RE.test(text || "") };
}

// ---------------------------------------------------------------------------
// Step 1 — transparent scoring breakdown
// ---------------------------------------------------------------------------

export interface ScoreRow {
  category: string;
  earned: number;
  /** Null for the flat no-bullets allowance, which has no category max. */
  max: number | null;
  /** True for rows not scored in resume-only mode (skills, keywords). */
  notScored?: boolean;
  calculation: string;
  evidence: string;
}

export interface ScoreBreakdown {
  rows: ScoreRow[];
  rawTotal: number;
  displayedScore: number;
  clampApplied: boolean;
  clampNote: string;
}

export interface KeywordDetail {
  matched: number;
  total: number;
}

export function buildScoreBreakdown(
  result: AtsResult,
  resumeText: string,
  keywordDetail?: KeywordDetail,
): ScoreBreakdown {
  const resumeOnly = result.mode === "resume-only";
  const totalSkills = result.matchedSkills.length + result.missingSkills.length;
  const skillRate =
    totalSkills > 0 ? result.matchedSkills.length / totalSkills : result.keywordRate;
  const skillPoints = Math.round(skillRate * 45);
  const keywordPoints = Math.round(result.keywordRate * 10);

  const sectionChecks = result.checks.slice(1, 5);
  const structureOk = sectionChecks.filter((c) => c.ok).length;
  const structurePoints = structureOk * 5;
  const foundSections = sectionChecks.filter((c) => c.ok).map((c) => c.label.replace(/ section$/, ""));
  const missingSections = sectionChecks.filter((c) => !c.ok).map((c) => c.label.replace(/ section$/, ""));

  const contact = contactPresence(resumeText);
  const contactPoints = contact.email && contact.phone ? 10 : contact.email || contact.phone ? 5 : 0;

  const bullets = statementLines(resumeText);
  const verbCount = bullets.filter(startsWithActionVerb).length;
  const quantCount = bullets.filter((l) => /\d/.test(l)).length;
  const verbPoints = bullets.length ? Math.round((verbCount / bullets.length) * 8) : 0;
  const quantPoints = bullets.length ? Math.round((quantCount / bullets.length) * 7) : 0;
  const noBulletsBonus = bullets.length ? 0 : 5;

  const rows: ScoreRow[] = [
    resumeOnly
      ? {
          category: "Skills",
          earned: 0,
          max: null,
          notScored: true,
          calculation: "Not scored — no job description was provided, so there is nothing to match skills against. Add a job description to measure this.",
          evidence: "No job description provided. Skills are only scored against a posting's recognised skill terms.",
        }
      : {
          category: "Skills",
          earned: skillPoints,
          max: 45,
          calculation:
            totalSkills > 0
              ? `${result.matchedSkills.length} of ${totalSkills} recognised skills matched × 45`
              : "No recognised skills in this job description, so the skills row follows the keyword rate × 45",
          evidence:
            totalSkills > 0
              ? `${result.matchedSkills.length} of ${totalSkills} recognised skills matched` +
                (result.matchedSkills.length ? `: ${result.matchedSkills.join(", ")}` : "") +
                (result.missingSkills.length ? `; missing: ${result.missingSkills.join(", ")}` : "; none missing") +
                (result.unclassifiedJdRequirements?.length
                  ? `; plus ${result.unclassifiedJdRequirements.length} job-description requirement(s) outside the recognised lexicon, listed separately — they do not enter this row, and the Skills score measures recognised-lexicon coverage only`
                  : "")
              : "The job description contained no recognised skill terms, so this row uses the keyword rate instead (same rule as the scoring formula).",
        },
    resumeOnly
      ? {
          category: "Keywords",
          earned: 0,
          max: null,
          notScored: true,
          calculation: "Not scored — keyword overlap cannot be measured without a job description's top words. Add a job description to measure this.",
          evidence: "No job description provided, so no keyword overlap was measured.",
        }
      : {
          category: "Keywords",
          earned: keywordPoints,
          max: 10,
          calculation: `Keyword overlap ${Math.round(result.keywordRate * 100)}% × 10`,
          evidence: keywordDetail
            ? `Keyword overlap ${Math.round(result.keywordRate * 100)}% = ${keywordDetail.matched} of ${keywordDetail.total} top job-description words found in your resume.`
            : `Keyword overlap ${Math.round(result.keywordRate * 100)}% against the job description's top words.`,
        },
    {
      category: "Structure",
      earned: structurePoints,
      max: 20,
      calculation: `${structureOk} of 4 standard section checks passed × 5 points each`,
      evidence:
        `Sections found: ${foundSections.length ? foundSections.join(", ") : "none"}` +
        (missingSections.length ? `; missing: ${missingSections.join(", ")}` : "; all four standard sections found"),
    },
    {
      category: "Contact details",
      earned: contactPoints,
      max: 10,
      calculation: contact.email && contact.phone
        ? "Email and phone both found → 10"
        : contact.email || contact.phone
          ? "Only one of email/phone found → 5"
          : "Neither email nor phone found → 0",
      evidence: contact.email && contact.phone
        ? "Email found, phone found → 10 of 10."
        : contact.email
          ? "Email found, phone missing → 5 of 10."
          : contact.phone
            ? "Phone found, email missing → 5 of 10."
            : "Email missing, phone missing → 0 of 10.",
    },
    {
      category: "Action verbs",
      earned: verbPoints,
      max: 8,
      calculation: bullets.length
        ? `${verbCount} of ${bullets.length} statement lines start with a strong action verb × 8`
        : "No statement lines found → 0 here (see the no-bullets allowance below)",
      evidence: bullets.length
        ? `${verbCount} of ${bullets.length} statement lines start with a strong action verb.`
        : "No lines longer than 25 characters were found, so no action-verb rate could be measured.",
    },
    {
      category: "Measurable results",
      earned: quantPoints,
      max: 7,
      calculation: bullets.length
        ? `${quantCount} of ${bullets.length} statement lines contain numbers × 7`
        : "No statement lines found → 0 here (see the no-bullets allowance below)",
      evidence: bullets.length
        ? `${quantCount} of ${bullets.length} lines contain numbers. Numbers (%, counts, money, time saved) are the strongest credibility signal.`
        : "No lines longer than 25 characters were found, so no measurable-results rate could be measured.",
    },
  ];
  if (!bullets.length) {
    rows.push({
      category: "No-bullets allowance",
      earned: 5,
      max: null,
      calculation: "Flat +5 because no statement lines were detected (scoring-formula rule, not a category score)",
      evidence: "No statement lines detected, so the formula adds a flat 5 points instead of the action-verb and measurable-results rows.",
    });
  }

  const rawTotal = rows.reduce((sum, r) => sum + r.earned, 0);
  let clampApplied: boolean;
  let clampNote: string;
  if (resumeOnly) {
    // rawTotal is the JD-independent total out of 45 (not-scored rows add 0).
    const scaled = Math.round((rawTotal / 45) * 100);
    clampApplied = scaled !== result.score;
    clampNote = clampApplied
      ? `Skills and keywords were not scored (no job description). The scored rows sum to ${rawTotal} out of 45; scaled to a 100-point scale (× 100 ÷ 45) that is ${scaled}, but scores are clamped between 2 and 97, so the displayed score is ${result.score}.`
      : `Skills and keywords were not scored (no job description). The scored rows sum to ${rawTotal} out of 45; scaled to a 100-point scale (× 100 ÷ 45) that is ${result.score}, which equals the displayed score.`;
  } else {
    clampApplied = rawTotal !== result.score;
    clampNote = clampApplied
      ? `The rows sum to ${rawTotal}, but scores are clamped between 2 and 97, so the displayed score is ${result.score}.`
      : `The rows sum to ${rawTotal}, which equals the displayed score — the 2–97 clamp did not change this result.`;
  }

  return { rows, rawTotal, displayedScore: result.score, clampApplied, clampNote };
}

// ---------------------------------------------------------------------------
// Step 2 — "What the checker read" parser preview
// ---------------------------------------------------------------------------

export interface ParserPreview {
  charCount: number;
  wordCount: number;
  lineCount: number;
  hasEmail: boolean;
  hasPhone: boolean;
  headingsFound: string[];
  headingsMissing: string[];
  flags: string[];
}

export function analyzeParserPreview(text: string, checks?: AtsResult["checks"]): ParserPreview {
  const t = text || "";
  const lines = splitResumeLines(t);
  const words = t.split(/\s+/).filter(Boolean).length;
  const contact = contactPresence(t);

  let headingsFound: string[] = [];
  let headingsMissing: string[] = [];
  if (checks && checks.length >= 5) {
    const sectionChecks = checks.slice(1, 5);
    headingsFound = sectionChecks.filter((c) => c.ok).map((c) => c.label.replace(/ section$/, ""));
    headingsMissing = sectionChecks.filter((c) => !c.ok).map((c) => c.label.replace(/ section$/, ""));
  } else {
    // Fallback uses the SAME heading-line rule as analyzeResume()
    // (standalone heading lines only), never whole-text substring matches.
    const found = new Set(detectSectionHeadings(t).map((h) => h.label));
    const shortName: Record<string, string> = {
      "Professional summary": "Summary",
      "Work experience": "Experience",
      Education: "Education",
      Skills: "Skills",
    };
    for (const [label, short] of Object.entries(shortName)) {
      (found.has(label) ? headingsFound : headingsMissing).push(short);
    }
  }

  const flags: string[] = [];
  if (t.trim().length < 120) {
    flags.push(
      `Very little text was read (${t.trim().length} characters) — possible: the file may be scanned, image-only, or mostly empty. If you uploaded a scan, try a clearer photo, or paste the text instead.`,
    );
  }
  if (/�/.test(t)) {
    flags.push(
      "Replacement characters (�) were found in the extracted text — possible: garbled extraction. Check the preview below and paste the text if parts look wrong.",
    );
  }
  /**
   * MERGED-COLUMNS RULE (replaces "any line over 250 chars flags it"):
   * one long paragraph alone is ordinary — a professional summary is
   * often a single 300+ character paragraph — so a single long line
   * NEVER flags. The flag needs corroboration: at least 3 very long
   * lines, or at least 2 very long lines in a text with almost no line
   * structure (fewer than 8 lines). Trade-off, stated honestly: a
   * genuinely merged-columns extraction that yields only 2 long lines
   * inside an otherwise normally structured text will be MISSED by this
   * rule; the old rule caught it at the price of flagging every long
   * summary paragraph. The flag remains a "possible", never a verdict.
   */
  const longLines = lines.filter((l) => l.length > 250).length;
  if (longLines >= 3 || (longLines >= 2 && lines.length < 8)) {
    flags.push(
      `${longLines} very long unbroken line(s) (over 250 characters) with ${lines.length < 8 ? "almost no line structure" : "repeated over-long lines"} — possible: columns or paragraphs were merged during extraction. Check the reading order below.`,
    );
  }
  if (lines.length < 5 && words >= 300) {
    flags.push(
      "The text arrived as almost one block with very few line breaks — possible: line breaks were lost during extraction. The score still uses the words, but section detection may be less reliable.",
    );
  }
  return {
    charCount: t.length,
    wordCount: words,
    lineCount: lines.length,
    hasEmail: contact.email,
    hasPhone: contact.phone,
    headingsFound,
    headingsMissing,
    flags,
  };
}

// ---------------------------------------------------------------------------
// Step 3 — structured issue list (checks + missing skills + weak bullets)
// ---------------------------------------------------------------------------

export interface ReportIssue {
  problem: string;
  why: string;
  correction: string;
  example: string;
  /** Always true on this page: nothing is ever auto-applied. */
  confirmationRequired: true;
  confirmationNote: string;
}

const SECTION_TEMPLATES: Record<string, string> = {
  "Professional summary":
    "Professional Summary: [2–3 lines about your real background, tailored to this role]",
  "Work experience": "Work Experience: [Job title] — [Employer], [Start date] – [End date]",
  Education: "Education: [Qualification] — [Institution], [Year]",
  Skills: "Skills: [list only the skills you genuinely have, separated by commas]",
};

export function buildIssues(result: AtsResult, resumeText: string): ReportIssue[] {
  const issues: ReportIssue[] = [];
  const push = (problem: string, why: string, correction: string, example: string) => {
    issues.push({ problem, why, correction, example, confirmationRequired: true, confirmationNote: CONFIRMATION_NOTE });
  };

  if (result.missingSkills.length) {
    push(
      `Missing recognised skills: ${result.missingSkills.join(", ")}.`,
      "ATS matching is literal — a skill the posting names but your resume never mentions is treated as absent, even if you have it.",
      "Add only the missing skills you genuinely have, into your skills section and, where true, into experience bullets. Never add a skill you cannot demonstrate.",
      "Skills: [list each skill you genuinely have, separated by commas — add nothing you cannot demonstrate]",
    );
  }

  if (result.mode !== "resume-only" && result.keywordRate < 0.5) {
    push(
      `General keyword overlap is only ${Math.round(result.keywordRate * 100)}%.`,
      "Many systems rank resumes by how closely their wording matches the posting, so a low overlap can rank you below candidates with the same experience described in the posting's own words.",
      "Mirror the job description's own wording for your real experience (same job-title terms and tool names). Do not copy duties you never performed.",
      "[Rewrite this bullet using the job posting's own words for work you actually did]",
    );
  }

  const sectionChecks = result.checks.slice(1, 5);
  for (const c of sectionChecks) {
    if (c.ok) continue;
    const name = c.label.replace(/ section$/, "");
    push(
      `No clear "${name}" heading found.`,
      "Standard headings help ATS parsers file your information under the right section; without them, experience or skills can be misread or skipped.",
      `Add a plain "${name}" heading above that section, using exactly that wording.`,
      SECTION_TEMPLATES[name] ?? `${name}: [add your true content here]`,
    );
  }

  const contactCheck = result.checks[0];
  if (contactCheck && !contactCheck.ok) {
    const contact = contactPresence(resumeText);
    const missing = [
      ...(contact.email ? [] : ["a professional email address"]),
      ...(contact.phone ? [] : ["a phone number"]),
    ];
    push(
      `Contact details incomplete — missing ${missing.join(" and ")}.`,
      "Recruiters and ATS parsers look for both an email and a phone number near the top; without them you cannot be contacted even if you rank well.",
      "Put a professional email address and a phone number at the top of your resume.",
      "[Your Name]\n[your professional email] | [your phone number]",
    );
  }

  const lengthCheck = result.checks.find((c) => c.label === "Length");
  if (lengthCheck && !lengthCheck.ok) {
    const tooShort = /Only about/.test(lengthCheck.detail);
    push(
      lengthCheck.detail,
      tooShort
        ? "A very short resume leaves parsers and reviewers with too little evidence of your experience."
        : "A very long resume buries your strongest evidence and risks being trimmed by the reader before the relevant parts are seen.",
      tooShort
        ? "Add the missing standard sections with true content — summary, experience, education and skills — rather than padding with adjectives."
        : "Trim older or irrelevant detail first; keep every role's strongest, true achievements.",
      tooShort
        ? "Work Experience: [Job title] — [Employer], [dates]: [what you actually did] — [add your real number]"
        : "[Keep only the most relevant roles and achievements; remove detail that does not support this application]",
    );
  }

  const verbCheck = result.checks.find((c) => c.label === "Action verbs");
  if (verbCheck && !verbCheck.ok) {
    push(
      verbCheck.detail,
      "Lines that start with a strong action verb (Managed, Delivered, Built) read as achievements; passive openings read as duties and rank lower on verb strength.",
      "Start each experience line with a strong action verb that describes what you actually did.",
      "[Strong verb] [what you actually did] — [add your real number: volume, %, or time saved]",
    );
  }

  const quantCheck = result.checks.find((c) => c.label === "Measurable results");
  if (quantCheck && !quantCheck.ok) {
    push(
      quantCheck.detail,
      "Numbers (%, counts, money, time saved) are the strongest credibility signal on a resume — without them, achievements sound like claims.",
      "Add counts, percentages, time saved or money handled to your achievements — only numbers that are true.",
      "[Strong verb] [what you actually did] — [add your real number: volume, %, or time saved]",
    );
  }

  const formatCheck = result.checks.find((c) => c.label === "Formatting risk");
  if (formatCheck && !formatCheck.ok) {
    push(
      "Formatting risk detected in the pasted text (table-like characters).",
      "Tables, text boxes, headers/footers and graphics are the elements ATS parsers most often scramble, so content inside them can be lost or misordered.",
      "Use one clean column, standard headings and a normal font, and keep key content out of tables and text boxes.",
      "[One-column layout, standard headings, normal font — no tables, text boxes, or graphics for key content]",
    );
  }

  for (const b of result.improvedBullets) {
    push(
      `Weak line without a measurable result: "${b.original}"`,
      "A line with no number and no strong opening reads as a duty, not an achievement, and adds nothing to the measurable-results score.",
      "Rewrite it starting with a strong verb and add your real number — or delete the number placeholder if no true number exists.",
      b.improved,
    );
  }

  return issues;
}

// ---------------------------------------------------------------------------
// Step 6 — export: plain-text report (client-side download only)
// ---------------------------------------------------------------------------

export function buildReportText(args: {
  result: AtsResult;
  breakdown: ScoreBreakdown;
  issues: ReportIssue[];
  resumeWordCount: number;
}): string {
  const { result, breakdown, issues } = args;
  const lines: string[] = [];
  lines.push("ATS RESUME CHECKER — REPORT");
  lines.push("Generated locally in your browser. No resume text was uploaded to any server.");
  lines.push(`Report date: ${new Date().toISOString().slice(0, 10)}`);
  lines.push(`Resume length: about ${args.resumeWordCount} words.`);
  lines.push("");
  lines.push(
    result.mode === "resume-only"
      ? `RESUME-ONLY SCORE: ${result.score} out of 100 (no job description — skills and keywords not scored)`
      : `COMPATIBILITY SCORE: ${result.score} out of 100`,
  );
  lines.push(ATS_DISCLAIMER);
  lines.push("");
  lines.push("SCORE BREAKDOWN (rows sum to the raw total; see the clamp note)");
  for (const row of breakdown.rows) {
    lines.push(
      `- ${row.category}: ${row.notScored ? "not scored" : `${row.earned}${row.max === null ? " (flat allowance)" : ` of ${row.max}`}`} — ${row.calculation}. Evidence: ${row.evidence}`,
    );
  }
  lines.push(`Raw total: ${breakdown.rawTotal}. Displayed score: ${breakdown.displayedScore}.`);
  lines.push(breakdown.clampNote);
  lines.push("");
  if (result.mode === "resume-only") {
    lines.push("SKILLS");
    lines.push("Not scored in resume-only mode — add a job description to measure skill and keyword match.");
    lines.push("General keyword overlap: not measured (no job description).");
  } else {
    lines.push("SKILLS");
    lines.push(`Matched (${result.matchedSkills.length}): ${result.matchedSkills.length ? result.matchedSkills.join(", ") : "none"}`);
    lines.push(`Missing (${result.missingSkills.length}): ${result.missingSkills.length ? result.missingSkills.join(", ") : "none"}`);
    lines.push(`General keyword overlap: ${Math.round(result.keywordRate * 100)}%.`);
    lines.push("JOB-DESCRIPTION REQUIREMENTS OUTSIDE THE RECOGNISED LEXICON (neither matched nor missing)");
    if (result.unclassifiedJdRequirements?.length) {
      lines.push(`- ${result.unclassifiedJdRequirements.join(", ")}`);
      lines.push("Only list-shaped job requirements are classified here. Requirements expressed in free-form paragraphs may not be detected.");
      lines.push("The Skills score measures recognised-lexicon coverage only. These requirements were not counted for or against you — check them yourself and, if you genuinely meet one, describe it in your own words in your resume.");
    } else {
      lines.push("None found by the list-shaped extraction (comma/semicolon lists, bullet lines, and 'experience in / knowledge of' phrases). Free-prose requirements written any other way are not classified here.");
    }
  }
  if (result.missingDatesWarning) {
    lines.push("");
    lines.push("MISSING EMPLOYMENT DATES — WARNING ONLY, 0 POINTS (does not enter the score or the breakdown above)");
    lines.push(result.missingDatesWarning);
  }
  lines.push("");
  lines.push("STRUCTURE & QUALITY CHECKS");
  for (const c of result.checks) {
    lines.push(`- [${c.ok ? "pass" : "needs work"}] ${c.label}: ${c.detail}`);
  }
  lines.push("");
  lines.push("ISSUES AND FIXES (nothing here is applied to your resume automatically)");
  if (!issues.length) {
    lines.push("No issues found by the rule-based checks. Keep the file as a single-column PDF with standard headings.");
  } else {
    issues.forEach((issue, i) => {
      lines.push(`${i + 1}. Problem: ${issue.problem}`);
      lines.push(`   Why it matters: ${issue.why}`);
      lines.push(`   Suggested correction: ${issue.correction}`);
      lines.push(`   Example template (fill in only true details): ${issue.example}`);
      lines.push(`   User confirmation required before applying: yes — ${issue.confirmationNote}`);
    });
  }
  lines.push("");
  lines.push("STRONGER VERSIONS OF YOUR WEAKEST LINES");
  if (!result.improvedBullets.length) {
    lines.push("No weak lines flagged — your bullets already carry numbers or strong openings.");
  } else {
    for (const b of result.improvedBullets) {
      lines.push(`- Before: ${b.original}`);
      lines.push(`  After (template — replace the bracketed part with your real number, or delete it): ${b.improved}`);
      lines.push(`  Why: lines without a measurable result read as duties, not achievements.`);
      lines.push(`  User confirmation required before applying: yes — nothing is auto-applied; the Checker never edits your resume text.`);
    }
  }
  lines.push("");
  lines.push(ATS_DISCLAIMER);
  lines.push("This report is rule-based, not an employer ATS result, and it is not a guarantee of any hiring outcome.");
  return lines.join("\n");
}
