"use client";

import { useState } from "react";
import { SKILL_BANK, generateSummary, grammarCheck, improveBullet, lexiconSkills, topKeywords } from "@/lib/career";
import { Card, CopyButton, Field, PrivacyNote, btnPrimary, inputCls } from "./ui";

type V = Record<string, string>;
interface FDef { key: string; label: string; type?: "text" | "textarea" | "select"; options?: string[]; rows?: number; placeholder?: string }
interface TDef { fields: FDef[]; run: (v: V) => string[] }

const split = (s: string) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);
const linesOf = (s: string) => (s || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);

const DEFS: Record<string, TDef> = {
  "professional-summary-generator": {
    fields: [
      { key: "role", label: "Your job title / target role", placeholder: "Data Analyst" },
      { key: "years", label: "Years of experience", placeholder: "3 years" },
      { key: "skills", label: "Your strongest skills (comma separated)", placeholder: "SQL, Power BI, Excel" },
      { key: "industry", label: "Industry (optional)", placeholder: "retail / banking / logistics" },
      { key: "strength", label: "A real strength (optional)", placeholder: "calm stakeholder communication" },
      { key: "audience", label: "Situation", type: "select", options: ["professional", "graduate", "career-change"] },
      { key: "previousField", label: "Previous field (career change only)", placeholder: "banking operations" },
    ],
    run: (v) => generateSummary({ role: v.role || "professional", years: v.years, skills: split(v.skills), industry: v.industry, strength: v.strength, audience: (v.audience as "professional" | "graduate" | "career-change") || "professional", previousField: v.previousField }),
  },
  "resume-bullet-improver": {
    fields: [{ key: "bullets", label: "Your bullet points — one per line", type: "textarea", rows: 8, placeholder: "Responsible for monthly reports\nWorked on customer files\nHelped with data entry" }],
    run: (v) => linesOf(v.bullets).map((b) => {
      const imp = improveBullet(b);
      return /\d/.test(b) ? imp : `${imp}  ← add your real number (how many / how often / % / time saved)`;
    }),
  },
  "ats-keyword-matcher": {
    fields: [
      { key: "jd", label: "Job description", type: "textarea", rows: 8 },
      { key: "resume", label: "Your resume text", type: "textarea", rows: 8 },
    ],
    run: (v) => {
      const jdSkills = lexiconSkills(v.jd || "");
      const low = (v.resume || "").toLowerCase();
      const matched = jdSkills.filter((s) => low.includes(s.toLowerCase()));
      const missing = jdSkills.filter((s) => !low.includes(s.toLowerCase()));
      const rate = jdSkills.length ? Math.round((matched.length / jdSkills.length) * 100) : 0;
      return [
        `Recognised skills in this posting: ${jdSkills.length}. You match ${matched.length} (${rate}%).`,
        `✓ You show: ${matched.join(", ") || "none of the recognised skills"}`,
        `✗ Missing: ${missing.join(", ") || "nothing — full coverage of recognised skills"}`,
        "Only add a missing skill if you genuinely have it and can prove it in an interview. For structure, verbs and a full score, run the ATS Resume Checker.",
      ];
    },
  },
  "resume-headline-generator": {
    fields: [
      { key: "role", label: "Job title", placeholder: "Data Analyst" },
      { key: "skills", label: "Top skills (comma separated)", placeholder: "SQL, Power BI, Python" },
      { key: "years", label: "Experience", placeholder: "3 years" },
      { key: "market", label: "Target market (optional)", placeholder: "UAE / remote / Karachi" },
    ],
    run: (v) => {
      const s = split(v.skills);
      const role = v.role || "Professional";
      const m = v.market ? ` | ${v.market}` : "";
      return [
        `${role} — ${s.slice(0, 3).join(" · ") || "Skilled & Reliable"}${m}`,
        `${role}${v.years ? ` (${v.years})` : ""} | ${s.slice(0, 2).join(" & ") || "Detail-Oriented"}`,
        `${s[0] || "Results"}-focused ${role}${s[1] ? ` skilled in ${s[1]}` : ""}${m}`,
        `${role} — turning ${s[0] || "work"} into measurable results`,
        `${role} | ${s.slice(0, 4).join(" | ") || "Open to work"}`,
      ];
    },
  },
  "skills-suggestion-tool": {
    fields: [
      { key: "cat", label: "Your field", type: "select", options: Object.keys(SKILL_BANK) },
      { key: "current", label: "Skills you already list (optional, comma separated)", placeholder: "Excel, Communication" },
    ],
    run: (v) => {
      const bank = SKILL_BANK[v.cat || "general"] || SKILL_BANK.general;
      const have = new Set(split(v.current || "").map((x) => x.toLowerCase()));
      const fresh = bank.filter((s) => !have.has(s.toLowerCase()));
      return [
        `Commonly screened skills for ${v.cat || "general"} roles:`,
        bank.join(" · "),
        have.size ? `You already list ${have.size} of them. Candidates to consider adding (only if true): ${fresh.join(", ") || "none — your list covers this bank"}.` : "Add the ones you can honestly demonstrate, then prove each in an experience bullet or project.",
      ];
    },
  },
  "job-description-analyzer": {
    fields: [{ key: "jd", label: "Paste the job description", type: "textarea", rows: 10 }],
    run: (v) => {
      const jd = v.jd || "";
      const skills = lexiconSkills(jd);
      const words = topKeywords(jd, 15);
      const low = jd.toLowerCase();
      const seniority = /senior|lead|manager|head of|principal/.test(low) ? "Senior-leaning (senior/lead/manager language detected)" : /junior|entry|intern|trainee|fresher/.test(low) ? "Entry-leaning (junior/entry language detected)" : "Mid-level or unspecified";
      const edu = /bachelor|master|degree|mba|phd/.test(low) ? "A degree requirement is mentioned — check whether experience can substitute." : "No explicit degree requirement detected.";
      const flags: string[] = [];
      if (/(processing|visa|registration|training)\s+fee|fee\s+(of|is)\s+\$|pay\s+(a\s+)?(fee|deposit)/.test(low)) flags.push("⚠ Mentions a fee/deposit for candidates — a classic job-scam sign. Legitimate employers do not charge candidates. Verify the company independently before sending documents or money.");
      if (/whatsapp|telegram/.test(low) && !/@/.test(jd)) flags.push("⚠ Contact appears to be chat-app only with no company email — verify the employer through its official website before applying.");
      if (/urgent(ly)?\s+(hiring|required)|immediate\s+joining\s+today/.test(low)) flags.push("Note: heavy urgency language — common in genuine bulk hiring and in scams alike. Verify first.");
      return [
        `Recognised required skills (${skills.length}): ${skills.join(", ") || "none detected from our skills list"}`,
        `Most repeated keywords: ${words.join(", ")}`,
        `Seniority signal: ${seniority}.`,
        edu,
        ...(flags.length ? flags : ["No common scam phrases detected — still verify the employer's official channels before sharing personal documents."]),
      ];
    },
  },
  "resignation-letter-generator": {
    fields: [
      { key: "name", label: "Your name" },
      { key: "manager", label: "Manager's name", placeholder: "Mr. Ahmed Raza" },
      { key: "company", label: "Company" },
      { key: "role", label: "Your current role" },
      { key: "lastDay", label: "Last working day", placeholder: "30 November 2026" },
      { key: "thanks", label: "One thing you are grateful for (optional)", placeholder: "the chance to lead the reporting project" },
    ],
    run: (v) => [
      `Dear ${v.manager || "Manager"},\n\nPlease accept this letter as formal notice of my resignation from my position as ${v.role || "[your role]"} at ${v.company || "[company]"}. My last working day will be ${v.lastDay || "[date]"}, in line with my notice period.\n\nI am grateful for ${v.thanks || "the opportunities I have had to grow professionally"} during my time here, and for the support of you and the team. I will do everything reasonable to hand over my responsibilities smoothly before I leave.\n\nThank you again for the opportunity to be part of the team. I wish ${v.company || "the company"} continued success.\n\nKind regards,\n${v.name || "[Your Name]"}`,
    ],
  },
  "interview-question-generator": {
    fields: [
      { key: "role", label: "Target role", placeholder: "Data Analyst" },
      { key: "level", label: "Level", type: "select", options: ["entry", "mid", "senior"] },
    ],
    run: (v) => {
      const role = v.role || "this role";
      const r = role.toLowerCase();
      const roleQs = /data|analy/.test(r)
        ? ["Walk me through a dashboard or report you built. Who used it, and what decision did it change?", "How do you clean a messy dataset before analysing it?", "Which tools do you use daily, and how deep is your SQL?"]
        : /software|developer|engineer/.test(r)
          ? ["Tell me about the hardest bug you have fixed. How did you isolate it?", "How do you test your code before it ships?", "Describe a system you built end to end — what would you do differently now?"]
          : /office|admin|assistant/.test(r)
            ? ["How do you organise competing tasks from different managers?", "Which office software are you fastest in, and how would you prove it?", "Tell me about a time you caught an error before it became a problem."]
            : /sales/.test(r)
              ? ["Walk me through how you would sell our product to a reluctant customer.", "Tell me about a target you missed. What changed afterwards?", "How do you organise your pipeline each week?"]
              : ["Which parts of this role match your experience most directly?", "Describe the tools and systems you use in this work.", "What would your first 30 days in this role look like?"];
      const levelQs = v.level === "senior"
        ? ["Tell me about a time you led a team through a difficult delivery.", "How do you handle disagreement with a senior stakeholder?"]
        : v.level === "entry"
          ? ["What have you done — projects, courses, internships — to prepare for this role?", "How do you learn a new tool quickly? Give a real example."]
          : ["Tell me about a project you owned from start to finish.", "How do you prioritise when everything is urgent?"];
      const genericBank = !/data|analy|software|developer|engineer|office|admin|assistant|sales/.test(r);
      return [
        `General: “Tell me about yourself” (answer: present role → strongest proof → why this job). “Why do you want this ${role} role, specifically here?”`,
        ...(genericBank ? ["Note: no role-specific question bank for this role yet — the role questions below are strong general questions."] : []),
        ...roleQs.map((q, i) => `Role question ${i + 1}: ${q}`),
        ...levelQs.map((q, i) => `Level question ${i + 1}: ${q}`),
        "Behavioural (answer with STAR — Situation, Task, Action, Result): “Tell me about a difficult problem at work and how you solved it.” “Describe a time you worked under a tight deadline.”",
        "Ask them: “What does success in the first 90 days look like?” and “What is the team structure I would join?”",
      ];
    },
  },
  "linkedin-profile-generator": {
    fields: [
      { key: "role", label: "Role / target role", placeholder: "Data Analyst" },
      { key: "skills", label: "Top skills (comma separated)" },
      { key: "years", label: "Experience", placeholder: "3 years" },
      { key: "achievement", label: "One real achievement (optional)" },
      { key: "goal", label: "What you are looking for", placeholder: "data roles in the UAE" },
    ],
    run: (v) => {
      const s = split(v.skills);
      return [
        `Headline option 1: ${v.role || "Professional"} | ${s.slice(0, 3).join(" | ") || "Open to opportunities"}`,
        `Headline option 2: ${v.role || "Professional"}${v.years ? ` (${v.years})` : ""} — ${s[0] || "Results"}-driven, focused on measurable impact`,
        `About section:\nI am a ${v.role || "professional"}${v.years ? ` with ${v.years} of experience` : ""}, skilled in ${s.join(", ") || "my field's core tools"}. ${v.achievement ? `A result I am proud of: ${v.achievement.replace(/\.$/, "")}. ` : ""}I care about work that is accurate, useful and honestly reported. Currently ${v.goal ? `looking for ${v.goal}` : "open to the right opportunity"} — feel free to connect or message me.`,
      ];
    },
  },
  "career-objective-generator": {
    fields: [
      { key: "role", label: "Target role", placeholder: "Accounts Assistant" },
      { key: "status", label: "Your status", placeholder: "B.Com graduate / final-year student" },
      { key: "skills", label: "Relevant skills or training" },
      { key: "companyType", label: "Company type you are targeting", placeholder: "a trading company / a software house" },
    ],
    run: (v) => [
      `${v.status || "Motivated candidate"} seeking an entry-level ${v.role || "position"} role at ${v.companyType || "a growing organisation"}. Trained in ${v.skills || "the fundamentals of the field"}, with strong accuracy, punctuality and a genuine interest in the work. Ready to contribute from day one and grow under experienced supervision.`,
      `To begin my career as a ${v.role || "professional"} where my training in ${v.skills || "relevant skills"} and my reputation for reliable, careful work can support the team's daily goals — while I keep learning toward full professional competence.`,
    ],
  },
  "experience-achievements-rewriter": {
    fields: [{ key: "lines", label: "Your duty lines — one per line", type: "textarea", rows: 8, placeholder: "Was responsible for handling customer complaints\nDid data entry for invoices\nWorked on monthly closing" }],
    run: (v) => linesOf(v.lines).map((b) => {
      const imp = improveBullet(b.replace(/^was\s+/i, ""));
      return /\d/.test(b) ? imp : `${imp}  ← strengthen with your real metric (volume, accuracy, time saved)`;
    }),
  },
  "resume-grammar-checker": {
    fields: [{ key: "text", label: "Paste the text to check", type: "textarea", rows: 10 }],
    run: (v) => {
      if (!(v.text || "").trim()) return ["Nothing to check — paste some text first."];
      const { fixed, issues } = grammarCheck(v.text || "");
      return [
        `Issues found: ${issues.map((i) => `${i.type} — ${i.detail}`).join(" | ")}`,
        `Cleaned version:\n${fixed}`,
      ];
    },
  },
  "reference-request-email-generator": {
    fields: [
      { key: "name", label: "Your name" },
      { key: "referee", label: "Referee's name", placeholder: "Ms. Sarah Khan" },
      { key: "relation", label: "How they know you", placeholder: "my manager at Retail Group (2023–2025)" },
      { key: "role", label: "Role you are applying for" },
      { key: "company", label: "Company (optional)" },
      { key: "deadline", label: "Deadline (optional)", placeholder: "by 15 November" },
    ],
    run: (v) => [
      `Subject: Request for a reference — ${v.name || "[Your Name]"}\n\nDear ${v.referee || "[Name]"},\n\nI hope you are well. I am applying for a ${v.role || "[role]"} position${v.company ? ` at ${v.company}` : ""}, and I would be grateful if you would agree to act as my referee. As ${v.relation || "someone who has worked with me"}, your perspective on my work would carry real weight.\n\nI have attached my updated resume so you can see how I have described my experience — please let me know if anything needs correcting. If the employer contacts you, they usually ask about my responsibilities, reliability and how I work with others.${v.deadline ? ` The employer's deadline is ${v.deadline}, if that helps your planning.` : ""}\n\nThank you very much for considering this — and for everything I learned while working with you.\n\nWarm regards,\n${v.name || "[Your Name]"}`,
    ],
  },
};

