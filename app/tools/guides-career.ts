import type { ToolGuideContent } from "./guide-types";

/** Guides for the career tools: dedicated pages, runner generators and
 *  builder guidance pages. All content is honest-use guidance — these
 *  tools reword the visitor's real facts and never invent credentials. */
export const CAREER_GUIDES: Record<string, ToolGuideContent> = {
  "ai-resume-builder": {
    about:
      "This builder creates a complete resume step by step — personal details, summary, experience, education, skills and more — with country-correct formatting, six templates, a live preview and PDF and Word export. The free writing help runs on transparent patterns in your browser and only ever rewords facts you provide; optional AI buttons, when set up, rewrite your own facts through our server.",
    steps: [
      "Choose your target country first — the guidance box shows that market's rules for length, photos and spelling.",
      "Work through the ten steps; the preview updates as you type and auto-saves on this device only.",
      "Use the summary and bullet help to reword your real facts, adding your true numbers.",
      "Pick a template, check the preview page by page, then export PDF or Word.",
      "Run the exported text through the ATS Resume Checker against your target job description.",
    ],
    example:
      "A fresh graduate targeting the UAE picks the country first, learns the expected length and photo convention from the guidance box, then enters education before experience using the Fresh Graduate template. A duty line like “responsible for reports” becomes “Prepared weekly sales reports used by 12 managers” once she adds her real number — the builder prompts for the metric, but only she can supply it truthfully.",
    tips: [
      "Single column, standard headings and selectable text are what ATS parsers handle reliably — every export keeps all three.",
      "Tailor skills and summary to each posting; one generic resume underperforms everywhere.",
      "Your work auto-saves on this device only, so finish sensitive details on a device you control.",
    ],
    faq: [
      { q: "Is it really free, and do I need an account?", a: "Yes, free with no sign-up. The builder runs in your browser; optional AI rewrite buttons, when set up, send only the text you ask them to rewrite." },
      { q: "Will it pass an ATS?", a: "Exports use the structure parsers handle best, but every employer configures screening differently. Treat the ATS Checker score as preparation, not a guarantee." },
      { q: "Which template should I choose?", a: "Fresh Graduate for first jobs (education first), a standard chronological template for experienced applicants, and your target country's format rules over personal taste." },
    ],
  },
  "ats-resume-checker": {
    about:
      "This checker scores your resume against a real job description: recognised-skill coverage, keyword overlap, section structure, contact details, action-verb strength and measurable results, ending in a prioritised fix list. Everything is computed locally in your browser, so your resume text is not uploaded for the check.",
    steps: [
      "Paste your resume text — copy it from your document so headings and bullets survive.",
      "Paste the full job description you are targeting, not a summary of it.",
      "Read the score breakdown to see which component is costing you most.",
      "Work the prioritised fix list top-down, adding only skills you genuinely have.",
      "Re-check after editing, and repeat separately for each different posting.",
    ],
    example:
      "A data-entry applicant whose resume never mentions Excel, while the posting asks for Excel, typing speed and record keeping, scores poorly on skill coverage — the heaviest-weighted component. Adding an honest skills line and one bullet with a real figure (“Checked 500+ records daily”) lifts both coverage and measurable-results components, which is exactly the order the fix list recommends.",
    tips: [
      "Only add a “missing” skill if you genuinely have it — interviews expose keyword stuffing fast.",
      "Mirror the posting's exact tool names and job-title terms where they truthfully apply.",
      "Standard headings (Experience, Education, Skills) parse reliably; creative headings often do not.",
    ],
    faq: [
      { q: "What does the score measure?", a: "Skill coverage against the posting (biggest weight), keyword overlap, structure, contact details, verb strength and quantified lines. It cannot see visual formatting." },
      { q: "Does a high score guarantee passing?", a: "No. Employers configure systems differently and some screen by hand. The score is preparation, not prophecy." },
      { q: "Is my resume uploaded?", a: "No — the check is computed locally in your browser. Your text stays on your device." },
    ],
  },
  "ats-resume-fixer": {
    about:
      "This fixer rebuilds an uploaded CV the way applicant tracking systems read best: standard headings in a fixed order, one clean column, stronger bullet openings and deduplicated skills. Crucially, it lists honestly what it fixed and what only you can fix — it never invents numbers, skills or experience to make a CV look stronger.",
    steps: [
      "Upload your existing CV in the format the tool accepts.",
      "Review the rebuilt version section by section against your original.",
      "Read the “only you can fix” list — missing metrics, gaps and vague lines need your real facts.",
      "Add your true numbers where prompted, then download the fixed, ATS-friendly version.",
      "Run the result through the ATS Resume Checker against a target posting.",
    ],
    example:
      "A two-column CV with a “My Journey” heading and skills listed three times comes back as one column with Experience, Education and Skills headings in standard order, duplicate skills removed, and bullets starting with verbs. The report also flags “no measurable results in Experience” as yours to fix — because inventing “increased sales 40%” would be fabrication, not fixing.",
    tips: [
      "Keep your original file; compare before replacing it everywhere.",
      "Fix structure here, then tailor content per posting with the checker and keyword matcher.",
      "If the fixer cannot read your file's text, export a fresh PDF or Word copy and retry.",
    ],
    faq: [
      { q: "Will it add skills or numbers I don't have?", a: "Never. It reorganises and rewords what you provided and explicitly lists what only you can supply. Honesty is the design, not a limitation." },
      { q: "Fixer or checker — which first?", a: "Fixer first if your CV's structure is messy or two-column; checker first if structure is fine and you are targeting a specific posting." },
      { q: "What happens to my uploaded CV?", a: "Processing is designed to run in your browser. Check the tool's own notes on the page before uploading anything sensitive." },
    ],
  },
  "cover-letter-generator": {
    about:
      "This generator drafts a tailored cover letter from your real details — role, company, experience and strengths — in a tone you choose, ready to edit until it sounds like you. A cover letter has one job: connect your actual experience to this specific role in the employer's own priorities, which is why the draft is a starting point, not a finished letter.",
    steps: [
      "Enter the role and company, plus your most relevant real experience and skills.",
      "Choose a tone that fits the employer — formal for banks and government, warmer for small teams.",
      "Generate the draft, then rewrite any line that does not sound like you.",
      "Check every claim is one you can defend in the interview.",
      "Keep it to one page, attach it with your resume, and proofread names twice.",
    ],
    example:
      "Applying for a school administrator post, a candidate enters two years of records work and Excel reporting. The draft opens by naming the school and role, links records accuracy to the school's stated need for reliable student data, and closes with availability for interview. She then replaces one generic sentence with her real figure — 800 student records maintained — because specific beats polished.",
    tips: [
      "Name the company and role in the first paragraph; generic letters read as mass mail.",
      "Mirror two or three priorities from the job description, with your evidence for each.",
      "Never claim a skill, result or qualification you cannot back up when asked.",
    ],
    faq: [
      { q: "How long should a cover letter be?", a: "One page, three to four short paragraphs: why this role, your matching evidence, and a courteous close. Longer letters rarely get read fully." },
      { q: "Do employers still read cover letters?", a: "Many do, especially smaller employers and roles involving writing. When a posting asks for one, skipping it can end the application." },
      { q: "Can I reuse the same letter everywhere?", a: "Reuse the structure, never the whole text. Company name, role and matching evidence must change for every application." },
    ],
  },
  "job-application-email-generator": {
    about:
      "This generator drafts professional job-application emails — application, follow-up, recruiter outreach and thank-you — in short, medium and formal versions, each with a proper subject line. Most applications travel by email, and a sloppy message can bury a strong resume before anyone opens the attachment.",
    steps: [
      "Pick the email type: application, follow-up, recruiter or thank-you.",
      "Enter the role, company and your key matching facts.",
      "Choose a length — short for busy recruiters, formal for traditional employers.",
      "Personalise the draft, attach your resume as PDF, and check the attachment is really attached.",
      "Send from a professional email address and keep a copy of what you sent.",
    ],
    example:
      "For a warehouse supervisor post, the short application version uses the subject “Application: Warehouse Supervisor — 4 Years' Experience”, two sentences linking stock-control experience to the posting, and a closing line noting the attached PDF resume. The follow-up version, sent a week later, politely references the original email and restates availability in three lines — persistent without being pushy.",
    tips: [
      "Subject line carries role and your name; recruiters search inboxes by both.",
      "Attach the resume as PDF with a clear filename such as YourName-Resume.pdf.",
      "Follow up once after about a week; repeated chasing harms more than it helps.",
    ],
    faq: [
      { q: "Short, medium or formal — which length?", a: "Short for recruiter inboxes and follow-ups, medium for direct applications, formal for government, banks and traditional firms." },
      { q: "Should the email repeat my cover letter?", a: "No. The email introduces you and the attachment in a few lines; the cover letter, if requested, is the attachment or the fuller text." },
      { q: "When should I send a thank-you email?", a: "Within a day of an interview, briefly restating interest and one specific point from the conversation." },
    ],
  },
  "professional-summary-generator": {
    about:
      "This generator turns your role, years of experience and strongest real skills into a sharp three-to-four-line professional summary for the top of your resume. The summary is the first thing a recruiter reads, so it must state what you are, how experienced, and what you do best — without clichés.",
    steps: [
      "Enter your job title or target role and years of experience.",
      "List your strongest skills, comma separated — the ones you can demonstrate.",
      "Add industry and one real strength if they sharpen the picture.",
      "Generate options and pick the version that sounds most like you.",
      "Edit it in your own words and tailor it to each application.",
    ],
    example:
      "A logistics coordinator with six years' experience enters inventory control, dispatch scheduling and Excel reporting. The generated summary leads with title and years, names those skills, and ends with the kind of operation she supports. She then swaps in her real scale — “for a 40-vehicle fleet” — because a true number separates her summary from every template the recruiter read that morning.",
    tips: [
      "Keep it to three or four lines; a summary is a headline, not a biography.",
      "Lead with title and years, then your two strongest skills.",
      "Delete empty claims like “hardworking team player” unless evidence follows immediately.",
    ],
    faq: [
      { q: "Summary or objective?", a: "Summary for experienced applicants (what you bring), objective mainly for freshers and career changers (what you seek and why you fit)." },
      { q: "How often should I change it?", a: "Tailor skills and emphasis to every application. The facts stay; the selection changes." },
      { q: "Can it invent achievements for me?", a: "No — it works only with facts you enter. Add your real numbers yourself; they are the strongest lines you own." },
    ],
  },
  "resume-bullet-improver": {
    about:
      "This improver rewrites weak duty lines into strong, achievement-led bullet points: swapping openings like “responsible for” for action verbs and tidying each line. It never adds facts — where a number would help, it reminds you to add your own real one.",
    steps: [
      "Paste your experience lines, one bullet per line.",
      "Generate improved versions and compare each with your original.",
      "Add a true number wherever you can — volume, percentage, time or money.",
      "Keep one achievement per bullet and cut duties every applicant shares.",
      "Paste the final bullets into your resume and read them aloud for honesty and flow.",
    ],
    example:
      "“Responsible for weekly reports” becomes “Prepared weekly sales reports used by 12 managers” once the writer supplies the audience size. “Helped with data checking” becomes “Checked 500+ records daily, reducing data errors” with her real volume added. The verb and structure come from the tool; the credibility comes entirely from numbers only she knows.",
    tips: [
      "Start every bullet with a strong verb: Built, Delivered, Reduced, Managed, Trained.",
      "One line per achievement; two ideas in one bullet bury both.",
      "If you cannot explain a bullet in an interview, soften it until you can.",
    ],
    faq: [
      { q: "What if I have no numbers?", a: "Use scope instead: team size, regions covered, systems used, frequency. “Trained 6 new staff” is a number most people actually have." },
      { q: "How many bullets per job?", a: "Three to six for recent roles, fewer for older ones. Quality and relevance beat completeness." },
      { q: "Will it exaggerate my role?", a: "It strengthens verbs and structure only. Check each rewrite still describes what you truly did before using it." },
    ],
  },
  "ats-keyword-matcher": {
    about:
      "This matcher compares your resume text with a job description and lists the recognised skills the posting asks for, which you already show, and which you are missing. Applicant tracking systems match literally, so seeing the exact gap — in the posting's own words — is the fastest honest tailoring you can do.",
    steps: [
      "Paste the full job description.",
      "Paste your resume text as plain text.",
      "Read matched skills first, then the missing list.",
      "Add a missing skill only if you genuinely have it, in the posting's exact wording.",
      "Run the full ATS Resume Checker for structure, verbs and overall score.",
    ],
    example:
      "A posting asking for Excel, pivot tables, SQL and report writing, against a resume mentioning Excel and reports but not pivot tables or SQL, shows two matches and two gaps. If the applicant truly builds pivot tables weekly, adding that exact phrase — with a bullet proving it — is legitimate tailoring. Adding SQL she has never used would be fabrication that collapses at the first technical question.",
    tips: [
      "Mirror exact tool names and job-title terms where they truthfully apply.",
      "Skills belong in both a skills section and experience bullets that prove them.",
      "Repeat the match for each posting; keyword fit is per-job, not general.",
    ],
    faq: [
      { q: "Matcher or full checker?", a: "Matcher for a quick keyword gap list; checker for the full score including structure, verbs and quantified results." },
      { q: "Should I add every missing keyword?", a: "Only ones you can demonstrate. Keyword stuffing with skills you lack can get an application discarded for dishonesty." },
      { q: "Why didn't a skill I have match?", a: "Wording differs — “MS Excel” versus “Microsoft Excel”, or an abbreviation the posting spells out. Align the phrasing truthfully." },
    ],
  },
  "resume-headline-generator": {
    about:
      "This generator produces five professional headline options from your role, top skills and target market, for the line under your name on a resume or job profile. A headline tells a recruiter in three seconds what you are; a vague one wastes the most-read line on the page.",
    steps: [
      "Enter your job title and top skills, comma separated.",
      "Add experience and target market if they sharpen the headline.",
      "Generate five options and pick the most honest, specific one.",
      "Match the headline to the exact job you are applying for.",
      "Use the same headline on LinkedIn and job portals for consistency.",
    ],
    example:
      "An accounts assistant skilled in QuickBooks and reconciliations, targeting Gulf roles, might choose “Accounts Assistant — QuickBooks · Bank Reconciliations · Gulf Experience” over “Hardworking Accounts Professional”. The first headline contains searchable skills and a market; the second contains adjectives every applicant claims. Recruiters search by the first kind.",
    tips: [
      "Format that works: Role — Top Skill · Second Skill · Market or Result.",
      "Skip buzzwords like “guru”, “ninja” and “hardworking”.",
      "Keep it under about 12 words so it survives profile truncation.",
    ],
    faq: [
      { q: "Headline or summary — do I need both?", a: "Headline is the one-line label under your name; summary is the short paragraph below it. Strong resumes use both." },
      { q: "Should my headline be my current job title?", a: "Your target role, if you honestly qualify for it, usually serves better — especially when changing employers or fields." },
      { q: "How many skills belong in a headline?", a: "Two or three strongest, most searchable skills. The skills section carries the full list." },
    ],
  },
  "skills-suggestion-tool": {
    about:
      "This tool suggests role-based skill lists for your field — the skills employers in that field commonly screen for — so you can complete your skills section honestly. It is a memory aid for skills you have but forgot to list, not a menu of skills to claim.",
    steps: [
      "Pick your field or target role.",
      "Read the suggested skills employers commonly screen for.",
      "Add only the ones you can demonstrate, ideally with evidence in your bullets.",
      "Order skills by relevance to the posting, not alphabetically.",
      "Aim for 8–14 skills and remove anything you could not discuss in an interview.",
    ],
    example:
      "A customer-support applicant sees suggestions including CRM tools, ticket handling, live chat and complaint resolution. She genuinely uses a CRM and handles tickets daily, so those go in — and her experience bullets are edited to mention them. Live chat she has never done stays out, however often postings ask for it, until she can claim it truthfully.",
    tips: [
      "Every listed skill should appear somewhere in your experience or projects.",
      "Specific tools (Excel, QuickBooks, AutoCAD) outrank vague labels (computer skills).",
      "Update the list as you learn; a skills section is a living inventory.",
    ],
    faq: [
      { q: "How many skills should I list?", a: "Eight to fourteen is the sweet spot for most resumes — enough to match screening, few enough to stay credible." },
      { q: "Hard skills or soft skills?", a: "Lead with hard, searchable skills. Soft skills need evidence in bullets rather than bare claims in a list." },
      { q: "What if my field is not listed?", a: "Pick the closest field and adapt. The principle — list demonstrable, screened-for skills — transfers to any role." },
    ],
  },
  "job-description-analyzer": {
    about:
      "This analyzer breaks a job posting down into required skills, repeated keywords and seniority signals — and flags wording linked to job scams, such as fees charged to candidates. It helps you tailor an application to what the employer really screens for, and to walk away from postings that are not legitimate.",
    steps: [
      "Paste the full job description text.",
      "Read the required skills and repeated keywords — repetition signals priority.",
      "Check seniority signals against your actual level before applying.",
      "Heed any scam warnings: fees, impossible salary, chat-app-only contact.",
      "Tailor your resume to the top skills, truthfully, then apply through official channels.",
    ],
    example:
      "A posting repeating “Excel” and “reporting” five times while mentioning “teamwork” once is telling you its real screen: spreadsheet reporting. The analyzer surfaces that ranking so tailoring starts there. The same posting asking candidates for a “processing fee” triggers the scam flag — legitimate employers never charge candidates, and that single line should end your interest however attractive the salary.",
    tips: [
      "Verify unfamiliar companies independently before sending documents or money — never send money.",
      "If salary sounds impossible and contact is only via chat apps, treat it as a scam until proven otherwise.",
      "Repeated keywords are the employer's priorities; mirror them only where true.",
    ],
    faq: [
      { q: "What are seniority signals?", a: "Words like “lead”, “mentor”, years demanded and budget responsibility. They reveal the level actually being hired, whatever the title says." },
      { q: "Does a scam flag prove a posting is fake?", a: "It flags wording patterns linked to scams. Verify the company through its official site and channels before deciding — and never pay candidate fees." },
      { q: "Analyzer or keyword matcher?", a: "Analyzer to understand one posting deeply, including legitimacy; matcher to compare your resume against it skill by skill." },
    ],
  },
  "resignation-letter-generator": {
    about:
      "This generator drafts a clear, courteous resignation letter from your details and chosen tone. A good resignation is short, grateful and unambiguous about your last working day — you are protecting references and relationships, not settling scores.",
    steps: [
      "Check your contract's notice period before choosing a last working day.",
      "Enter your name, manager, company, role and last day.",
      "Add one thing you are genuinely grateful for, briefly and specifically.",
      "Generate, adjust the tone, and offer a sensible handover.",
      "Deliver it as your workplace expects — printed, emailed, or both — and keep a copy.",
    ],
    example:
      "A store supervisor on one month's notice resigns effective the last day of next month, thanks her manager for training her on inventory systems, and offers to train her replacement during the notice period. Three short paragraphs, no grievances, dates unambiguous. Months later that manager is a willing referee — the letter did its real job.",
    tips: [
      "Never burn a bridge you may need as a reference, however difficult the job was.",
      "State the last working day as a full date, not “in a month”.",
      "Keep complaints for an exit interview if asked, not the letter.",
    ],
    faq: [
      { q: "How much notice should I give?", a: "Your contract's notice period, or the local custom if none is stated. More notice for senior roles is courteous where possible." },
      { q: "Should I say why I am leaving?", a: "Briefly and positively if at all — “to take up a new opportunity” suffices. Detailed reasons invite debate you do not need." },
      { q: "Email or printed letter?", a: "Follow your employer's process; many workplaces want both. The wording stays the same either way." },
    ],
  },
  "interview-question-generator": {
    about:
      "This generator produces practice interview questions for your target role and level, with answer frameworks including STAR (Situation, Task, Action, Result) for behavioural questions. Preparation with likely questions and real stories from your experience is what separates composed candidates from improvisers.",
    steps: [
      "Enter your target role and experience level.",
      "Generate questions and sort them into ones you can answer now and gaps to prepare.",
      "Draft STAR stories from your real experience for behavioural questions.",
      "Prepare two questions of your own about the role and team.",
      "Practise aloud, timed, so answers stay near two minutes each.",
    ],
    example:
      "Asked “Tell me about a difficult customer”, a support candidate answers with STAR: Situation — a client whose order failed twice; Task — restore trust and resolve it; Action — traced the fault, expedited a replacement, called daily with updates; Result — client stayed and renewed. The framework keeps a real story structured under pressure, where rambling loses the interviewer.",
    tips: [
      "Prepare two STAR stories per strength you claim on your resume.",
      "Answer with numbers and outcomes, not duties — the same rule as resume bullets.",
      "Research the company beforehand; generic answers signal generic interest.",
    ],
    faq: [
      { q: "What is the STAR framework?", a: "Situation, Task, Action, Result — a structure for behavioural answers that keeps real examples clear, complete and brief." },
      { q: "How many stories should I prepare?", a: "Five to seven versatile stories covering teamwork, difficulty, achievement, failure and leadership usually cover most behavioural questions." },
      { q: "What if I have no experience for a question?", a: "Use coursework, volunteering or personal projects honestly, and say what you learned. Invented experience unravels under follow-up questions." },
    ],
  },
  "linkedin-profile-generator": {
    about:
      "This generator drafts LinkedIn headline options and a first-person About section from your real role, skills, experience and goals. LinkedIn is often checked before your resume is opened, so the profile must sound like a professional, not a template — and must agree with your resume exactly.",
    steps: [
      "Enter your role, top skills and experience.",
      "Add one real achievement and what you are looking for.",
      "Generate headlines and an About draft; pick and edit in your own voice.",
      "Align dates, titles and employers exactly with your resume.",
      "Paste into LinkedIn and re-read the public view before finishing.",
    ],
    example:
      "A sales executive's headline becomes “Sales Executive — B2B Accounts · Territory Growth · Karachi & Sindh” instead of just her job title, and her About opens in first person with her territory and a real result. A recruiter searching “B2B sales Karachi” can now find her, and the profile they land on matches the resume she sends.",
    tips: [
      "Headline states role plus value, not merely your current employer's title for you.",
      "Write About in first person and keep it human; recruiters read for judgement as well as skills.",
      "Inconsistencies between LinkedIn and resume raise questions you do not want.",
    ],
    faq: [
      { q: "How long should the About section be?", a: "Two to four short paragraphs: what you do, evidence, and what you are looking for. Walls of text go unread." },
      { q: "Should I mention I am job-seeking?", a: "Use LinkedIn's open-to-work settings thoughtfully; the About text itself usually stays focused on value, especially if currently employed." },
      { q: "Keywords on LinkedIn — do they matter?", a: "Yes, recruiters search by skills and titles. Include your real, searchable skills in headline, About and experience." },
    ],
  },
  "career-objective-generator": {
    about:
      "This generator writes specific, honest career objectives for freshers and early-career applicants — the two-line statement still expected on many South Asian and Gulf CVs. A good objective names the role, your relevant training and what you bring, without copied clichés about reputed organisations.",
    steps: [
      "Enter your status — student, fresh graduate or early-career — and target role.",
      "Add relevant skills or training and the company type you are targeting.",
      "Generate options and pick the most specific one.",
      "Delete any generic line that could belong to any applicant.",
      "Place it under your headline and keep it to two lines.",
    ],
    example:
      "“Fresh B.Com graduate seeking an accounts assistant role in a trading company, bringing QuickBooks training and a three-month internship reconciling supplier ledgers” beats “To work in a reputed organisation where I can grow my career” — the first names role, sector and evidence; the second could be pasted onto any CV in the pile, and recruiters know it.",
    tips: [
      "Name the exact role and company type you are targeting.",
      "Mention your strongest relevant skill, project or internship.",
      "Once you have experience, replace the objective with a professional summary.",
    ],
    faq: [
      { q: "Objective or summary for a fresher?", a: "Objective — you are selling training, projects and potential. Summary suits applicants with work history to summarise." },
      { q: "How long should an objective be?", a: "Two lines, three at most. It is a label for your application, not an essay." },
      { q: "Should I mention the company by name?", a: "If applying to one known employer, yes — it signals a deliberate application. For portal CVs, name the sector instead." },
    ],
  },
  "experience-achievements-rewriter": {
    about:
      "This rewriter converts job-duty lines into achievement statements with measurable framing, each paired with a reminder of the real metric only you can add. Duties describe the job anyone held; achievements describe what you personally did with it — and achievements are what get interviews.",
    steps: [
      "Paste your duty lines, one per line, from your current resume.",
      "Generate achievement-framed rewrites for each.",
      "Answer the metric prompt honestly: how many, how often, how much better?",
      "Keep only achievements you can explain and defend in an interview.",
      "Replace the duty bullets in your resume with the finished achievements.",
    ],
    example:
      "“Responsible for inventory” becomes “Maintained inventory accuracy across 1,200 SKUs through weekly cycle counts” once the writer adds her real scope. “Handled customer complaints” becomes “Resolved 30+ customer complaints weekly, escalating only unresolved cases”. The structure is the tool's; every number must be the writer's own truth.",
    tips: [
      "Ask of every duty: how many, how often, how much better, for whom?",
      "No number available? Use scope — team size, regions, systems, budget handled.",
      "Strong verbs plus scope plus result is the achievement formula.",
    ],
    faq: [
      { q: "What if my job had no measurable results?", a: "Scope and reliability count: volumes handled, deadlines met, people trained, errors prevented. Almost every job has countable scope." },
      { q: "Rewriter or bullet improver?", a: "Rewriter converts duties to achievements with metric prompts; bullet improver polishes lines that are already achievement-shaped." },
      { q: "Can I estimate numbers?", a: "Honest approximations you can explain (“about 30 a week”) are fine. Invented precision (“37% improvement” from nowhere) is not." },
    ],
  },
  "resume-grammar-checker": {
    about:
      "This checker catches common resume mistakes locally: frequent misspellings, double spaces, weak phrasing and capitalisation problems. It is a fast basic check, not a proofreader — the final read-aloud is still yours — but it catches the errors that end applications before a human weighs your experience.",
    steps: [
      "Paste your resume text into the checker.",
      "Work through flagged misspellings, spacing and phrasing issues.",
      "Check names of tools, companies and qualifications twice — the checker may not know them.",
      "Confirm one spelling system throughout, British or American, matched to your target country.",
      "Read the final version aloud; your ear catches what your eye skips.",
    ],
    example:
      "A resume containing “recieved”, “manger” for manager, double spaces after full stops and “responsible for various tasks” gets each flagged in turn. Fixing the spelling takes a minute; replacing the vague line with a specific achievement takes thought. Both matter — one typo can end an application, and one vague line can waste the space where evidence belonged.",
    tips: [
      "One spelling system throughout, matched to your target country.",
      "Tool and company names deserve a manual check — checkers cannot know every proper noun.",
      "Read aloud before sending; it remains the cheapest proofreading there is.",
    ],
    faq: [
      { q: "Is this a full grammar checker?", a: "No — it targets common resume errors: frequent misspellings, spacing, capitalisation and weak phrasing. For final polish, human proofreading still wins." },
      { q: "British or American spelling?", a: "Match your target country: British for Pakistan, Gulf and UK applications; American for the USA. Consistency matters more than the choice." },
      { q: "Is my text uploaded?", a: "The check runs locally in your browser, so your resume text stays on your device." },
    ],
  },
  "reference-request-email-generator": {
    about:
      "This generator drafts a polite reference-request email to a former manager or teacher, with everything they need included. People write better references when you make it easy: remind them what you did, name the role you are targeting, attach your resume, and give them time.",
    steps: [
      "Ask permission before listing anyone as a referee — this email is that ask.",
      "Enter your name, the referee's name, how they know you and the role you are applying for.",
      "Add the company and deadline if known, so they can prioritise.",
      "Generate, personalise one line with a specific shared memory, and attach your updated resume.",
      "Thank them afterwards and tell them the outcome, whatever it is.",
    ],
    example:
      "A graduate emails her final-year project supervisor: reminds him of the project and her role in it, names the junior developer post she is applying for, attaches her resume, and gives a two-week deadline. He can write specifically within minutes instead of reconstructing two-year-old memories — and specific references persuade; vague ones merely exist.",
    tips: [
      "Attach your updated resume so their reference matches your application.",
      "Give at least a week where possible; rushed references read rushed.",
      "Choose referees who saw your relevant work, not merely the most senior names you know.",
    ],
    faq: [
      { q: "When should I ask for a reference?", a: "Before listing them, ideally when you start applying — not when an employer demands one tomorrow." },
      { q: "How many referees do I need?", a: "Usually two: one professional (manager or supervisor) and one academic or second professional, unless the posting specifies otherwise." },
      { q: "What if they decline?", a: "Thank them warmly and ask someone else. A reluctant referee writes a weak reference; a willing one is worth more than a senior name." },
    ],
  },
  "internship-resume-builder": {
    about:
      "This guidance page prepares an internship resume — built on coursework, class projects, volunteer work and genuine enthusiasm — then leads into the free Resume Builder with the Fresh Graduate template, which moves education above experience as internship readers expect. Internship supervisors judge potential in about thirty seconds; structure decides whether yours is seen.",
    steps: [
      "Read the guide on this page for what internship readers look for first.",
      "Open the builder and pick the Fresh Graduate template.",
      "Lead with education and relevant coursework, with grades if they help you.",
      "Describe class and personal projects like real work: goal, tools, result.",
      "Add a short objective naming the internship you want and what you bring.",
    ],
    example:
      "A second-year student with no job history lists relevant coursework, a class project where she built a small inventory spreadsheet for a campus society, and weekend volunteering. Framed with goal, tools and result, the project reads as evidence of exactly the skills the internship needs — potential made visible, which is the whole currency of internship applications.",
    tips: [
      "Coursework is experience at this stage — list the relevant subjects, not all of them.",
      "Projects described with tools and outcomes beat project titles alone.",
      "One page, always, at internship stage.",
    ],
    faq: [
      { q: "What if I have no experience at all?", a: "Coursework, projects, volunteering, societies and skills are your material. Organised well, they are enough for an internship application." },
      { q: "Should I include my GPA?", a: "Include it if it is strong or the posting asks. Otherwise lead with projects and skills." },
      { q: "Objective or summary for internships?", a: "A short objective naming the internship and what you bring — supervisors scan for fit and enthusiasm." },
    ],
  },
  "fresh-graduate-resume-builder": {
    about:
      "This guidance page prepares a first professional resume — education-first and project-powered — then leads into the free Resume Builder with the Fresh Graduate template. Fresh graduates compete on potential: degree, projects, internships and initiative, organised so a busy recruiter sees all four quickly.",
    steps: [
      "Read the guide on this page, then open the builder.",
      "Pick the Fresh Graduate template so education sits above experience.",
      "Describe your final-year project properly: problem, tools, your role, result.",
      "List internships, certifications and online courses that are real and relevant.",
      "Keep it to one page and tailor skills to each posting.",
    ],
    example:
      "A fresh computer-science graduate leads with her degree, then a final-year project — a hostel complaint-tracking app built with two teammates, her part being the database and reporting screens — then a six-week internship and two relevant certifications. A recruiter sees degree, evidence, exposure and initiative in one scan, which is precisely the fresh-graduate case.",
    tips: [
      "One page. Always. Padding a first resume with filler weakens it.",
      "Final-year projects count as experience — describe them like work.",
      "Certifications signal initiative; list real ones, with dates.",
    ],
    faq: [
      { q: "Education or experience first?", a: "Education first for fresh graduates — it is your strongest, most recent credential. Experience takes over after your first role or two." },
      { q: "Should I list school results?", a: "Recent matric/intermediate results can help in some markets; once you hold a degree, they usually shrink to one line or disappear." },
      { q: "How do I stand out with no experience?", a: "Projects with outcomes, internships, volunteering and demonstrable skills — evidence of initiative beats adjectives every time." },
    ],
  },
  "career-change-resume-builder": {
    about:
      "This guidance page prepares a career-change resume — real experience reframed for a new field without inventing a past — then leads into the free Resume Builder starting from your summary. Career changers win by translation: the skills are real, the labels change, and recent training or projects prove current ability.",
    steps: [
      "Read the guide on this page, then open the builder.",
      "Start with your summary — it must answer “why the change?” before the reader asks.",
      "Move transferable skills (data, people, systems, deadlines) to the top.",
      "Add recent projects or certifications in the new field as proof.",
      "Keep older experience honest and brief, emphasising transferable results.",
    ],
    example:
      "A bank operations officer moving into data analytics opens: “Operations officer with eight years in banking, retrained in Excel, SQL and Power BI, now applying reporting and reconciliation discipline to data roles.” Transferable skills lead, a recent dashboard project proves current ability, and banking bullets emphasise reporting accuracy — translation, not reinvention.",
    tips: [
      "Your summary must answer “why the change?” before the reader asks.",
      "Proof beats intention: one real project in the new field outweighs paragraphs of enthusiasm.",
      "Never relabel past job titles into the new field — reframe duties, not history.",
    ],
    faq: [
      { q: "Functional or chronological format?", a: "A hybrid: skills and summary up front, then honest chronological experience. Pure functional formats make recruiters suspicious of gaps." },
      { q: "Should I hide my previous field?", a: "No — explain it. Unexplained history invites worse assumptions than a clear, confident reason for changing." },
      { q: "What proves I can do the new job?", a: "Recent training, projects, volunteering or freelance work in the new field, plus transferable results from the old one." },
    ],
  },
};
