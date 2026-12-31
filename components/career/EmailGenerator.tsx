"use client";

import { useState } from "react";
import { Card, CopyButton, Field, PrivacyNote, btnPrimary, inputCls } from "./ui";

const TYPES = [
  { id: "resume-to-hr", label: "Send resume to HR" },
  { id: "vacancy", label: "Apply for a specific vacancy" },
  { id: "follow-up", label: "Follow up on an application" },
  { id: "recruiter", label: "Contact a recruiter" },
  { id: "internship", label: "Request an internship" },
  { id: "entry-level", label: "Apply for an entry-level position" },
  { id: "thank-you", label: "Thank-you after an interview" },
] as const;

export default function EmailGenerator() {
  const [f, setF] = useState({
    type: "vacancy", version: "medium", name: "", role: "", company: "",
    contact: "", ref: "", days: "7", topic: "", phone: "",
  });
  const [out, setOut] = useState<{ subject: string; body: string } | null>(null);
  const [formError, setFormError] = useState("");
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  const generate = () => {
    const hasAny = [f.name, f.role, f.company, f.contact, f.ref, f.topic].some((v) => v.trim());
    if (!hasAny) {
      setFormError("Fill in at least one field first — the tool has nothing to work with yet.");
      return;
    }
    setFormError("");
    const name = f.name || "[Your Name]";
    const role = f.role || "[Job Title]";
    const company = f.company || "[Company]";
    const to = f.contact || "Hiring Manager";
    const sign = f.version === "formal" ? "Yours faithfully" : "Kind regards";
    const sig = `\n${sign},\n${name}${f.phone ? `\n${f.phone}` : ""}`;
    let subject = "";
    let body = "";
    const short = f.version === "short";
    switch (f.type) {
      case "resume-to-hr":
        subject = `Resume for Consideration — ${role} | ${name}`;
        body = short
          ? `Dear ${to},\n\nPlease find my resume attached for your consideration for suitable ${role} openings at ${company}. I would welcome a conversation about how my experience fits your team's needs.\n${sig}`
          : `Dear ${to},\n\nI am writing to share my resume for suitable ${role} opportunities at ${company}. My experience and skills are summarised in the attached resume, and I have tailored it to the kind of work your team does.\n\nI would welcome the opportunity to discuss how I could contribute. Thank you for your time and consideration.\n${sig}`;
        break;
      case "vacancy":
        subject = `Application for ${role}${f.ref ? ` — Ref: ${f.ref}` : ""} | ${name}`;
        body = short
          ? `Dear ${to},\n\nI am applying for the ${role} position${f.ref ? ` (reference: ${f.ref})` : ""} at ${company}. My resume and cover letter are attached. I meet the core requirements of the role and would welcome an interview.\n${sig}`
          : `Dear ${to},\n\nI am pleased to apply for the ${role} position at ${company}${f.ref ? ` (reference: ${f.ref})` : ""}. After reading the requirements carefully, I believe my experience matches the role well, and I have attached my resume and cover letter for your review.\n\nKey points from my background are detailed in the attachments; I would be glad to discuss them in an interview at your convenience. Thank you for considering my application.\n${sig}`;
        break;
      case "follow-up":
        subject = `Follow-up: Application for ${role} — ${name}`;
        body = short
          ? `Dear ${to},\n\nI am following up on my application for the ${role} position, submitted ${f.days} days ago. I remain very interested in the role and would appreciate any update on the process.\n${sig}`
          : `Dear ${to},\n\nI hope you are well. I am writing to follow up on my application for the ${role} position at ${company}, which I submitted ${f.days} days ago.\n\nMy interest in the role has only grown since applying, and I would welcome the chance to discuss my suitability in more detail. If any additional information would help your decision, I am happy to provide it.\n\nThank you again for your time.\n${sig}`;
        break;
      case "recruiter":
        subject = `${role} Professional — Open to Opportunities | ${name}`;
        body = short
          ? `Dear ${to},\n\nI am a ${role} currently exploring new opportunities and would value being considered for roles you are recruiting for. My resume is attached for your files.\n${sig}`
          : `Dear ${to},\n\nI am reaching out because I am exploring my next opportunity as a ${role}, and I understand you recruit for roles in this area. I have attached my resume for your consideration.\n\nI am particularly interested in positions where my experience can have measurable impact. If you have a suitable opening — at ${company} or with your clients — I would be glad to discuss it. Thank you for keeping me in mind.\n${sig}`;
        break;
      case "internship":
        subject = `Internship Request — ${name}`;
        body = short
          ? `Dear ${to},\n\nI am requesting an internship opportunity at ${company} to gain practical experience related to ${role}. I can commit to a structured schedule and I am eager to contribute while I learn. My resume is attached.\n${sig}`
          : `Dear ${to},\n\nI am writing to request an internship at ${company}. I am currently building my skills in ${role} and I am looking for structured, real-world experience under professional supervision.\n\nI am a quick learner, I take feedback seriously, and I can commit to the schedule your team requires. My resume is attached, and I would be grateful for a short conversation about any current or upcoming internship openings.\n\nThank you for supporting early-career talent.\n${sig}`;
        break;
      case "entry-level":
        subject = `Application for Entry-Level ${role} — ${name}`;
        body = short
          ? `Dear ${to},\n\nI am applying for the entry-level ${role} position at ${company}. My education, projects and training have prepared me well for this role, and my resume is attached.\n${sig}`
          : `Dear ${to},\n\nI am excited to apply for the entry-level ${role} position at ${company}. As an early-career applicant, I bring current training, project experience and genuine enthusiasm for the field — all detailed in my attached resume.\n\nWhat I may lack in years, I make up for in preparation, reliability and learning speed. I would welcome the opportunity to prove that in an interview.\n${sig}`;
        break;
      case "thank-you":
        subject = `Thank You — ${role} Interview`;
        body = short
          ? `Dear ${to},\n\nThank you for interviewing me for the ${role} position at ${company}. I enjoyed our conversation${f.topic ? `, especially ${f.topic}` : ""}, and it strengthened my interest in the role. I look forward to the next steps.\n${sig}`
          : `Dear ${to},\n\nThank you for taking the time to interview me for the ${role} position at ${company}. I enjoyed learning more about the team and the work ahead${f.topic ? `, and I particularly appreciated our discussion about ${f.topic}` : ""}.\n\nThe conversation confirmed my strong interest in this role. I remain confident that my background fits what you are looking for, and I would be glad to provide any further information.\n\nThank you again for your consideration.\n${sig}`;
        break;
    }
    // Formal is a genuinely fuller letter, not Medium with a different
    // sign-off: the opening paragraph is replaced with a formal version,
    // and a fuller formal closing is added before the sign-off.
    if (f.version === "formal" && !short) {
      const formalOpen: Record<string, string> = {
        "resume-to-hr": `I am writing to respectfully submit my resume for your consideration for suitable ${role} openings at ${company}. My experience and skills are summarised in the attached resume, which I have tailored to the kind of work your team does.`,
        vacancy: `I am writing to formally apply for the ${role} position at ${company}${f.ref ? ` (reference: ${f.ref})` : ""}. I have read the requirements with care and believe my experience matches the role well. My resume and cover letter are attached for your review.`,
        "follow-up": `I am writing to respectfully follow up on my application for the ${role} position at ${company}, which I submitted ${f.days} days ago. I would be grateful for any update on the progress of the process.`,
        recruiter: `I am writing to introduce myself as a ${role} currently exploring new opportunities, and to respectfully ask to be considered for roles you are recruiting for. My resume is attached for your files.`,
        internship: `I am writing to formally request an internship at ${company}. I am currently building my skills in ${role} and I am seeking structured, real-world experience under professional supervision.`,
        "entry-level": `I am writing to formally apply for the entry-level ${role} position at ${company}. As an early-career applicant, I bring current training, project experience and genuine enthusiasm for the field — all detailed in my attached resume.`,
        "thank-you": `Thank you for taking the time to interview me for the ${role} position at ${company}. I am most grateful for the opportunity to meet the team and to learn more about the work ahead${f.topic ? `, and I particularly appreciated our discussion about ${f.topic}` : ""}.`,
      };
      const formalClose = f.type === "follow-up" || f.type === "thank-you"
        ? "Thank you again for your time and consideration. I look forward to hearing from you."
        : "I would be most grateful for your consideration. I am available for interview at your convenience and can provide references and original documents on request.";
      const parts = body.split("\n\n");
      body = [parts[0], formalOpen[f.type], ...parts.slice(2)].join("\n\n");
      body = body.replace(`\n${sig}`, `\n\n${formalClose}\n${sig}`);
    }
    setOut({ subject, body });
  };

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Card title="Email details">
          <div className="grid gap-4">
            <Field label="Email type">
              <select className={inputCls} value={f.type} onChange={(e) => set({ type: e.target.value })}>
                {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Version">
                <select className={inputCls} value={f.version} onChange={(e) => set({ version: e.target.value })}>
                  <option value="short">Short</option>
                  <option value="medium">Medium</option>
                  <option value="formal">Formal</option>
                </select>
              </Field>
              <Field label="Your name"><input className={inputCls} value={f.name} onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="Your phone (optional)"><input className={inputCls} value={f.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Job title"><input className={inputCls} value={f.role} onChange={(e) => set({ role: e.target.value })} /></Field>
              <Field label="Company"><input className={inputCls} value={f.company} onChange={(e) => set({ company: e.target.value })} /></Field>
              <Field label="Addressed to (optional)"><input className={inputCls} value={f.contact} onChange={(e) => set({ contact: e.target.value })} placeholder="Ms. Khan / HR Team" /></Field>
              <Field label="Job reference (optional)"><input className={inputCls} value={f.ref} onChange={(e) => set({ ref: e.target.value })} /></Field>
              {f.type === "follow-up" && <Field label="Days since you applied"><input className={inputCls} value={f.days} onChange={(e) => set({ days: e.target.value })} /></Field>}
              {f.type === "thank-you" && <Field label="A topic you discussed (optional)"><input className={inputCls} value={f.topic} onChange={(e) => set({ topic: e.target.value })} placeholder="the new reporting project" /></Field>}
            </div>
          </div>
          <button type="button" className={`${btnPrimary} mt-5`} onClick={generate}>Generate email</button>
          {formError && <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{formError}</p>}
          <p className="mt-3 text-xs text-slate-500">Follow-ups work best 7–10 days after applying. One polite follow-up is professional; three become noise. Formal uses fuller, more courteous wording than Medium — not just a different sign-off.</p>
        </Card>

        <Card title="Your email — copy, paste, personalise" action={out ? <CopyButton text={`Subject: ${out.subject}\n\n${out.body}`} label="Copy email" /> : undefined}>
          {out ? (
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Subject</p>
                <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white">{out.subject}</p>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Body</p>
                <pre className="whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-sans text-sm leading-relaxed text-slate-200">{out.body}</pre>
              </div>
              <p className="text-xs text-slate-500">Attach your resume as a PDF named “YourName-Resume.pdf” before sending — and double-check the company and role names.</p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Fill in the details and generate. Seven email types, three lengths — every version uses only the facts you provide.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