export default function ToolRunner({ slug }: { slug: string }) {
  const def = DEFS[slug];
  const [values, setValues] = useState<V>({});
  const [outputs, setOutputs] = useState<string[] | null>(null);
  if (!def) return null;
  const set = (k: string, val: string) => setValues((p) => ({ ...p, [k]: val }));

  return (
    <div className="space-y-6">
      <PrivacyNote />
      <Card title="Enter your real details">
        <div className="grid gap-4">
          {def.fields.map((f) => (
            <Field key={f.key} label={f.label}>
              {f.type === "textarea" ? (
                <textarea className={inputCls} rows={f.rows ?? 5} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
              ) : f.type === "select" ? (
                <select className={inputCls} value={values[f.key] ?? f.options?.[0] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
                  {(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input className={inputCls} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
              )}
            </Field>
          ))}
        </div>
        <button type="button" className={`${btnPrimary} mt-5`} onClick={() => {
          const hasText = def.fields.some((f) => f.type !== "select" && (values[f.key] ?? "").trim() !== "");
          setOutputs(hasText
            ? def.run({ ...Object.fromEntries(def.fields.filter((f) => f.type === "select").map((f) => [f.key, values[f.key] ?? f.options?.[0] ?? ""])), ...values })
            : ["Fill in at least one field first — the tool has nothing to work with yet."]);
        }}>
          Generate
        </button>
      </Card>

      {outputs && (
        <Card title="Your results — edit before you use them" action={<CopyButton text={outputs.join("\n\n")} label="Copy all" />}>
          <div className="space-y-3">
            {outputs.map((o, i) => (
              <div key={i} className="group relative rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-200">{o}</pre>
                <div className="mt-2"><CopyButton text={o} label="Copy this" /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Generated from your inputs only — check every line for truth before it goes on a resume or email.</p>
        </Card>
      )}
    </div>
  );
}
