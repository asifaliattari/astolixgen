"use client";

import { useState } from "react";
import { analyzeResume } from "@/lib/career";
import { extractResumeFile, parseResumeText } from "@/lib/resume-import";
import { buildFixedResume, fixedResumeToHtml, type FixerResult } from "@/lib/ats-fixer";
import { Card, Field, PrivacyNote, CopyButton, btnGhost, btnPrimary, downloadFile, inputCls } from "./ui";
import JobLinkFetcher from "./JobLinkFetcher";

export default function AtsFixer() {
  const [raw, setRaw] = useState("");
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<FixerResult | null>(null);
  const [fixed, setFixed] = useState("");
  const [scoreBefore, setScoreBefore] = useState<number | null>(null);
  const [scoreAfter, setScoreAfter] = useState<number | null>(null);

  const run = () => {
    if (raw.trim().length < 80) { setError("Upload a CV or paste its full text first."); return; }
    setError("");
    const parsed = parseResumeText(raw);
    const r = buildFixedResume(parsed);
    setResult(r);
    setFixed(r.text);
    if (jd.trim().length >= 80) {
      setScoreBefore(analyzeResume(raw, jd).score);
      setScoreAfter(analyzeResume(r.text, jd).score);
    } else {
      setScoreBefore(null);
      setScoreAfter(null);
    }
  };

  const baseName = (raw.match(/^[A-Z][A-Za-z' -]{2,40}$/m)?.[0] || "resume").trim().replace(/\s+/g, "-");

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Upload any CV">
          <label className={`${btnGhost} cursor-pointer`}>
            {busy || "Upload PDF / Word / photo / text file"}
            <input type="file" accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp" className="hidden" disabled={!!busy} onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = "";
              if (!f) return;
              setBusy(`Reading ${f.name}…`); setError("");
              try {
                const { text } = await extractResumeFile(f, { ocr: true, onProgress: (m) => setBusy(m) });
                if (!text.trim()) setError("No readable text found in that file. Try a clearer photo, or paste the text.");
                else setRaw(text);
              } catch (err) { setError(err instanceof Error ? err.message : "Could not read that file."); }
              finally { setBusy(""); }
            }} />
          </label>
          <p className="mt-3 text-xs text-slate-500">PDFs: only the first 6 pages are read. Scans use OCR (English only). Reading PDF, Word or scanned files loads open-source reader libraries (and English OCR data for scans) from public CDNs; your file itself is never uploaded.</p>
          <Field label="Or paste your CV text">
            <textarea className={inputCls} rows={12} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Paste the full text of your CV here…" />
          </Field>
          {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
        </Card>
        <Card title="Job description (optional, for before/after score)">
          <JobLinkFetcher onFetched={(text) => setJd(text)} insertLabel="Insert into job description" />
          <Field label="Paste the job posting you are targeting">
            <textarea className={inputCls} rows={12} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Optional — paste the job description to see your ATS score before and after fixing…" />
          </Field>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={run}>Fix my resume</button>
          {jd.trim().length > 0 && jd.trim().length < 80 && (
            <p className="mt-3 text-xs text-amber-300">Paste a fuller job description (80+ characters) to see the before/after ATS score.</p>
          )}
          <p className="mt-3 text-xs text-slate-500">The fixer rewrites wording and formatting only. It never adds skills, employers, dates or numbers you did not already have — anything that needs your facts is listed under “Still needs you”.</p>
        </Card>
      </div>

      {result && (
        <div className="space-y-6">
          {scoreBefore !== null && scoreAfter !== null && (
            <Card title="ATS score — before vs after">
              <p className="text-lg text-slate-200">
                Before: <strong className="text-white">{scoreBefore} / 100</strong>
                {"  →  "}After fixing: <strong className="text-emerald-300">{scoreAfter} / 100</strong>
                {scoreAfter > scoreBefore ? ` (+${scoreAfter - scoreBefore})` : scoreAfter < scoreBefore ? ` (${scoreAfter - scoreBefore})` : " (no change)"}
              </p>
              <p className="mt-2 text-xs text-slate-500">Honest note: this score is an estimate from our own checker against the posting you pasted. Employers use different systems, so it can never guarantee passing a specific screen. A higher score here means cleaner structure and wording — not new qualifications. How it is built: the score weights skills 45, keywords 10, structure 20, contact details 10, action verbs 8 and numbers 7, and is clamped between 2 and 97.</p>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Weaknesses fixed ✓">
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                {result.fixes.map((f, i) => <li key={i} className="flex gap-2"><span className="text-emerald-400">✓</span><span>{f}</span></li>)}
                <li className="text-xs text-slate-500">Original: {result.stats.wordsBefore} words → Fixed: {result.stats.wordsAfter} words.</li>
              </ul>
            </Card>
            <Card title="Still needs you ⚠">
              {result.remaining.length ? (
                <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                  {result.remaining.map((r, i) => <li key={i} className="flex gap-2"><span className="text-amber-300">!</span><span>{r}</span></li>)}
                </ul>
              ) : <p className="text-sm text-slate-400">Nothing left that the tool can detect — review the fixed text once before sending.</p>}
            </Card>
          </div>

          <Card title="Your ATS-friendly resume — edit it here, then download" action={<CopyButton text={fixed} label="Copy fixed resume" />}>
            <textarea className={inputCls} rows={24} value={fixed} onChange={(e) => setFixed(e.target.value)} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => downloadFile(`${baseName}-ATS-Fixed-Resume.txt`, fixed)}>Download .txt</button>
              <button type="button" className={btnGhost} onClick={() => downloadFile(`${baseName}-ATS-Fixed-Resume.doc`, fixedResumeToHtml(fixed), "application/msword")}>Download Word (.doc, Word-compatible)</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">Tip: fix the “Still needs you” items in the box above first — add your real numbers and any skill you truly have — then download. File name suggestion: Firstname-Lastname-Resume.pdf after opening in Word and exporting to PDF. If an employer asks for .docx, save as .docx from Word.</p>
          </Card>
        </div>
      )}
    </div>
  );
}
