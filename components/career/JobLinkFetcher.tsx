"use client";

import { useState } from "react";
import { btnGhost, btnPrimary, inputCls } from "./ui";

/**
 * Import Job Description from Any Job Platform — the v1 fetch workflow.
 * The URL is sent to this site's own /api/fetch-job route, which returns the
 * posting's text for the user to review and edit — the text is never trusted
 * blindly, and no resume data is ever sent with it. Nothing is inserted into
 * the job description until the user presses the Insert button, and the
 * section breakdown below is a review aid only: it never changes the score.
 * Boards that block automatic reading (LinkedIn, Indeed, Seek, Glassdoor)
 * return a plain error plus board-specific copy guidance, and the paste
 * fallback stays available.
 */

/** Where exactly to copy from on a board that blocks automatic reading. */
function boardGuidance(url: string): string | null {
  const u = url.toLowerCase();
  if (u.includes("linkedin.com")) return "LinkedIn blocks automatic reading. On the job page, click “Show more” on the description, copy from the role title through the end of the description (skip the company panel and similar-jobs rail), then paste it below.";
  if (u.includes("indeed.com")) return "Indeed blocks automatic reading. Copy the description panel only — title through description end — not the search list or company info, then paste it below.";
  if (u.includes("seek.com.au") || u.includes("seek.co.")) return "Seek blocks automatic reading. Copy the ad body, skipping similar jobs and the footer, then paste it below.";
  if (u.includes("glassdoor.com")) return "Glassdoor blocks automatic reading. Copy the “Job Description” section only, then paste it below.";
  return null;
}

interface FetchedSection { label: string; body: string; }

interface Review {
  sourceUrl: string;
  source: string;
  title: string | null;
  company: string | null;
  location: string | null;
  sections: FetchedSection[];
  warnings: string[];
  draft: string;
}

export default function JobLinkFetcher({ onFetched, insertLabel = "Insert into ATS Checker" }: { onFetched: (text: string) => void; insertLabel?: string }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [closed, setClosed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<Review | null>(null);

  const fetchJob = async () => {
    const u = url.trim();
    if (!/^https?:\/\//i.test(u)) { setError("Paste a full job link starting with http:// or https://."); return; }
    setError(""); setStatus(""); setClosed(false); setReview(null); setBusy(true);
    try {
      const res = await fetch("/api/fetch-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: u }),
      });
      const data = await res.json() as { text?: string; source?: string; error?: string; closed?: boolean; title?: string | null; company?: string | null; location?: string | null; sections?: FetchedSection[]; warnings?: string[] };
      if (!res.ok || !data.text) { setError(data.error || "Could not read that posting."); setClosed(!!data.closed); return; }
      setReview({
        sourceUrl: u,
        source: data.source || "the page text",
        title: data.title ?? null,
        company: data.company ?? null,
        location: data.location ?? null,
        sections: data.sections ?? [{ label: "Full description", body: data.text }],
        warnings: data.warnings ?? [],
        draft: data.text,
      });
    } catch {
      setError("Could not reach the reader. Paste the description instead.");
    } finally {
      setBusy(false);
    }
  };

  const insert = () => {
    if (!review) return;
    onFetched(review.draft);
    setReview(null);
    setStatus("Inserted into the job description below — you can edit it further before analysing.");
  };

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
      <p className="text-sm font-semibold text-slate-100">Import Job Description from Any Job Platform</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          className={inputCls}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste LinkedIn, Indeed, Glassdoor or company careers job URL..."
          inputMode="url"
        />
        <button type="button" className={btnGhost} disabled={busy} onClick={fetchJob}>
          {busy ? "Reading the posting…" : "Fetch Job Details"}
        </button>
      </div>
      {status && <p className="mt-2 text-xs text-emerald-300">{status}</p>}
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
      {error && !closed && boardGuidance(url) && <p className="mt-2 text-xs text-amber-200/90">{boardGuidance(url)}</p>}

      {review && (
        <div className="mt-3 space-y-3 rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <p className="text-xs text-emerald-300">Job description extracted successfully — please review before analysing your resume.</p>
          <p className="text-xs text-slate-400">
            Source: <span className="break-all text-slate-300">{review.sourceUrl}</span> ({review.source})
          </p>
          {(review.title || review.company || review.location) && (
            <div className="space-y-0.5 text-xs text-slate-300">
              {review.title && <p><span className="text-slate-500">Title: </span>{review.title}</p>}
              {review.company && <p><span className="text-slate-500">Company: </span>{review.company}</p>}
              {review.location && <p><span className="text-slate-500">Location: </span>{review.location}</p>}
            </div>
          )}
          {review.warnings.length > 0 && (
            <ul className="space-y-1">
              {review.warnings.map((w, i) => (
                <li key={i} className="text-xs text-amber-200/90">⚠ {w}</li>
              ))}
            </ul>
          )}
          <div className="max-h-72 space-y-3 overflow-auto pr-1">
            {review.sections.map((s, i) => (
              <div key={i}>
                <p className="text-xs font-semibold text-slate-200">{s.label}</p>
                <p className="mt-0.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">{s.body}</p>
              </div>
            ))}
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-slate-200">Edit the full description before inserting</p>
            <textarea
              className={inputCls}
              rows={10}
              value={review.draft}
              onChange={(e) => setReview({ ...review, draft: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={insert}>{insertLabel}</button>
            <button type="button" className={btnGhost} onClick={() => { setReview(null); setStatus(""); }}>Fetch another posting</button>
          </div>
          <p className="text-xs text-slate-500">The section breakdown above is only a review aid — it never changes the score. Only the inserted text is analysed.</p>
        </div>
      )}

      <p className="mt-2 text-xs text-slate-500">
        The link is fetched through this site&apos;s own server only to read the posting text — your resume is
        never sent. Some boards (LinkedIn, Indeed, Seek, Glassdoor) block automatic reading; if so, paste the description instead.
        Always check the loaded text before analysing.
      </p>
    </div>
  );
}
