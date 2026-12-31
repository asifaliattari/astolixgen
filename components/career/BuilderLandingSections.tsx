import Link from "next/link";

/**
 * Landing-page content for /tools/ai-resume-builder, rendered BELOW the
 * builder itself. All copy is factual and claim-free: no statistics,
 * testimonials, success stories or score guarantees. The mock cards in
 * section 1 are layout previews only — they are not real people's resumes.
 */

const sectionHeading =
  "font-display text-2xl font-semibold text-white";
const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-6";
const muted = "mt-2 text-sm leading-relaxed text-slate-400";

/* ------------------------------------------------------------------ */
/* 1. Template previews — pure HTML/CSS mock resumes                  */
/* ------------------------------------------------------------------ */

type Preview = {
  name: string;
  note: string;
  nameClass: string;
  headClass: string;
  fontFamily: string;
  centered?: boolean;
  educationFirst?: boolean;
  skillsForward?: boolean;
};

const PREVIEWS: Preview[] = [
  {
    name: "ATS Classic",
    note: "Single-column, conservative. Standard headings a parser reads reliably.",
    nameClass: "text-left text-[19px] font-bold text-slate-900",
    headClass:
      "mt-3 border-b border-slate-700 pb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-900",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },
  {
    name: "Modern Professional",
    note: "Clean sans-serif with a cyan accent. Still single-column and ATS-readable.",
    nameClass: "text-left text-[19px] font-bold text-slate-900",
    headClass:
      "mt-3 border-b-2 border-cyan-600 pb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-cyan-800",
    fontFamily: "Inter, Arial, sans-serif",
  },
  {
    name: "Executive",
    note: "Centred name with wide letter-spacing, for senior and leadership roles.",
    nameClass: "text-center text-[19px] font-bold tracking-wide text-slate-900",
    headClass:
      "mt-3 border-b border-slate-300 pb-0.5 text-center text-[9px] font-bold uppercase tracking-[0.3em] text-slate-600",
    fontFamily: "Georgia, serif",
    centered: true,
  },
  {
    name: "Fresh Graduate",
    note: "Education above experience — right for first applications.",
    nameClass: "text-left text-[19px] font-bold text-slate-900",
    headClass:
      "mt-3 border-b-2 border-violet-500 pb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-800",
    fontFamily: "Inter, Arial, sans-serif",
    educationFirst: true,
  },
  {
    name: "Technical & IT",
    note: "Skills-forward layout for engineering and IT roles.",
    nameClass: "text-left text-[18px] font-bold text-slate-900",
    headClass:
      "mt-3 border-b border-slate-200 pb-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-slate-800",
    fontFamily: "Inter, Arial, sans-serif",
    skillsForward: true,
  },
  {
    name: "International Minimalist",
    note: "Quiet, spacious and neutral — travels well across countries and cultures.",
    nameClass: "text-left text-[18px] font-light tracking-wide text-slate-900",
    headClass:
      "mt-4 pb-0.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-slate-500",
    fontFamily: "Inter, Arial, sans-serif",
  },
];

function MockResume({ p }: { p: Preview }) {
  const align = p.centered ? "text-center" : "text-left";
  const body = (
    <>
      <p className={p.nameClass}>Alex Example</p>
      <p className="mt-0.5 text-[9px] leading-snug text-slate-500">
        City, Country · email@example.com · +00 000 0000000
      </p>
      {p.skillsForward && (
        <p className="mt-2 text-[9px] leading-snug text-slate-600">
          <span className="font-bold text-slate-800">Skills:</span> Skill A ·
          Skill B · Skill C · Skill D
        </p>
      )}
      {p.educationFirst ? (
        <>
          <p className={p.headClass}>Education</p>
          <p className="mt-1 text-[9px] leading-snug text-slate-600">
            Degree Name — University Name, Year
          </p>
          <p className={p.headClass}>Experience</p>
          <p className="mt-1 text-[9px] leading-snug text-slate-600">
            Job Title — Organisation, Dates
          </p>
        </>
      ) : (
        <>
          <p className={p.headClass}>Experience</p>
          <p className="mt-1 text-[9px] leading-snug text-slate-600">
            Job Title — Organisation, Dates
          </p>
          <p className={p.headClass}>Education</p>
          <p className="mt-1 text-[9px] leading-snug text-slate-600">
            Degree Name — University Name, Year
          </p>
        </>
      )}
      {!p.skillsForward && (
        <p className={p.headClass}>Skills</p>
      )}
      {!p.skillsForward && (
        <p className="mt-1 text-[9px] leading-snug text-slate-600">
          Skill A · Skill B · Skill C
        </p>
      )}
    </>
  );
  return (
    <div className="rounded-xl bg-white p-4 shadow-lg" style={{ fontFamily: p.fontFamily }}>
      <div className={align}>{body}</div>
    </div>
  );
}

