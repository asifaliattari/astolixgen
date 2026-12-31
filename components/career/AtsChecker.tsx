"use client";

import { useState } from "react";
import Link from "next/link";
import { analyzeResume, tokenizeText, topKeywords, type AtsResult } from "@/lib/career";
import { extractResumeFile, parseResumeText } from "@/lib/resume-import";
import { buildFixedResume, fixedResumeToHtml } from "@/lib/ats-fixer";
import { Card, Field, PrivacyNote, btnGhost, btnPrimary, downloadFile, inputCls } from "./ui";
import {
  ATS_DISCLAIMER,
  analyzeParserPreview,
  buildIssues,
  buildReportText,
  buildScoreBreakdown,
} from "./AtsReport";
import JobLinkFetcher from "./JobLinkFetcher";

const PREVIEW_CHAR_LIMIT = 8000;

// Semicircular speedometer gauge, mirroring the Gauge in
// components/demos/SensorSimulator.tsx (same SVG math, same dark styling:
// viewBox 0 0 220 130, r=88, track #1e293b, needle from the hub).
// Colour zones reuse the Checker's existing score thresholds:
// 0–49 rose-400, 50–74 amber-300, 75–100 emerald-400.
function AtsGauge({ score }: { score: number }) {
  const w = 220;
  const h = 130;
  const cx = w / 2;
  const cy = h - 12;
  const r = 88;
  const frac = score / 100;
  const angle = Math.PI * (1 - frac);
  const needleX = cx + r * 0.82 * Math.cos(angle);
  const needleY = cy - r * 0.82 * Math.sin(angle);
  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const arcLen = Math.PI * r;
  const zoneHex = score >= 75 ? "#34d399" : score >= 50 ? "#fcd34d" : "#fb7185";
  const zones = [
    { color: "#fb7185", start: 0, len: 0.49 * arcLen },
    { color: "#fcd34d", start: 0.5 * arcLen, len: 0.24 * arcLen },
    { color: "#34d399", start: 0.75 * arcLen, len: 0.25 * arcLen },
  ];
  return (
    <div className="w-[220px] max-w-full shrink-0">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`ATS score ${score} out of 100`}>
        <path d={arcPath} fill="none" stroke="#1e293b" strokeWidth={14} strokeLinecap="round" />
        {zones.map((z) => (
          <path key={z.color} d={arcPath} fill="none" stroke={z.color} strokeWidth={14} opacity={0.35}
            strokeDasharray={`${z.len} ${arcLen}`} strokeDashoffset={-z.start} />
        ))}
        <path d={arcPath} fill="none" stroke={zoneHex} strokeWidth={14} strokeLinecap="round"
          strokeDasharray={`${arcLen * frac} ${arcLen}`} />
        <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke={zoneHex} strokeWidth={3} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="#e2e8f0" />
        <text x={cx} y={86} textAnchor="middle" fill="#ffffff" fontSize={34} fontWeight={700} className="font-display">{score}</text>
        <text x={cx} y={104} textAnchor="middle" fill="#94a3b8" fontSize={10} letterSpacing={2}>out of 100</text>
        <text x={cx - r} y={129} textAnchor="middle" fill="#94a3b8" fontSize={11}>0</text>
        <text x={cx} y={16} textAnchor="middle" fill="#94a3b8" fontSize={11}>50</text>
        <text x={cx + r} y={129} textAnchor="middle" fill="#94a3b8" fontSize={11}>100</text>
      </svg>
    </div>
  );
}

