"use client";

import { useState, type ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-accent/60 focus:bg-white/[0.07]";
export const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400";
export const btnPrimary =
  "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent disabled:opacity-50";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

export function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="card-border rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={btnGhost}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch { /* clipboard unavailable */ }
      }}
    >
      {done ? "Copied ✓" : label}
    </button>
  );
}

export function downloadFile(name: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function PrivacyNote({ savesLocally = false }: { savesLocally?: boolean }) {
  return (
    <p className="rounded-xl border border-accent/25 bg-accent/5 px-4 py-3 text-xs leading-relaxed text-slate-300">
      🔒 <strong className="text-slate-100">Private by design:</strong> these free tools run
      entirely in your browser. Your resume text is never uploaded to our servers, never
      indexed, and never used for advertising. {savesLocally
        ? "Work is auto-saved only on this device — use Reset to erase it."
        : "Nothing is saved — closing the page discards your work."} Exception, only if you click an “AI” button: that task's
      entered text is sent through our server to OpenAI so it can be rewritten — it is
      not stored by us, and no API key ever appears in the page.
    </p>
  );
}

export function HonestAiNote() {
  return (
    <p className="text-xs leading-relaxed text-slate-500">
      How the “smart” help works: transparent writing patterns and checklists run locally in
      your browser, and nothing here invents experience or qualifications. Every generated
      line is yours to edit, and only true statements belong on a resume. The optional
      “AI” buttons use OpenAI through our server (when the site owner has set it up);
      rule-based suggestions always work with no key and no external service.
    </p>
  );
}
