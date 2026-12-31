"use client";

import { useEffect, useState } from "react";
import { COUNTRIES } from "@/lib/career";
import { checkAiConfigured, generateAi } from "@/lib/ai-client";
import { Card, CopyButton, Field, PrivacyNote, HonestAiNote, btnGhost, btnPrimary, downloadFile, inputCls } from "./ui";

export default function CoverLetter() {
  const [f, setF] = useState({
    name: "", contact: "", role: "", company: "", manager: "", country: "pakistan",
    tone: "professional", length: "standard", currentRole: "", years: "",
    skills: "", achievement: "", source: "",
  });
  const [letter, setLetter] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiPreview, setAiPreview] = useState("");
  const [formError, setFormError] = useState("");
  // null = check not finished yet; false = AI is not set up (buttons disabled).
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    let alive = true;
    checkAiConfigured().then((ok) => { if (alive) setAiConfigured(ok); });
    return () => { alive = false; };
  }, []);

  const generateAiLetter = async () => {
    setAiError(""); setAiPreview(""); setAiBusy(true);
    try {
      const text = await generateAi("cover-letter", {
        name: f.name, role: f.role, company: f.company, currentRole: f.currentRole,
        years: f.years, skills: f.skills, achievement: f.achievement, tone: f.tone,
      });
      const italyNote = f.country === "italy" ? "\n\nAutorizzo il trattamento dei miei dati personali ai sensi del D.lgs 196/2003 e del GDPR (Regolamento UE 2016/679)." : "";
      // Approve-first: never overwrite the editable letter until the user
      // presses "Use this letter" on the preview below.
      setAiPreview(text + italyNote);
    } catch (e) { setAiError(e instanceof Error ? e.message : "AI generation failed."); }
    finally { setAiBusy(false); }
  };

  const generate = () => {
    const hasAny = [f.name, f.contact, f.role, f.company, f.manager, f.currentRole, f.years, f.skills, f.achievement, f.source].some((v) => v.trim());
    if (!hasAny) {
      setFormError("Fill in at least one field first — the tool has nothing to work with yet.");
      return;
    }
    setFormError("");
    const role = f.role || "[Job Title]";
    const company = f.company || "[Company Name]";
    const greeting = f.manager ? `Dear ${f.manager},` : "Dear Hiring Manager,";
    const skills = f.skills.split(",").map((s) => s.trim()).filter(Boolean);
    const skillLine = skills.length
      ? `My strengths in ${skills.slice(0, 3).join(", ")} match the core of what this role requires, and I would welcome the chance to show you the work behind those claims.`
      : "The requirements of this role match my experience closely, and I would welcome the chance to discuss how I can contribute.";
    const achievementLine = f.achievement.trim()
      ? `One result I am proud of: ${f.achievement.trim().replace(/\.$/, "")}. It reflects how I work — carefully, measurably, and with the team's goal in front of me.`
      : "";
    const opener = f.length === "short"
      ? `I am applying for the ${role} position at ${company}. ${f.currentRole ? `I currently work as ${f.currentRole}${f.years ? `, with ${f.years} of experience` : ""}. ` : ""}${skillLine}`
      : `I am writing to apply for the ${role} position at ${company}${f.source ? `, which I saw ${f.source}` : ""}. ${f.currentRole ? `I currently work as ${f.currentRole}${f.years ? ` and bring ${f.years} of experience` : ""}. ` : ""}This letter summarises why I believe I fit the role — and my resume carries the detail behind every claim in it.`;
    const middle = f.length === "short" ? achievementLine : `${skillLine}${achievementLine ? `\n\n${achievementLine}` : ""}`;
    const closer = f.tone === "warm"
      ? `I would genuinely enjoy the chance to speak with you about the role. Thank you for your time and consideration — I hope we can talk soon.`
      : f.tone === "confident"
        ? `I am confident I can contribute to ${company} from the first month. I welcome the opportunity to discuss my application in an interview at your convenience. Thank you for your consideration.`
        : `I would welcome the opportunity to discuss my application in an interview. Thank you for your time and consideration.`;
    const country = COUNTRIES.find((c) => c.slug === f.country);
    const italyNote = f.country === "italy" ? "\n\nAutorizzo il trattamento dei miei dati personali ai sensi del D.lgs 196/2003 e del GDPR (Regolamento UE 2016/679)." : "";
    const text = `${greeting}

${opener}

${middle}

${closer}

${f.tone === "formal" ? "Yours faithfully," : "Kind regards,"}
${f.name || "[Your Name]"}${f.contact ? `\n${f.contact}` : ""}${italyNote}`;
    setLetter(text);
    void country;
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Card title="Your details — only true facts are used">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name"><input className={inputCls} value={f.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Contact line (email · phone)"><input className={inputCls} value={f.contact} onChange={(e) => set({ contact: e.target.value })} /></Field>
            <Field label="Job title you are applying for"><input className={inputCls} value={f.role} onChange={(e) => set({ role: e.target.value })} /></Field>
            <Field label="Company name"><input className={inputCls} value={f.company} onChange={(e) => set({ company: e.target.value })} /></Field>
            <Field label="Hiring manager name (optional)"><input className={inputCls} value={f.manager} onChange={(e) => set({ manager: e.target.value })} placeholder="e.g. Ms. Fatima Noor" /></Field>
            <Field label="Target country">
              <select className={inputCls} value={f.country} onChange={(e) => set({ country: e.target.value })}>
                {COUNTRIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Your current role (optional)"><input className={inputCls} value={f.currentRole} onChange={(e) => set({ currentRole: e.target.value })} /></Field>
            <Field label="Experience (optional)"><input className={inputCls} value={f.years} onChange={(e) => set({ years: e.target.value })} placeholder="3 years" /></Field>
            <Field label="Tone">
              <select className={inputCls} value={f.tone} onChange={(e) => set({ tone: e.target.value })}>
                <option value="professional">Professional</option>
                <option value="warm">Warm</option>
                <option value="confident">Confident</option>
                <option value="formal">Formal</option>
              </select>
            </Field>
            <Field label="Length">
              <select className={inputCls} value={f.length} onChange={(e) => set({ length: e.target.value })}>
                <option value="standard">Standard</option>
                <option value="short">Short</option>
              </select>
            </Field>
          </div>
          <div className="mt-4 grid gap-4">
            <Field label="Your strongest matching skills (comma separated)"><input className={inputCls} value={f.skills} onChange={(e) => set({ skills: e.target.value })} placeholder="SQL, Power BI, stakeholder reporting" /></Field>
            <Field label="One real achievement you are proud of (optional)"><textarea className={inputCls} rows={2} value={f.achievement} onChange={(e) => set({ achievement: e.target.value })} placeholder="Automated weekly reporting, saving 6 hours a week for a 5-person team" /></Field>
            <Field label="Where you saw the job (optional)"><input className={inputCls} value={f.source} onChange={(e) => set({ source: e.target.value })} placeholder="on LinkedIn / in Dawn / on your careers page" /></Field>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={generate}>Generate my letter</button>
            <button type="button" className={btnGhost} disabled={aiBusy || aiConfigured === false} onClick={generateAiLetter}>{aiBusy ? "Writing with AI…" : "Generate with AI"}</button>
          </div>
          {formError && <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{formError}</p>}
          {aiConfigured === false && <p className="mt-3 text-xs text-slate-400">AI is not set up yet — the free generator above works with no key.</p>}
          {aiError && <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{aiError}</p>}
          {aiPreview && (
            <div className="mt-3 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm leading-relaxed text-slate-200">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">AI letter — check every fact, then use it</p>
              <p className="whitespace-pre-line">{aiPreview}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={btnGhost} onClick={() => { setLetter(aiPreview); setAiPreview(""); }}>Use this letter</button>
                <button type="button" className={btnGhost} onClick={() => setAiPreview("")}>Discard</button>
              </div>
            </div>
          )}
          <p className="mt-2 text-xs text-slate-500">“Generate with AI” sends only the facts above through our server to OpenAI (your key is never in the page, nothing is stored by us). If AI is not set up yet, the free generator above works with no key. AI letters are always written at a standard length, whatever Length is set to above. AI use is limited to 20 rewrites per day per visitor.</p>
          {f.country === "italy" && <p className="mt-3 text-xs text-slate-400">Italy selected: the GDPR authorisation line Italian employers expect has been added to the end of your letter automatically.</p>}
        </Card>

        <Card title="Your cover letter — edit it before sending" action={letter ? <span className="flex gap-2"><CopyButton text={letter} /><button type="button" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent" onClick={() => downloadFile("cover-letter.txt", letter)}>Download .txt</button></span> : undefined}>
          <textarea className={inputCls} rows={20} value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Your generated letter will appear here. Read it, personalise it, and check every fact — it must sound like you, and every claim must be true." />
          <div className="mt-3"><HonestAiNote /></div>
        </Card>
      </div>
    </div>
  );
}
