/** Registry of the free career tools. kind: dedicated page, runner (interactive
 *  generator on /tools/[slug]), or builder (guidance page that leads into the
 *  resume builder with the right audience framing). */

export interface ToolMeta {
  slug: string;
  name: string;
  tagline: string;
  kind: "dedicated" | "runner" | "builder";
  intro: string;
  tips: string[];
  audience?: string;
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
}

export const TOOLS: ToolMeta[] = [
  { slug: "ai-resume-builder", image: "/images/batch-d/ai-resume-builder.jpg", imageAlt: "A sample resume page with sections for experience and education", imageCredit: "Photo: DoubleCritch (CC0)", name: "AI Resume Builder", tagline: "Build a complete, ATS-friendly resume step by step — with country formats and 6 templates.", kind: "dedicated", intro: "", tips: [] },
  { slug: "ats-resume-checker", image: "/images/batch-d/ats-resume-checker.jpg", imageAlt: "A completed checklist with ticked boxes", imageCredit: "Photo: 472301 (CC0)", name: "ATS Resume Checker", tagline: "Score your resume against a real job description: keywords, structure, verbs and numbers.", kind: "dedicated", intro: "", tips: [] },
  { slug: "ats-resume-fixer", image: "/images/batch-d/ats-resume-fixer.jpg", imageAlt: "A sample resume page being reviewed", imageCredit: "Photo: DoubleCritch (CC0)", name: "ATS Resume Fixer", tagline: "Upload any CV and download a fixed, ATS-friendly version — weaknesses found, fixed, and listed.", kind: "dedicated", intro: "", tips: [] },
  { slug: "histogram-maker", name: "Histogram Maker", tagline: "Upload a CSV or Excel file and get an accurate, customisable histogram — hover values, statistics, frequency table and Word-ready export.", kind: "dedicated", intro: "", tips: [] },
  { slug: "descriptive-statistics", name: "Descriptive Statistics Calculator", tagline: "Count, mean, median, mode, quartiles, range, variance, SD, CV, SEM, skewness and kurtosis — the full summary in one place.", kind: "dedicated", intro: "", tips: [] },
  { slug: "statistics-calculator", name: "Statistics Calculator — by Group", tagline: "Summary statistics for each combination of categories — count, mean, median and SD per group.", kind: "dedicated", intro: "", tips: [] },
  { slug: "mean-median-mode", name: "Mean Median Mode Calculator", tagline: "Mean, median and mode with Q1, Q3, IQR and range — the three averages compared.", kind: "dedicated", intro: "", tips: [] },
  { slug: "measures-of-dispersion", name: "Measures of Dispersion Calculator", tagline: "Range, IQR, variance, standard deviation, CV and MAD — how spread out is your data?", kind: "dedicated", intro: "", tips: [] },
  { slug: "standard-deviation", name: "Standard Deviation Calculator", tagline: "Sample and population standard deviation, with APA-style reporting.", kind: "dedicated", intro: "", tips: [] },
  { slug: "variance", name: "Variance Calculator", tagline: "Sample and population variance, with mean, SEM and MAD.", kind: "dedicated", intro: "", tips: [] },
  { slug: "coefficient-of-variation", name: "Coefficient of Variation Calculator", tagline: "Relative variability — the standard deviation divided by the mean, as a percentage.", kind: "dedicated", intro: "", tips: [] },
  { slug: "average", name: "Average Calculator", tagline: "Average, sum and count — the arithmetic mean, step by step.", kind: "dedicated", intro: "", tips: [] },
  { slug: "sample-mean", name: "Sample Mean Calculator", tagline: "Sample mean, sum and count, with the standard error.", kind: "dedicated", intro: "", tips: [] },
  { slug: "geometric-mean", name: "Geometric Mean Calculator", tagline: "The n-th root of the product — the right average for growth rates and ratios.", kind: "dedicated", intro: "", tips: [] },
  { slug: "harmonic-mean", name: "Harmonic Mean Calculator", tagline: "The average for rates — n divided by the sum of the reciprocals.", kind: "dedicated", intro: "", tips: [] },
  { slug: "percentile", name: "Percentile Calculator", tagline: "The value at any percentile, and the percentile rank of any value.", kind: "dedicated", intro: "", tips: [] },
  { slug: "probability", name: "Probability Calculator", tagline: "P(A), P(A|B), P(A∩B), P(A∪B) and Bayes' theorem, step by step.", kind: "dedicated", intro: "", tips: [] },
  { slug: "combinations", name: "Combinations Calculator", tagline: "nCr with and without repetition — how many ways to choose, order ignored.", kind: "dedicated", intro: "", tips: [] },
  { slug: "permutations", name: "Permutations Calculator", tagline: "nPr with and without repetition — how many ways to arrange, order counted.", kind: "dedicated", intro: "", tips: [] },
  { slug: "correlation", name: "Correlation Calculator", tagline: "Pearson r and Spearman's rho, with interpretation.", kind: "dedicated", intro: "", tips: [] },
  { slug: "outliers", name: "Outliers Calculator", tagline: "Tukey's fences and Z-scores — which values do not belong?", kind: "dedicated", intro: "", tips: [] },
  { slug: "mean-absolute-deviation", name: "Mean Absolute Deviation Calculator", tagline: "The average distance from the mean — spread in the data's own units.", kind: "dedicated", intro: "", tips: [] },
  { slug: "median-absolute-deviation", name: "Median Absolute Deviation Calculator", tagline: "The median distance from the median — the robust measure of spread.", kind: "dedicated", intro: "", tips: [] },
  { slug: "skewness-kurtosis", name: "Skewness and Kurtosis Calculator", tagline: "Asymmetry and tail weight of a distribution, sample and population.", kind: "dedicated", intro: "", tips: [] },
  { slug: "odds", name: "Odds Calculator", tagline: "Odds to probability and probability to odds.", kind: "dedicated", intro: "", tips: [] },
  { slug: "markov-chain", name: "Markov Chain Calculator", tagline: "Nth-step probability vector and steady-state vector.", kind: "dedicated", intro: "", tips: [] },
  { slug: "box-plot-maker", name: "Box Plot Maker", tagline: "Five-number summary, Tukey fences and outliers — compare groups side by side.", kind: "dedicated", intro: "", tips: [] },
  { slug: "violin-plot-maker", name: "Violin Plot Maker", tagline: "Smoothed density curve with a box plot inside — see the shape and the summary together.", kind: "dedicated", intro: "", tips: [] },
  { slug: "venn-diagram-maker", name: "Venn Diagram Maker", tagline: "2-set and 3-set Venn diagrams from your counts, with counts and percentages on every region.", kind: "dedicated", intro: "", tips: [] },
  { slug: "venn-diagram-calculator", name: "Venn Diagram Calculator", tagline: "Union, intersection, difference and symmetric difference from two lists — items listed, diagram drawn.", kind: "dedicated", intro: "", tips: [] },
  { slug: "stem-and-leaf-plot", name: "Stem-and-Leaf Plot", tagline: "Every value kept and sorted — stems, leaves and a key that says how to read it.", kind: "dedicated", intro: "", tips: [] },
  { slug: "roc-curve-calculator", name: "ROC Curve Calculator", tagline: "ROC curve, AUC by the trapezoidal rule, and the best threshold by Youden's index.", kind: "dedicated", intro: "", tips: [] },
  { slug: "bar-chart-maker", name: "Bar Chart Maker", tagline: "Grouped bars, vertical or horizontal — categories and values with exact values on hover.", kind: "dedicated", intro: "", tips: [] },
  { slug: "pie-chart-maker", name: "Pie Chart Maker", tagline: "Percentages on every slice — the whole as 100%, with angles and a legend.", kind: "dedicated", intro: "", tips: [] },
  { slug: "line-chart-maker", name: "Line Chart Maker", tagline: "Trends over time or categories — one line or several, with exact values on hover.", kind: "dedicated", intro: "", tips: [] },
  { slug: "scatter-chart-maker", name: "Scatter Chart Maker", tagline: "X/Y points with a least-squares trend line, its equation and the correlation.", kind: "dedicated", intro: "", tips: [] },
  { slug: "area-chart-maker", name: "Area Chart Maker", tagline: "Filled areas, stacked or plain — totals that build over time.", kind: "dedicated", intro: "", tips: [] },
  { slug: "radar-chart-maker", name: "Radar Chart Maker", tagline: "Profiles across shared categories — strengths and weaknesses as a shape.", kind: "dedicated", intro: "", tips: [] },
  { slug: "bubble-chart-maker", name: "Bubble Chart Maker", tagline: "Three variables at once — x, y and size, with area-proportional bubbles.", kind: "dedicated", intro: "", tips: [] },
  { slug: "distributions", name: "Distributions Calculator", tagline: "One hub for all eight distributions — pick one, compute probabilities and quantiles, see the curve.", kind: "dedicated", intro: "", tips: [] },
  { slug: "normal-distribution", name: "Normal Distribution Calculator", tagline: "Probabilities, z-scores and quantiles from your mean and SD — bell curve with shaded tails.", kind: "dedicated", intro: "", tips: [] },
  { slug: "binomial-distribution", name: "Binomial Distribution Calculator", tagline: "Exact and cumulative probabilities B(n, p) — mean, variance and the PMF chart.", kind: "dedicated", intro: "", tips: [] },
  { slug: "t-distribution", name: "t Distribution Calculator", tagline: "Probabilities and quantiles for Student's t by degrees of freedom, against the normal curve.", kind: "dedicated", intro: "", tips: [] },
  { slug: "chi-squared-distribution", name: "Chi-Squared Distribution Calculator", tagline: "Probabilities and quantiles by degrees of freedom, with the skewed curve and shaded tails.", kind: "dedicated", intro: "", tips: [] },
  { slug: "f-distribution", name: "F Distribution Calculator", tagline: "Probabilities and quantiles by numerator and denominator degrees of freedom, with the curve.", kind: "dedicated", intro: "", tips: [] },
  { slug: "poisson-distribution", name: "Poisson Distribution Calculator", tagline: "Exact and cumulative probabilities for counts in a fixed interval — mean λ, PMF chart.", kind: "dedicated", intro: "", tips: [] },
  { slug: "weibull-distribution", name: "Weibull Distribution Calculator", tagline: "Probabilities and quantiles by shape and scale — reliability's workhorse, with the curve.", kind: "dedicated", intro: "", tips: [] },
  { slug: "exponential-distribution", name: "Exponential Distribution Calculator", tagline: "Waiting-time probabilities and quantiles by rate, with the curve and the memoryless property.", kind: "dedicated", intro: "", tips: [] },
  { slug: "p-value-calculator", name: "P-Value Calculator", tagline: "Test statistic to p-value for z, t, chi-squared and F — one- or two-tailed, tail area shaded.", kind: "dedicated", intro: "", tips: [] },
  { slug: "z-table", name: "Z Table", tagline: "Interactive standard normal table — look up Φ(z) and critical z, computed live, not copied.", kind: "dedicated", intro: "", tips: [] },
  { slug: "t-table", name: "t Table", tagline: "Interactive t table — critical t by degrees of freedom and alpha, from the same functions as the calculator.", kind: "dedicated", intro: "", tips: [] },
  { slug: "distribution-fitting", name: "Distribution Fitting", tagline: "Fit your data to normal, exponential, Poisson and lognormal by maximum likelihood — ranked by AIC and BIC.", kind: "dedicated", intro: "", tips: [] },
  { slug: "cover-letter-generator", image: "/images/batch-d/cover-letter-generator.jpg", imageAlt: "A 1921 application cover letter for a radio station job", imageCredit: "Photo: Unknown author (Public domain)", name: "Cover Letter Generator", tagline: "A tailored, honest cover letter from your real details — editable before you send it.", kind: "dedicated", intro: "", tips: [] },
  { slug: "job-application-email-generator", image: "/images/batch-d/job-application-email-generator.jpg", imageAlt: "An email inbox on a computer screen", imageCredit: "Photo: PNHTHINH (CC BY-SA 4.0)", name: "Job Application Email Generator", tagline: "Professional application, follow-up, recruiter and thank-you emails in short, medium and formal versions.", kind: "dedicated", intro: "", tips: [] },
  {
    slug: "professional-summary-generator", image: "/images/batch-d/professional-summary-generator.jpg", imageAlt: "A sample director-level CV", imageCredit: "Photo: Colin8317a (CC BY-SA 4.0)", name: "Professional Summary Generator", tagline: "Turn your role, experience and real skills into a sharp 3–4 line summary.",
    kind: "runner",
    intro: "Your summary is the first thing a recruiter reads. Give the generator your real facts — role, years, strongest skills — and pick the version that sounds like you, then edit it in your own words.",
    tips: ["Keep it to 3–4 lines and tailor it to every application.", "Lead with your title and years, then your two strongest skills.", "Never claim a skill or result you cannot back up in an interview."],
  },
  {
    slug: "resume-bullet-improver", image: "/images/batch-d/resume-bullet-improver.jpg", imageAlt: "A hand writing notes with a pen", imageCredit: "Photo: Tookapic (CC0)", name: "Resume Bullet Point Improver", tagline: "Rewrite weak duty lines into strong, achievement-led bullet points.",
    kind: "runner",
    intro: "Paste your experience lines, one per line. The improver swaps weak openings like “responsible for” for strong verbs and tidies each line. It never adds facts — where a number would help, it reminds you to add your own real one.",
    tips: ["Start every bullet with a strong verb: Built, Delivered, Reduced, Managed.", "Add a true number wherever you can — volume, %, time, money.", "One line per achievement; cut duties that every applicant shares."],
  },
  {
    slug: "ats-keyword-matcher", image: "/images/batch-d/ats-keyword-matcher.jpg", imageAlt: "A magnifying glass showing an upside-down image", imageCredit: "Photo: AntanO (CC BY-SA 4.0)", name: "ATS Keyword Matcher", tagline: "Compare your resume with a job description and see the exact skills you match — and miss.",
    kind: "runner",
    intro: "Applicant tracking systems match literally. Paste a job description and your resume text to see which recognised skills the posting asks for, which you already show, and which you are missing.",
    tips: ["Only add a missing skill if you genuinely have it.", "Mirror the posting's exact tool names and job title terms.", "Run the full ATS Checker for structure, verbs and scoring."],
  },
  {
    slug: "resume-headline-generator", image: "/images/batch-d/resume-headline-generator.jpg", imageAlt: "A newspaper with the headline Dewey Defeats Truman", imageCredit: "Photo: Byron H. Rollins (Public domain)", name: "Resume Headline Generator", tagline: "Five professional headline options for your resume and job profiles.",
    kind: "runner",
    intro: "A headline sits under your name and tells a recruiter in three seconds what you are. Generate options from your role, skills and target market, then pick the most honest one.",
    tips: ["Format that works: Role — Top Skill · Second Skill · Market/Result.", "Skip buzzwords like “guru”, “ninja” and “hardworking”.", "Match the headline to the exact job you are applying for."],
  },
  {
    slug: "skills-suggestion-tool", image: "/images/batch-d/skills-suggestion-tool.jpg", imageAlt: "Participants at a skill-building workshop", imageCredit: "Photo: Snehrashmi (CC BY-SA 4.0)", name: "Skills Suggestion Tool", tagline: "Role-based skill lists to complete your skills section — honestly.",
    kind: "runner",
    intro: "Pick your field and get the skills employers in that field commonly screen for. Add only the ones you can demonstrate — then prove them in your experience bullets.",
    tips: ["8–14 skills is the sweet spot for most resumes.", "Order skills by relevance to the posting, not alphabetically.", "Every listed skill should appear somewhere in your experience or projects."],
  },
  {
    slug: "job-description-analyzer", image: "/images/batch-d/job-description-analyzer.jpg", imageAlt: "A historic job advertisement from 1903", imageCredit: "Photo: Unknown author (Public domain)", name: "Job Description Analyzer", tagline: "Break any job posting down: required skills, seniority signals — and scam warnings.",
    kind: "runner",
    intro: "Paste a job description to extract what the employer is really screening for: recognised skills, repeated keywords and seniority signals. The analyzer also flags wording linked to job scams, such as fees charged to candidates.",
    tips: ["Legitimate employers never charge candidates processing or visa fees.", "If the salary sounds impossible and contact is only via chat apps, verify the company independently.", "Tailor your resume to the top skills listed — truthfully."],
  },
  {
    slug: "resignation-letter-generator", image: "/images/batch-d/resignation-letter-generator.jpg", imageAlt: "A farewell ceremony with handshakes at the U.S. State Department", imageCredit: "Photo: U.S. Department of State (Public domain)", name: "Resignation Letter Generator", tagline: "Leave professionally with a clear, courteous resignation letter.",
    kind: "runner",
    intro: "A good resignation is short, grateful and clear about your last working day. Fill in your details and adjust the tone — never burn a bridge you may need as a reference.",
    tips: ["Check your contract's notice period before choosing a last day.", "Thank them for specific opportunities, briefly.", "Offer a sensible handover — it is remembered."],
  },
  {
    slug: "interview-question-generator", image: "/images/batch-d/interview-question-generator.jpg", imageAlt: "Two people in a job interview", imageCredit: "Photo: Alan Cleaver (CC BY 2.0)", name: "Interview Question Generator", tagline: "Practice questions for your role and level, with answer frameworks.",
    kind: "runner",
    intro: "Prepare with likely questions for your target role and level, plus the STAR framework (Situation, Task, Action, Result) for behavioural answers built from your real experience.",
    tips: ["Prepare two STAR stories per strength you claim.", "Research the company and prepare two questions of your own.", "Answer with numbers and outcomes, not duties."],
  },
  {
    slug: "linkedin-profile-generator", image: "/images/batch-d/linkedin-profile-generator.jpg", imageAlt: "Professionals networking at a business reception", imageCredit: "Photo: Foreign and Commonwealth Office (CC BY 2.0)", name: "LinkedIn Headline & About Generator", tagline: "Headlines and an About section that sound like a professional, not a template.",
    kind: "runner",
    intro: "LinkedIn is often checked before your resume is opened. Generate headline options and a first-person About paragraph from your real role, skills and goals.",
    tips: ["Your headline should state role + value, not just your current job title.", "Write About in first person and keep it human.", "Align LinkedIn dates and titles exactly with your resume."],
  },
  {
    slug: "career-objective-generator", image: "/images/batch-d/career-objective-generator.jpg", imageAlt: "A dartboard on a pub wall", imageCredit: "Photo: Mtaylor848 (CC BY-SA 4.0)", name: "Career Objective Generator", tagline: "Specific, honest objectives for freshers and early-career applicants.",
    kind: "runner",
    intro: "Objectives still appear on many South Asian and Gulf CVs. A good one names the role, your relevant training, and what you bring — in two lines, without copied clichés.",
    tips: ["Name the exact role and company type you are targeting.", "Mention your strongest relevant skill or project.", "Delete generic lines like “to work in a reputed organisation”."],
  },
  {
    slug: "experience-achievements-rewriter", image: "/images/batch-d/experience-achievements-rewriter.jpg", imageAlt: "A trophy on display", imageCredit: "Photo: RoyalxOptimum (CC BY-SA 4.0)", name: "Experience-to-Achievements Rewriter", tagline: "Convert job duties into achievement statements with measurable framing.",
    kind: "runner",
    intro: "Duties describe the job; achievements describe you. Paste duty lines and get achievement-framed rewrites, each with a reminder of the real metric only you can add.",
    tips: ["Ask yourself: how many, how often, how much better?", "If no number exists, use scope: team size, regions, systems.", "Keep only achievements you can explain in an interview."],
  },
  {
    slug: "resume-grammar-checker", image: "/images/batch-d/resume-grammar-checker.jpg", imageAlt: "A copyedited manuscript page with editing marks", imageCredit: "Photo: Phoebe (CC BY-SA 3.0)", name: "Resume Grammar Checker", tagline: "Catch common spelling, spacing and style problems before a recruiter does.",
    kind: "runner",
    intro: "A fast local check for common resume mistakes: frequent misspellings, double spaces, weak phrasing and capitalisation. It is a basic checker, not a proofreader — read your final resume aloud as well.",
    tips: ["One typo can end an application — check names of tools and companies twice.", "Use one spelling system (British or American) throughout, matched to your target country.", "Read the final version aloud; your ear catches what your eye skips."],
  },
  {
    slug: "reference-request-email-generator", image: "/images/batch-d/reference-request-email-generator.jpg", imageAlt: "A painting of a man writing a letter of recommendation", imageCredit: "Photo: Antonio Rotta (Public domain)", name: "Reference Request Email Generator", tagline: "Ask a former manager or teacher for a reference — politely and with everything they need.",
    kind: "runner",
    intro: "People write better references when you make it easy: remind them what you did, name the role you are targeting, and give them time. This generator drafts that request.",
    tips: ["Ask permission before listing anyone as a referee.", "Attach your updated resume so their reference matches it.", "Thank them afterwards — and tell them the outcome."],
  },
  {
    slug: "internship-resume-builder", image: "/images/batch-d/internship-resume-builder.jpg", imageAlt: "Students in a college internship program", imageCredit: "Photo: ENERGY.GOV (Public domain)", name: "Internship Resume Builder", tagline: "A first resume built on coursework, projects and potential.",
    kind: "builder", audience: "internship",
    intro: "Internship resumes run on different fuel: coursework, class projects, volunteer work and genuine enthusiasm, organised so a busy supervisor can judge your potential in 30 seconds. Read the guide on this page, then open the builder and pick the Fresh Graduate template — it moves education above experience, which is what an internship reader looks for first.",
    tips: ["Lead with education and relevant coursework.", "Describe class and personal projects like real work: goal, tools, result.", "Add a short objective naming the internship you want and what you bring."],
  },
  {
    slug: "fresh-graduate-resume-builder", image: "/images/batch-d/fresh-graduate-resume-builder.jpg", imageAlt: "A graduation diploma, cap and senior ring", imageCredit: "Photo: University of Texas at Arlington Photograph Collection (CC BY 4.0)", name: "Fresh Graduate Resume Builder", tagline: "Your first professional resume — education-first, project-powered.",
    kind: "builder", audience: "graduate",
    intro: "Fresh graduates compete on potential: degree, projects, internships and initiative. Read the guide on this page, then open the builder and pick the Fresh Graduate template — it moves education above experience — and follow the fresh-graduate guide for what to include.",
    tips: ["One page. Always.", "Final-year projects count as experience — describe them properly.", "Certifications and online courses signal initiative; list the real ones."],
  },
  {
    slug: "career-change-resume-builder", image: "/images/batch-d/career-change-resume-builder.jpg", imageAlt: "A plastic compass", imageCredit: "Photo: Evan-Amos (Public domain)", name: "Career Change Resume Builder", tagline: "Reframe real experience for a new field without inventing a past.",
    kind: "builder", audience: "career-change",
    intro: "Career changers win by translation: the skills are real, the labels change. A strong summary explains the move, transferable skills move up, and recent training or projects prove current ability. Read the guide on this page, then open the builder and start with your summary — it must answer 'why the change?' before the reader asks — and move your transferable skills to the top.",
    tips: ["Your summary must answer 'why the change?' before the reader asks.", "Move transferable skills (data, people, systems, deadlines) to the top.", "Add recent projects or certifications in the new field — proof beats intention."],
  },
];

export const RUNNER_SLUGS = TOOLS.filter((t) => t.kind === "runner").map((t) => t.slug);