export default function AtsChecker() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<AtsResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [uploadMethod, setUploadMethod] = useState("");
  const [confirmedSkills, setConfirmedSkills] = useState<string[]>([]);
  const [autoFixed, setAutoFixed] = useState<{ text: string; before: number; after: number; fixedList: string[]; stillNeeds: string[] } | null>(null);
  const resetAutoFix = () => { setAutoFixed(null); setConfirmedSkills([]); };

  const run = () => {
    if (resume.trim().length < 80) { setError("Paste your full resume text first (at least a few paragraphs)."); return; }
    // The job description is optional: blank means resume-only mode.
    // A short, non-empty JD is still rejected — a fragment is not a posting.
    if (jd.trim().length > 0 && jd.trim().length < 80) { setError("Paste the full job description — the score is measured against it."); return; }
    setError("");
    setResult(analyzeResume(resume, jd));
    resetAutoFix();
  };

  // Derived report data — computed only from the current result + texts.
  // Keyword detail uses the EXACT token-set membership rule scored by
  // analyzeResume(): a JD word counts iff it is a member of the resume's
  // token set (tokenizeText). containsPhrase tokenises the JD word too, so
  // punctuation-carrying words ("detail.", "node.js") counted in the detail
  // but not in the score — this display-only fix removes that divergence.
  // Scores do not change: this only makes the displayed count equal the
  // scored count.
  const breakdown = result ? buildScoreBreakdown(result, resume, (() => {
    const jdWords = topKeywords(jd, 30);
    const resumeTokenSet = new Set(tokenizeText(resume));
    return { total: jdWords.length, matched: jdWords.filter((w) => resumeTokenSet.has(w)).length };
  })()) : null;
  const issues = result ? buildIssues(result, resume) : [];
  const preview = resume.trim() ? analyzeParserPreview(resume, result?.checks) : null;
  const isResumeOnly = result?.mode === "resume-only";
  const previewDisplay = preview && resume.length > PREVIEW_CHAR_LIMIT
    ? resume.slice(0, PREVIEW_CHAR_LIMIT)
    : resume;

  // Auto-fix: the site's own rule-based Fixer engine, plus the Checker's
  // own diagnosed items — blank headings for missing sections, and only
  // the missing skills the user ticked as truly held. The pasted original
  // is never touched; the output is a separate copy to review and edit.
  const SECTION_HEADINGS: Record<string, string> = {
    "Professional summary": "PROFESSIONAL SUMMARY",
    "Work experience": "WORK EXPERIENCE",
    Education: "EDUCATION",
    Skills: "SKILLS",
  };

  const applyAutoFix = () => {
    if (!result || !preview) return;
    const r = buildFixedResume(parseResumeText(resume));
    let text = r.text;
    const fixedList = [...r.fixes];
    const stillNeeds = [...r.remaining];
    for (const missing of preview.headingsMissing) {
      const heading = SECTION_HEADINGS[missing] ?? missing.toUpperCase();
      const present = text.split("\n").some((l) => l.trim() === heading);
      if (!present) {
        text += `\n${heading}\n[Fill in only true details]\n`;
        fixedList.push(`Added a blank ${missing} section for you to fill in — nothing invented.`);
      }
    }
    if (confirmedSkills.length) {
      if (/^SKILLS\n.+$/m.test(text)) {
        text = text.replace(/^SKILLS\n(.+)$/m, (_m, line: string) => `SKILLS\n${line}; ${confirmedSkills.join("; ")}`);
      } else {
        text += `\nSKILLS\n${confirmedSkills.join("; ")}\n`;
      }
      fixedList.push(`Added ${confirmedSkills.length} skill(s) you confirmed you truly have: ${confirmedSkills.join(", ")}.`);
    }
    for (const s of result.missingSkills.filter((s) => !confirmedSkills.includes(s))) {
      stillNeeds.push(`Missing skill not added (you did not confirm it): ${s} — add it only if you truly have it.`);
    }
    const after = analyzeResume(text, jd).score;
    setAutoFixed({ text, before: result.score, after, fixedList, stillNeeds });
  };

  const exportReport = () => {
    if (!result || !breakdown) return;
    downloadFile(
      "ats-checker-report.txt",
      buildReportText({
        result,
        breakdown,
        issues,
        resumeWordCount: resume.split(/\s+/).filter(Boolean).length,
      }),
    );
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-300">
        <strong className="text-slate-100">No AI on this page — the score is rule-based.</strong>{" "}
        There is no AI button here, so the AI exception in the privacy note above never
        applies on this page: nothing you paste or upload is sent to any AI service.
        The basic checker is free with no sign-up and no payment — no gate, no account,
        no card. The full score, breakdown, checks and fix list below are all included free.
      </p>
      <p className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-slate-200">
        Want the fixed version, not just the score?{" "}
        <Link href="/tools/ats-resume-fixer" className="font-semibold text-accent hover:underline">Open the ATS Resume Fixer →</Link>{" "}
        upload any CV and download it rebuilt ATS-friendly, with every weakness listed.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Your resume text">
          <Field label="Paste resume text (or upload a .txt)">
            <textarea className={inputCls} rows={14} value={resume} onChange={(e) => { setResume(e.target.value); setUploadMethod(""); setResult(null); resetAutoFix(); }} placeholder="Paste the full text of your resume here…" />
          </Field>
          <label className={`${btnGhost} mt-3 cursor-pointer`}>
            {busy || "Upload PDF / Word / photo"}
            <input type="file" accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp" className="hidden" disabled={!!busy} onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = "";
              if (!f) return;
              setBusy(`Reading ${f.name}…`); setError("");
              try {
                const { text, method } = await extractResumeFile(f, { ocr: true, onProgress: (m) => setBusy(m) });
                if (!text.trim()) { setError("No readable text found in that file. Try a clearer photo, or paste the text."); }
                else { setResume(text); setUploadMethod(method); setResult(null); resetAutoFix(); }
              } catch (err) { setError(err instanceof Error ? err.message : "Could not read that file."); }
              finally { setBusy(""); }
            }} />
          </label>
          {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
          <p className="mt-2 text-xs text-slate-500">Tip: in the Resume Builder, use “Copy text” and paste it here. Uploaded files are read inside your browser only — scanned files use OCR (English only). PDFs: only the first 6 pages are read. Reading PDF, Word or scanned files loads open-source reader libraries (and English OCR data for scans) from public CDNs; your file itself is never uploaded.</p>
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-200">Free tier — actual limits (no unlimited-access claim)</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>Files up to 15 MB. PDFs: only the first 6 pages are read.</li>
              <li>OCR is English only, for scanned PDFs and photos.</li>
              <li>Reader libraries load on demand, only when you upload that file type: PDF text — pdf.js 3.11.174 (cdnjs); Word — mammoth 1.6.0 (cdnjs); scans/photos — tesseract.js 6.0.1 (jsDelivr, English data via tessdata.projectnaptha.com 4.0.0_best).</li>
              <li>Your resume document is NOT uploaded to our server. If a CDN is blocked, the upload fails with a plain error — paste the text instead.</li>
              <li>No registration, no payment, no gate: the full basic score and report, keyword matching, section/structure checks and basic suggestions are free.</li>
            </ul>
          </div>
        </Card>
        <Card title="The job description — optional">
          <JobLinkFetcher onFetched={(text) => { setJd(text); setResult(null); resetAutoFix(); }} />
          <Field label="Paste the full job posting (optional)">
            <textarea className={inputCls} rows={14} value={jd} onChange={(e) => { setJd(e.target.value); setResult(null); resetAutoFix(); }} placeholder="Optional: paste the job description to match against — or leave this blank to check your resume on its own." />
          </Field>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">Leave it blank to check your resume on its own: you get a resume-only score from structure, contact details, action verbs and numbers. Paste a posting to also measure skill and keyword match against that job.</p>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={run}>Analyse my resume</button>
          {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
        </Card>
      </div>

      {preview && (
        <Card title="What the checker read">
          <p className="text-sm text-slate-400">
            Source: <strong className="text-slate-200">{uploadMethod || "Pasted / typed text"}</strong>
            {" "}— about {preview.wordCount} words, {preview.lineCount} lines, {preview.charCount} characters.
            The checker works from this text, in this order — not from how the document looked on screen.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            <strong className="text-slate-200">Visual PDF formatting is NOT inspected:</strong> layout,
            columns, fonts and colours are invisible to the extractor, which reads text only. Multi-column
            PDFs may therefore come out in a different reading order than the visual layout — check the
            preview below and paste the text in the right order if it looks scrambled.
          </p>
          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 px-3.5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contact details found</p>
              <p className="mt-1.5 text-slate-300">
                Email: {preview.hasEmail ? <span className="text-emerald-300">found ✓</span> : <span className="text-amber-300">missing — add a professional email near the top</span>}
                <br />
                Phone: {preview.hasPhone ? <span className="text-emerald-300">found ✓</span> : <span className="text-amber-300">missing — add a phone number near the top</span>}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 px-3.5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Standard headings</p>
              <p className="mt-1.5 text-slate-300">
                Found: {preview.headingsFound.length ? preview.headingsFound.join(", ") : "none"}
                <br />
                Missing: {preview.headingsMissing.length ? preview.headingsMissing.join(", ") : "none"}
              </p>
            </div>
          </div>
          {preview.flags.length ? (
            <ul className="mt-3 space-y-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-sm text-amber-200">
              <li className="font-semibold">Possible parsing problems — please check:</li>
              {preview.flags.map((f, i) => <li key={i}>• {f}</li>)}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-400">No parsing problems detected in this text — but this check cannot prove the reading order matches a multi-column PDF's visual layout (see the note above).</p>
          )}
          <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-black/30 px-3.5 py-3 text-xs leading-relaxed text-slate-300">{previewDisplay}</pre>
          {resume.length > PREVIEW_CHAR_LIMIT && (
            <p className="mt-2 text-xs text-slate-500">Showing the first {PREVIEW_CHAR_LIMIT.toLocaleString()} of {resume.length.toLocaleString()} characters for display; the full text was analysed.</p>
          )}
        </Card>
      )}

      {result && breakdown && (
        <div className="space-y-6">
          <Card title="Your compatibility result" action={<button type="button" className={btnGhost} onClick={exportReport}>Download full report (.txt)</button>}>
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <AtsGauge score={result.score} />
              <div className="text-sm leading-relaxed text-slate-300">
                {isResumeOnly && (
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-accent">Resume-only score — no job description</p>
                )}
                <p className="font-display text-lg font-semibold text-white">
                  {isResumeOnly
                    ? result.score >= 75 ? "Strong ATS-ready resume — tidy structure, contact details and quantified achievements." : result.score >= 50 ? "A solid base — the fixes below will lift it." : "Needs work before you send it out — start with the recommendations below."
                    : result.score >= 75 ? "Strong match — polish and apply." : result.score >= 50 ? "A fair base — the fixes below will lift it." : "Needs work before this application — start with the recommendations."}
                </p>
                {!isResumeOnly && (
                  <p className="mt-2">
                    Skill coverage: you show <strong className="text-white">{result.matchedSkills.length}</strong> of{" "}
                    <strong className="text-white">{result.matchedSkills.length + result.missingSkills.length}</strong> recognised
                    skills in this posting. General keyword overlap: {Math.round(result.keywordRate * 100)}%.
                  </p>
                )}
                <p className="mt-2 text-slate-400">
                  Read this honestly: every employer uses different software and different settings, and many
                  postings are screened by humans too. This score is a preparation guide — it can never
                  guarantee passing any specific employer's system.{" "}
                  {isResumeOnly
                    ? "How it is built: with no job description, only the resume itself is scored — structure 20, contact details 10, action verbs 8 and numbers 7, out of 45, then scaled to 100. Skills and keywords are not scored without a posting to match against; add a job description to measure them."
                    : "How it is built: the score weights skills 45, keywords 10, structure 20, contact details 10, action verbs 8 and numbers 7, and is clamped between 2 and 97."}
                </p>
                <p className="mt-2 font-medium text-slate-200">{ATS_DISCLAIMER}</p>
                <p className="mt-2 text-xs text-slate-500">The report download is free, runs entirely in your browser, and sends nothing to a server.</p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="mb-3 font-display text-base font-semibold text-white">How your score is built — every point, with evidence</h4>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Points</th>
                      <th className="py-2 pr-3">Calculation</th>
                      <th className="py-2">Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {breakdown.rows.map((row) => (
                      <tr key={row.category} className="border-b border-white/5 align-top text-slate-300">
                        <td className="py-2.5 pr-3 font-semibold text-slate-100">{row.category}</td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">{row.notScored ? "—" : row.earned}{row.max === null ? "" : ` / ${row.max}`}</td>
                        <td className="py-2.5 pr-3 text-slate-400">{row.calculation}</td>
                        <td className="py-2.5 text-slate-400">{row.evidence}</td>
                      </tr>
                    ))}
                    <tr className="align-top font-semibold text-slate-100">
                      <td className="py-2.5 pr-3">Total</td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{breakdown.displayedScore} / 100</td>
                      <td className="py-2.5 pr-3" colSpan={2}>{breakdown.clampNote}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-500">{isResumeOnly ? "Resume-only mode: skills and keywords are not scored — the four scored rows (out of 45) are scaled to 100, as the note above explains. Add a job description to measure skill and keyword match." : "Scoring logic and weights are unchanged — this table only makes the existing formula visible. If the clamp binds, the raw row total and the displayed score differ, and the note above says so."}</p>
            </div>
          </Card>

          <Card title={isResumeOnly ? "Auto-fix my resume" : "Auto-fix my resume for this job"}>
            <p className="text-sm leading-relaxed text-slate-300">
              One click applies only the safe fixes to a <strong className="text-slate-100">separate copy</strong> of
              your resume — your pasted original is never changed. It rebuilds the structure the ATS-friendly way,
              strengthens weak bullet openings without changing the facts, and adds blank headings for the sections
              the Checker found missing. It never invents a skill, employer, date or number.
            </p>
            {result.missingSkills.length ? (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-rose-300">Missing skills — tick only the ones you truly have</p>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map((s) => (
                    <label key={s} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs ${confirmedSkills.includes(s) ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200" : "border-white/15 bg-white/[0.03] text-slate-300"}`}>
                      <input type="checkbox" className="mr-1.5 align-middle" checked={confirmedSkills.includes(s)} onChange={(e) => setConfirmedSkills((prev) => e.target.checked ? [...prev, s] : prev.filter((x) => x !== s))} />
                      {s}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">Unticked skills are NOT added — they stay listed under “Still needs you” below.</p>
              </div>
            ) : null}
            <button type="button" className={`${btnPrimary} mt-4`} onClick={applyAutoFix}>{isResumeOnly ? "Auto-fix my resume" : "Auto-fix my resume for this job"}</button>
            {autoFixed && (
              <div className="mt-5 space-y-4">
                <p className="text-lg text-slate-200">
                  Before: <strong className="text-white">{autoFixed.before} / 100</strong>
                  {"  →  "}After auto-fix: <strong className="text-emerald-300">{autoFixed.after} / 100</strong>
                  {autoFixed.after > autoFixed.before ? ` (+${autoFixed.after - autoFixed.before})` : autoFixed.after < autoFixed.before ? ` (${autoFixed.after - autoFixed.before})` : " (no change)"}
                </p>
                <p className="text-xs text-slate-500">{isResumeOnly ? "Re-scored by the same rule-based Checker in resume-only mode (no job description). A higher score here means cleaner structure and wording — not new qualifications." : "Re-scored by the same rule-based Checker against the same job description. A higher score here means cleaner structure and wording — not new qualifications."}</p>
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3.5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">What was fixed ✓</p>
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-300">
                      {autoFixed.fixedList.map((f, i) => <li key={i}>• {f}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-3.5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">Still needs you ⚠</p>
                    {autoFixed.stillNeeds.length ? (
                      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-300">
                        {autoFixed.stillNeeds.map((f, i) => <li key={i}>• {f}</li>)}
                      </ul>
                    ) : <p className="mt-2 text-sm text-slate-400">Nothing left that the tool can detect — review the fixed text once before sending.</p>}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-100">Your auto-fixed resume — edit it here, then download</p>
                  <textarea className={inputCls} rows={20} value={autoFixed.text} onChange={(e) => setAutoFixed({ ...autoFixed, text: e.target.value })} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={btnPrimary} onClick={() => downloadFile("resume-ATS-Auto-Fixed.txt", autoFixed.text)}>Download .txt</button>
                    <button type="button" className={btnGhost} onClick={() => downloadFile("resume-ATS-Auto-Fixed.doc", fixedResumeToHtml(autoFixed.text), "application/msword")}>Download Word (.doc, Word-compatible)</button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Tip: fill in the blank sections and the “Still needs you” items with your real details first, then download.</p>
                </div>
              </div>
            )}
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {!isResumeOnly && (
            <Card title="Skills: matched vs missing">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">You match</p>
              <div className="flex flex-wrap gap-1.5">
                {result.matchedSkills.length ? result.matchedSkills.map((s) => <span key={s} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-200">{s}</span>) : <span className="text-sm text-slate-400">None of the recognised skills were found in your resume.</span>}
              </div>
              <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-rose-300">Missing — add only the ones you truly have</p>
              <div className="flex flex-wrap gap-1.5">
                {result.missingSkills.length ? result.missingSkills.map((s) => <span key={s} className="rounded-full border border-rose-400/30 bg-rose-400/10 px-2.5 py-1 text-xs text-rose-200">{s}</span>) : <span className="text-sm text-slate-400">No gaps in recognised skills. Excellent.</span>}
              </div>
              {result.unclassifiedJdRequirements.length ? (
                <>
                  <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-slate-300">Outside the recognised lexicon — neither matched nor missing</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.unclassifiedJdRequirements.map((s) => <span key={s} className="rounded-full border border-white/15 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300">{s}</span>)}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">The Skills score measures recognised-lexicon coverage only — these requirements were not counted for or against you. If you genuinely meet one, describe it in your own words in your resume.</p>
                  <p className="mt-2 text-xs text-slate-500">Only list-shaped job requirements are classified here. Requirements expressed in free-form paragraphs may not be detected.</p>
                </>
              ) : null}
            </Card>
            )}

            <Card title="Structure & quality checks">
              {result.missingDatesWarning ? (
                <p className="mb-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-sm text-amber-200">
                  <strong>Warning only — does not change your score:</strong> {result.missingDatesWarning}
                </p>
              ) : null}
              <ul className="space-y-3">
                {result.checks.map((c) => (
                  <li key={c.label} className="flex gap-3 text-sm">
                    <span className={c.ok ? "text-emerald-400" : "text-amber-300"}>{c.ok ? "✓" : "!"}</span>
                    <span><strong className="text-slate-100">{c.label}:</strong> <span className="text-slate-400">{c.detail}</span></span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card title="Fix list — every issue, with why and a template">
            {issues.length ? (
              <ol className="space-y-5">
                {issues.map((issue, i) => (
                  <li key={i} className="rounded-xl border border-white/10 px-4 py-3.5 text-sm leading-relaxed">
                    <p className="font-semibold text-slate-100">{i + 1}. Problem found: <span className="font-normal text-slate-300">{issue.problem}</span></p>
                    <p className="mt-1.5 text-slate-300"><strong className="text-slate-100">Why it matters:</strong> {issue.why}</p>
                    <p className="mt-1.5 text-slate-300"><strong className="text-slate-100">Suggested correction:</strong> {issue.correction}</p>
                    <p className="mt-1.5 text-slate-300"><strong className="text-slate-100">Example (template — fill in only true details):</strong> <span className="whitespace-pre-wrap">{issue.example}</span></p>
                    <p className="mt-1.5 text-xs text-slate-500"><strong className="text-slate-300">User confirmation required before applying:</strong> yes — {issue.confirmationNote}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="text-sm leading-relaxed text-slate-300">
                <p>No issues found by the rule-based checks. General tip (not an issue): export as PDF from a single-column layout, and keep the file name professional: Firstname-Lastname-Resume.pdf.</p>
                <p className="mt-2 text-xs text-slate-500">User confirmation required before applying anything: yes — the Checker never changes your pasted original; the Auto-fix card produces a separate edited copy for you to review.</p>
              </div>
            )}
            <p className="mt-4 text-xs text-slate-500">Every correction above is a template with blanks for your real details. Nothing here invents a skill, date or number for you. The Auto-fix card above applies only the safe fixes to a separate copy — it never changes your pasted original, and it never adds a skill you did not tick.</p>
          </Card>

          <Card title="Stronger versions of your weakest lines" action={<button type="button" className={btnGhost} onClick={exportReport}>Download full report (.txt)</button>}>
            {result.improvedBullets.length ? (
              <div className="space-y-4">
                {result.improvedBullets.map((b, i) => (
                  <div key={i} className="text-sm leading-relaxed">
                    <p className="text-slate-500 line-through decoration-rose-400/50">{b.original}</p>
                    <p className="mt-1 text-slate-200">{b.improved}</p>
                    <p className="mt-1 text-xs text-slate-500">Why this was flagged: the line carries no measurable result, so it reads as a duty rather than an achievement. User confirmation required before applying: yes — nothing in this list is auto-applied; copy a line only if every part is true, and replace the bracketed part with your real number or delete it.</p>
                  </div>
                ))}
                <p className="text-xs text-slate-500">The bracketed part is a reminder for your real number — replace it with the truth or delete it.</p>
              </div>
            ) : <p className="text-sm text-slate-400">No weak lines flagged — your bullets already carry numbers or strong openings.</p>}
          </Card>
        </div>
      )}
    </div>
  );
}