function TemplatePreviews() {
  return (
    <section aria-labelledby="template-previews" className="mt-16">
      <h2 id="template-previews" className={sectionHeading}>
        Six templates to choose from
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
        Every template is single-column with standard headings, so all six stay
        readable by applicant tracking systems. The cards below show layout
        only — placeholder text, not a real person&apos;s resume. Pick the
        layout in the builder and your own details fill it in.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PREVIEWS.map((p) => (
          <figure key={p.name} className={card}>
            <MockResume p={p} />
            <figcaption className="mt-4">
              <p className="font-semibold text-white">{p.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                {p.note}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Preview — your resume uses this layout.
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. How it works                                                     */
/* ------------------------------------------------------------------ */

const STEPS = [
  {
    title: "Choose your country and role",
    text: "The guidance box shows that market's rules for resume length, photos and spelling before you start typing.",
  },
  {
    title: "Fill in the steps",
    text: "Work through personal details, summary, experience, education, skills and more, one step at a time.",
  },
  {
    title: "Watch the live preview",
    text: "The preview updates as you type, so what you see is what the exported resume will look like.",
  },
  {
    title: "Check ATS and quality",
    text: "Run the ATS Checker against your target job description and fix anything it flags before you send the resume.",
  },
  {
    title: "Export PDF or Word",
    text: "Print to PDF for most online applications, or download the Word-compatible (.doc) version when an employer asks for an editable file.",
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="mt-16">
      <h2 id="how-it-works" className={sectionHeading}>
        How it works
      </h2>
      <ol className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className={card}>
            <p className="text-sm font-bold text-cyan-300">Step {i + 1}</p>
            <p className="mt-1 font-semibold text-white">{s.title}</p>
            <p className={muted}>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Original sample resumes (fictional, under ~120 words each)       */
/* ------------------------------------------------------------------ */

function Samples() {
  return (
    <section aria-labelledby="sample-resumes" className="mt-16">
      <h2 id="sample-resumes" className={sectionHeading}>
        Sample resumes
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
        Two short examples of the kind of resume this builder produces. Both
        are invented for illustration — the people, employers and numbers are
        fictional, and nothing here is a claim about a real applicant.
      </p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <article className={card}>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Sample — fictional example for illustration only
          </p>
          <h3 className="mt-2 text-lg font-semibold text-white">
            Software Engineer
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Software engineer with three years of experience building web
            applications with JavaScript and Python, focused on reliable,
            well-tested code.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
            <li>
              Rebuilt a checkout page, cutting failed payments by a third in
              the first quarter after launch.
            </li>
            <li>
              Automated weekly reporting, saving the team roughly six hours
              of manual work each week.
            </li>
            <li>
              Wrote tests covering the main user flows, reducing repeat bugs
              reported after releases.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-200">Skills:</span>{" "}
            JavaScript, TypeScript, Python, React, SQL, Git.
          </p>
        </article>
        <article className={card}>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Sample — fictional example for illustration only
          </p>
          <h3 className="mt-2 text-lg font-semibold text-white">
            Office Assistant
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Organised office assistant with two years of experience supporting
            a busy team of twelve, handling schedules, records and visitors
            with care.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
            <li>
              Managed the team calendar and meeting rooms, reducing double
              bookings to none over six months.
            </li>
            <li>
              Reorganised the filing system so any document could be found
              within two minutes.
            </li>
            <li>
              Welcomed visitors and answered calls, keeping a clear log of
              every enquiry.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-200">Skills:</span>{" "}
            Scheduling, record keeping, MS Office, customer service, typing
            (55 wpm).
          </p>
        </article>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. ATS resume guide                                                 */
/* ------------------------------------------------------------------ */

const ATS_POINTS = [
  {
    title: "One column, standard headings",
    text: "Use a single column and ordinary headings such as Experience, Education and Skills. Multi-column layouts, tables and text boxes are where parsers most often lose or scramble content.",
  },
  {
    title: "Selectable text, nothing baked into images",
    text: "Your resume must be real text a system can select and copy — not a screenshot, photo or scanned image of a resume.",
  },
  {
    title: "Mirror keywords honestly",
    text: "If the job description asks for a skill you genuinely have, use the employer's own wording for it. Do not add skills or experience you cannot demonstrate — recruiters verify claims in interviews and reference checks.",
  },
  {
    title: "No graphics, headers or footers",
    text: "Skip icons, charts, logos and decorative graphics, and keep contact details in the body of the page rather than a header or footer, where some parsers never look.",
  },
  {
    title: "Name the file professionally",
    text: "Use a clear name such as Firstname-Lastname-Resume.pdf so a recruiter can find your file again without opening it.",
  },
  {
    title: "PDF or Word — pick by what the employer asks",
    text: "PDF (print) preserves your layout exactly and suits most online applications. The Word-compatible (.doc) version suits employers who ask for an editable file. If no format is specified, PDF is the safer default.",
  },
];

function AtsGuide() {
  return (
    <section aria-labelledby="ats-guide" className="mt-16">
      <h2 id="ats-guide" className={sectionHeading}>
        Writing a resume an ATS can actually read
      </h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {ATS_POINTS.map((p) => (
          <div key={p.title} className={card}>
            <p className="font-semibold text-white">{p.title}</p>
            <p className={muted}>{p.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 text-sm leading-relaxed text-amber-100/90">
        Honest limit: no score, template or format guarantees an ATS pass or
        an interview. Different employers use different systems with different
        settings, and a human still makes the final decision. A clean,
        readable, truthful resume gives you the best chance — it cannot
        promise an outcome.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Resume mistakes checklist                                        */
/* ------------------------------------------------------------------ */

const MISTAKES = [
  "Missing contact details — no phone number or email address for the recruiter to reply to.",
  "Weak duty verbs such as “responsible for” instead of what you actually did and achieved.",
  "No numbers on achievements — claims with no scale, result or timeframe for the reader to judge.",
  "Typos and inconsistent spelling, which readers notice before they notice your experience.",
  "A photo where the market doesn't expect one — some countries expect it, others penalise it; check the country guidance first.",
  "Copied generic objectives that could belong to anyone and say nothing about you.",
  "Skills you cannot demonstrate if asked about them in an interview or a test.",
  "A 5-page resume for a junior role — length should match experience, and most early-career resumes fit one to two pages.",
  "Unreadable file names such as “CV-final-final2.pdf” that a recruiter cannot identify later.",
];

function MistakesChecklist() {
  return (
    <section aria-labelledby="mistakes-checklist" className="mt-16">
      <h2 id="mistakes-checklist" className={sectionHeading}>
        Resume mistakes checklist
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
        Drawn from what the ATS Checker commonly flags. Run through this list
        before you send any resume.
      </p>
      <ul className="mt-6 space-y-3">
        {MISTAKES.map((m) => (
          <li key={m} className="flex gap-3 text-sm leading-relaxed text-slate-300">
            <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rose-400/40 text-xs text-rose-300">
              ✕
            </span>
            {m}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 6. FAQ                                                              */
/* ------------------------------------------------------------------ */

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is it really free?",
    a: "Yes. The builder, all six templates and PDF/Word export are free, with no sign-up and no payment step.",
  },
  {
    q: "Do I need an account?",
    a: "No. There are no accounts. Your work auto-saves in your own browser on your own device, so you can leave and return on the same device and browser.",
  },
  {
    q: "Is my resume uploaded anywhere?",
    a: "No. Your resume stays in your browser; local autosave only. The optional AI buttons are the one exception: they send only that section's facts through the AstolixGen server to OpenAI, nothing is stored by AstolixGen, and AI use is limited to 20 requests per day per visitor.",
  },
  {
    q: "Does a high score guarantee an ATS pass or interview?",
    a: "No. Different employers use different screening systems with different settings, and a human makes the final decision. A high checker score means your resume is well structured and well matched to one job description — it is not a promise of any outcome.",
  },
  {
    q: "PDF or Word — which should I send?",
    a: "Send the format the employer asks for. If none is specified, PDF (print) is the safer default because it preserves your layout exactly. Use the Word-compatible (.doc) version when an employer asks for an editable file.",
  },
  {
    q: "Which template should I choose?",
    a: "Match the role and the market, not your taste alone. ATS Classic is the safest choice for online applications; Executive suits senior and leadership roles; Fresh Graduate puts education first for first applications; Technical & IT leads with skills for engineering and IT roles; International Minimalist is a quiet, neutral option across countries.",
  },
  {
    q: "How long should my resume be?",
    a: "As long as your experience justifies and no longer. Most early-career resumes fit one to two pages. Check the country guidance in the builder — expected length varies by market.",
  },
  {
    q: "Does it work for Gulf, UK and Germany applications?",
    a: "Yes. The builder includes country guidance for markets including Pakistan, Saudi Arabia, the UAE, the United Kingdom, Germany, Canada and Australia, covering length, photo and spelling conventions for each. The country guides linked below go into more detail.",
  },
  {
    q: "Can I import my old CV?",
    a: "Yes. You can import a PDF, a Word file or a photo (read with OCR), or paste existing resume text, and then edit it in the builder's steps.",
  },
];

function Faq() {
  return (
    <section aria-labelledby="faq" className="mt-16">
      <h2 id="faq" className={sectionHeading}>
        Frequently asked questions
      </h2>
      <div className="mt-6 space-y-4">
        {FAQS.map((f) => (
          <div key={f.q} className={card}>
            <h3 className="font-semibold text-white">{f.q}</h3>
            <p className={muted}>{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Internal links                                                   */
/* ------------------------------------------------------------------ */

type LinkItem = { href: string; label: string };

const COUNTRY_LINKS: LinkItem[] = [
  { href: "/resume-builder/pakistan", label: "Resume format for Pakistan" },
  { href: "/resume-builder/saudi-arabia", label: "Resume format for Saudi Arabia" },
  { href: "/resume-builder/uae", label: "Resume format for the UAE" },
  { href: "/resume-builder/united-kingdom", label: "Resume format for the United Kingdom" },
  { href: "/resume-builder/germany", label: "Resume format for Germany" },
  { href: "/resume-builder/canada", label: "Resume format for Canada" },
  { href: "/resume-builder/australia", label: "Resume format for Australia" },
];

const ROLE_LINKS: LinkItem[] = [
  { href: "/resume-builder/fresh-graduate", label: "Fresh graduate resume guide" },
  { href: "/resume-builder/software-engineer", label: "Software engineer resume guide" },
  { href: "/resume-builder/data-analyst", label: "Data analyst resume guide" },
  { href: "/resume-builder/office-assistant", label: "Office assistant resume guide" },
];

const TOOL_LINKS: LinkItem[] = [
  { href: "/tools/ats-resume-checker", label: "ATS Resume Checker — score your resume against a job description" },
  { href: "/tools/cover-letter-generator", label: "Cover Letter Generator — a matching letter for the same application" },
  { href: "/tools/job-application-email-generator", label: "Job Application Email Generator — the email that carries your resume" },
  { href: "/tools/interview-question-generator", label: "Interview Question Generator — practise questions for the role" },
  { href: "/tools/resume-bullet-improver", label: "Resume Bullet Improver — strengthen weak achievement bullets" },
  { href: "/tools/resume-grammar-checker", label: "Resume Grammar Checker — catch typos before you send" },
  { href: "/tools/ats-keyword-matcher", label: "ATS Keyword Matcher — compare your resume's keywords with a job post" },
];

function LinkGroup({ title, links }: { title: string; links: LinkItem[] }) {
  return (
    <div>
      <h3 className="font-semibold text-white">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InternalLinks() {
  return (
    <section aria-labelledby="more-guides-tools" className="mt-16">
      <h2 id="more-guides-tools" className={sectionHeading}>
        More guides and tools
      </h2>
      <div className="mt-6 grid gap-8 md:grid-cols-3">
        <LinkGroup title="Resume guides by country" links={COUNTRY_LINKS} />
        <LinkGroup title="Resume guides by role" links={ROLE_LINKS} />
        <LinkGroup title="Related career tools" links={TOOL_LINKS} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export default function BuilderLandingSections() {
  return (
    <>
      <TemplatePreviews />
      <HowItWorks />
      <Samples />
      <AtsGuide />
      <MistakesChecklist />
      <Faq />
      <InternalLinks />
    </>
  );
}
