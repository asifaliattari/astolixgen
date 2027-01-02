/**
 * Career platform data + local analysis engine.
 *
 * Everything in this file runs in the visitor's browser. There is no server,
 * no database and no external AI API in the free version: the "smart" help is
 * transparent, rule-based assistance built from the user's own inputs. It
 * never invents experience, qualifications or achievements.
 */

export interface CountryProfile {
  slug: string;
  name: string;
  region: string;
  docName: string;
  length: string;
  photo: string;
  spelling: string;
  include: string[];
  omit: string[];
  documents: string[];
  notes: string[];
  sources?: { label: string; url: string; supports: string }[];
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
}

export const COUNTRIES: CountryProfile[] = [
  {
    slug: "pakistan", image: "/images/batch-e/pakistan.jpg", imageAlt: "Faisal Mosque in Islamabad, Pakistan", imageCredit: "Photo: Ali Mujtaba (CC BY-SA 4.0)",
    name: "Pakistan",
    region: "South Asia",
    docName: "CV / Resume",
    length: "1–2 pages (2 is normal for experienced professionals)",
    photo: "Common on local CVs and often expected by traditional employers; optional for multinational companies. Never include your CNIC number unless an employer explicitly asks for it during hiring.",
    spelling: "British English spelling is standard (organise, behaviour).",
    include: ["Full name, city, mobile number and professional email", "Education in local format (Matric, FSc/FA, Bachelor, Master) with board/university and year", "Work experience with employer names and clear dates", "Technical skills and computer skills — employers screen for these"],
    sources: [
      { label: "Wego — MOFA attestation for Gulf jobs (HEC, MOFA, embassy chain)", url: "https://blog.wego.com/mofa-attestation-pakistan/", supports: "HEC attestation as the first step before MOFA and embassy attestation for Gulf work permits" },
    ],
    omit: ["CNIC number on the public CV (share it only at the hiring stage)", "Father's name and full home address — city is enough", "Religion, sect and marital status"],
    documents: ["CNIC copy (hiring stage only)", "Educational documents; HEC attestation is often required for Gulf work-permit processing", "Experience letters from previous employers"],
    notes: ["For jobs abroad, state your passport readiness and notice period.", "A clean, typed CV beats a decorated one — most Pakistani employers forward CVs through email and WhatsApp, so keep the file small and readable on a phone."],
  },
  {
    slug: "india", image: "/images/batch-e/india.jpg", imageAlt: "The Taj Mahal in Agra, India", imageCredit: "Photo: Antrix3 (CC BY-SA 4.0)",
    name: "India",
    region: "South Asia",
    docName: "Resume / CV",
    length: "1–2 pages",
    photo: "Not expected for corporate and IT roles; sometimes used for sales, hospitality and front-desk roles.",
    spelling: "British English spelling is standard.",
    include: ["Name, city, phone and email", "Education with university, year and percentage/CGPA where strong", "Skills matched to the job description", "Notice period and current location for experienced hires"],
    sources: [
      { label: "Naukri — Relieving letter format and guide", url: "https://www.naukri.com/blog/relieving-letter-format-samples/", supports: "Relieving letters required at joining a new company and used in background verification; not explicitly mandated by labour law in every case" },
    ],
    omit: ["Full postal address", "Passport number, Aadhaar or PAN details", "Declaration paragraphs and 'objectives' copied from templates"],
    documents: ["Educational certificates", "Relieving and experience letters", "ID proof at offer stage"],
    notes: ["Large employers and startups screen with ATS software — mirror the job description's real keywords honestly."],
  },
  {
    slug: "bangladesh", image: "/images/batch-e/bangladesh.jpg", imageAlt: "National Parliament House in Dhaka, Bangladesh", imageCredit: "Photo: রিজওয়ান আহমেদ (CC0)",
    name: "Bangladesh",
    region: "South Asia",
    docName: "CV / Resume",
    length: "2 pages is common locally",
    photo: "Commonly included on local CVs; optional for multinational employers.",
    spelling: "British English spelling is standard.",
    include: ["Name, contact number, email and current address (district/city)", "Education in local format (SSC, HSC, Honours, Masters) with institution and result", "Computer and language skills", "Career objective is still common locally — keep it specific, not copied"],
    omit: ["NID number on the circulated CV", "Religion and personal details not relevant to the job"],
    documents: ["National ID and academic transcripts at hiring stage", "Experience certificates"],
    notes: ["For overseas applications, follow the destination country's format instead of the local one."],
  },
  {
    slug: "saudi-arabia", image: "/images/batch-e/saudi-arabia.jpg", imageAlt: "Kingdom Centre Tower in Riyadh, Saudi Arabia", imageCredit: "Photo: Wajahat Mahmood from Perth, Australia (CC BY-SA 2.0)",
    name: "Saudi Arabia (KSA)",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages is standard (longer only if the role genuinely needs it)",
    photo: "Often included and widely accepted in the Kingdom, but optional — many employers do not require one; follow the job ad.",
    spelling: "British or American English are both accepted; be consistent.",
    include: ["Nationality — employers ask because of Saudization (Nitaqat) quotas", "Current location and Iqama status (transferable / not transferable) if you are already in KSA", "Notice period and availability", "Arabic language level — even basic Arabic is a plus for many roles"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["Religion (employers do not need it on the CV)", "Full passport and Iqama numbers — share at hiring stage only"],
    documents: ["Passport and Iqama (residents)", "Attested educational certificates (Saudi Cultural Attaché / embassy attestation for many roles)", "Experience letters"],
    notes: ["Recruiters in KSA often filter on nationality, current location and transferable Iqama — put all three near the top.", "Never pay an agent a fee charged to the worker for a job offer; legitimate recruitment costs are paid by the employer."],
  },
  {
    slug: "uae", image: "/images/batch-e/uae.jpg", imageAlt: "Burj Khalifa in Dubai, UAE", imageCredit: "Photo: Laika ac (CC BY-SA 2.0)",
    name: "United Arab Emirates (UAE)",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages is standard; 1 page is enough for entry-level roles",
    photo: "Common in hospitality, sales, real estate and customer-facing roles; optional for corporate/IT, and not required by many employers. If you include one, use a professional headshot only.",
    spelling: "British English is most common; consistency matters more than the variant.",
    include: ["Nationality and current location (e.g. Dubai, UAE)", "Visa status (visit visa with expiry, employment visa, dependent visa) and notice period", "UAE driving licence if you have one — a real advantage for sales/operations roles", "Languages: English, Arabic, Hindi/Urdu are valued"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["Emirates ID and passport numbers on the circulated CV", "Full home-country address"],
    documents: ["Passport and visa copies at offer stage", "Attested degree (UAE embassy + home foreign ministry) for professional roles", "Experience letters"],
    notes: ["If you are on a visit/tourist visa, say so honestly with the expiry date — recruiters plan around it.", "Beware fake recruiters asking for 'visa processing fees' — real employers do not charge candidates."],
  },
  {
    slug: "qatar", image: "/images/batch-e/qatar.jpg", imageAlt: "Doha skyline, Qatar", imageCredit: "Photo: Alex Sergeev (www.asergeev.com) (CC BY-SA 3.0)",
    name: "Qatar",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages",
    photo: "Often included and accepted, but optional — many employers do not require one; follow the job ad.",
    spelling: "British English is standard.",
    include: ["Nationality and current location", "QID status if resident, and NOC/transfer status where relevant", "Notice period", "Arabic/English language skills"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["QID and passport numbers on the circulated CV", "Religion"],
    documents: ["Passport and QID (residents)", "Attested education certificates for professional roles", "Experience letters"],
    notes: ["Energy, construction, aviation and hospitality dominate hiring — tailor your skills section to the sector's vocabulary."],
  },
  {
    slug: "kuwait", image: "/images/batch-e/kuwait.jpg", imageAlt: "Kuwait City skyline, Kuwait", imageCredit: "Photo: Zairon (CC BY 4.0)",
    name: "Kuwait",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages",
    photo: "Often included and accepted, but optional — many employers do not require one; follow the job ad.",
    spelling: "British English is standard.",
    include: ["Nationality and current location", "Residency/visa transfer status (Article 18 transferable is often requested)", "Notice period", "Language skills (English essential, Arabic valued)"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["Civil ID and passport numbers on the circulated CV"],
    documents: ["Passport and Civil ID (residents)", "Attested certificates for regulated roles", "Experience letters"],
    notes: ["State your transfer status clearly — many Kuwait vacancies are open only to candidates already resident with transferable residency."],
  },
  {
    slug: "bahrain", image: "/images/batch-e/bahrain.jpg", imageAlt: "Manama skyline, Bahrain", imageCredit: "Photo: Zairon (CC BY-SA 4.0)",
    name: "Bahrain",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages",
    photo: "Often included and accepted, but optional — many employers do not require one; follow the job ad.",
    spelling: "British English is standard.",
    include: ["Nationality and current location", "Work permit/visa status and notice period", "Language skills", "Driving licence if applicable"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["CPR and passport numbers on the circulated CV"],
    documents: ["Passport and CPR (residents)", "Attested education for professional roles", "Experience letters"],
    notes: ["Finance, telecom and aluminium/industrial sectors are major employers — sector keywords matter."],
  },
  {
    slug: "oman", image: "/images/batch-e/oman.jpg", imageAlt: "Muttrah Corniche in Muscat, Oman", imageCredit: "Photo: Mostafameraji (CC BY-SA 4.0)",
    name: "Oman",
    region: "Gulf & Middle East",
    docName: "CV",
    length: "2 pages",
    photo: "Often included and accepted, but optional — many employers do not require one; follow the job ad.",
    spelling: "British English is standard.",
    include: ["Nationality and current location", "Visa/NOC status — Omanisation means many roles are reserved for nationals; expat roles usually state this", "Notice period", "Language skills"],
    sources: [
      { label: "Madar Jobs — Gulf CV format (UAE, Saudi Arabia, Qatar)", url: "https://madarjobs.com/job/career-guide/39035-gulf-cv-format-uae-saudi-qatar/", supports: "Nationality, location, visa/residency status and notice period up front; photo common but optional; ID numbers kept off the circulated CV; 2 pages standard" },
    ],
    omit: ["Resident card and passport numbers on the circulated CV"],
    documents: ["Passport and resident card (residents)", "Attested certificates for professional roles", "Experience letters and NOC where applicable"],
    notes: ["Check whether a vacancy is open to expatriates before applying — Omanisation quotas apply in some sectors."],
  },
  {
    slug: "germany", image: "/images/batch-e/germany.jpg", imageAlt: "Brandenburg Gate in Berlin, Germany", imageCredit: "Photo: Norbert Nagel (CC BY-SA 3.0)",
    name: "Germany",
    region: "Europe",
    docName: "Lebenslauf (CV)",
    length: "1–2 pages, strictly structured and tabular (up to 3 for very senior profiles)",
    photo: "Historically standard, but since the General Equal Treatment Act (AGG) a photo is legally optional and many modern employers no longer expect one. Include a professional photo for traditional sectors; skip it for international tech companies.",
    spelling: "Apply in German where the posting is German; English CVs are accepted by international firms. Use CEFR levels (A1–C2) for language skills.",
    include: ["Structured, tabular layout with clear dates (month/year)", "Work experience, education, skills, languages with CEFR levels", "Certificates matter: Germans value documented proof (Arbeitszeugnisse — work references)", "Date and signature are traditional on a German Lebenslauf, though increasingly optional online"],
    sources: [
      { label: "Make it in Germany — Applying for a Job (official portal)", url: "https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/application", supports: "Tabular CV, photo often expected but varying by industry, CEFR language levels, cover letter + CV + certificates" },
      { label: "Europass — How to self-assess your language skills", url: "https://europass.europa.eu/en/how-self-assess-your-language-skills", supports: "CEFR self-assessment for language skills" },
    ],
    omit: ["Religion, marital status and parents' professions (older formats included these — no longer appropriate)", "Salary expectations in the CV itself (they belong in the cover letter when asked)"],
    documents: ["Cover letter (Anschreiben) — still expected for most German applications", "Degree certificates and work references (Zeugnisse) attached as one PDF", "Europass CV is accepted for EU institutions and some public bodies, but a clean custom Lebenslauf is preferred by most private employers"],
    notes: ["Order matters: one combined PDF (cover letter, CV, certificates) is the German standard.", "The Europass format is useful when applying to EU institutions or cross-border EU programmes; for German private employers, a crisp tabular Lebenslauf performs better."],
  },
  {
    slug: "italy", image: "/images/batch-e/italy.jpg", imageAlt: "The Colosseum in Rome, Italy", imageCredit: "Photo: Livioandronico2013 (CC BY-SA 4.0)",
    name: "Italy",
    region: "Europe",
    docName: "Curriculum Vitae (CV)",
    length: "1–2 pages",
    photo: "Commonly included in Italy — a professional headshot is normal on Italian CVs, unlike the US/UK.",
    spelling: "Italian for domestic employers; English CVs for multinationals and tourism. Use CEFR levels for languages.",
    include: ["Personal details including date of birth are commonly included in Italy", "Education (laurea) with institution and grade", "Language skills with CEFR levels", "The GDPR authorisation line at the end (see notes) — still widely used on Italian CVs"],
    sources: [
      { label: "CVwizard — Should I include a GDPR clause in my CV?", url: "https://www.cvwizard.com/uk/articles/cv-gdpr", supports: "A GDPR clause is optional reassurance; sending a CV as part of an application is generally accepted as consent, and employers must still give a privacy notice" },
      { label: "Europass — How to self-assess your language skills", url: "https://europass.europa.eu/en/how-self-assess-your-language-skills", supports: "CEFR self-assessment for language skills" },
    ],
    omit: ["Tax code (codice fiscale) unless requested during hiring", "Irrelevant personal details beyond Italian convention"],
    documents: ["Cover letter (lettera di presentazione)", "Degree certificates", "Europass CV is widely recognised in Italy, especially for public sector and EU-funded roles"],
    notes: ["End your CV with: “Autorizzo il trattamento dei miei dati personali ai sensi del D.lgs 196/2003 e del GDPR (Regolamento UE 2016/679).” This line is still widely used, but it is a convention rather than a universal requirement — follow the employer's own privacy notice or instructions where given.", "Europass is a safe choice for Italian public-sector applications; private companies accept a clean modern CV with the GDPR line."],
  },
  {
    slug: "united-kingdom", image: "/images/batch-e/united-kingdom.jpg", imageAlt: "Big Ben and Westminster in London, United Kingdom", imageCredit: "Photo: Julian Herzog (Website) (CC BY 4.0)",
    name: "United Kingdom",
    region: "Europe",
    docName: "CV",
    length: "2 pages maximum is the usual convention",
    photo: "Do not include a photo on a UK CV.",
    spelling: "British English spelling is expected (organised, specialise).",
    include: ["Name, location (city), phone, email and LinkedIn", "Personal profile of 3–4 lines tailored to the role", "Achievements with numbers, most recent first", "Right-to-work status if you hold it and the posting asks — employers must check eligibility before you start work"],
    sources: [
      { label: "National Careers Service — How to write a CV", url: "https://nationalcareers.service.gov.uk/careers-advice/cv-sections", supports: "Do not include age, date of birth, marital status or nationality; references can be given as 'available on request' instead of other people's contact details" },
      { label: "Prospects Luminate — What employers want in a CV", url: "https://luminate.prospects.ac.uk/what-employers-want-in-a-cv", supports: "UK CVs no longer than two sides of A4; photos should not be included" },
      { label: "GOV.UK — Prove your right to work to an employer", url: "https://www.gov.uk/prove-right-to-work", supports: "Right to work must be proved to the employer before starting work" },
    ],
    omit: ["Date of birth, nationality, marital status and full address (discrimination law makes these unwelcome)", "A photo", "Other people's contact details as references — say 'references available on request' instead"],
    documents: ["Cover letter (expected for most professional roles)", "Right-to-work documents at offer stage"],
    notes: ["UK employers and ATS systems reward quantified achievements and exact job-title keywords."],
  },
  {
    slug: "europe", image: "/images/batch-e/europe.jpg", imageAlt: "European Parliament building in Strasbourg", imageCredit: "Photo: Diliff (CC BY-SA 3.0)",
    name: "Other European Countries",
    region: "Europe",
    docName: "CV (Europass or national format)",
    length: "1–2 pages (Europass can run longer)",
    photo: "Varies by country: common in Germany, Italy, Spain and France; unusual in the UK, Ireland and Scandinavia. Research the specific country before deciding.",
    spelling: "Use the posting's language. State language skills with CEFR levels (A1 beginner – C2 mastery) — this is the European standard.",
    include: ["Clear structure: profile, experience, education, skills, languages (CEFR)", "GDPR consent line where the country expects it (e.g. Italy, Poland)", "Work eligibility for the EU if you hold it"],
    sources: [
      { label: "Make it in Germany — Applying for a Job (official portal)", url: "https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/application", supports: "Photo expectations vary by industry within Europe; tabular CV and CEFR levels" },
      { label: "Europass — How to self-assess your language skills", url: "https://europass.europa.eu/en/how-self-assess-your-language-skills", supports: "CEFR self-assessment for language skills" },
    ],
    omit: ["Sensitive personal data not requested (religion, political views)", "Passport/ID numbers on the circulated CV"],
    documents: ["Cover letter adapted to the country", "Certificates and translated qualifications where required"],
    notes: ["Europass (europass.europa.eu) is the EU's standard CV builder — useful for EU institutions, Erasmus-linked roles and cross-border applications. Private employers in most countries prefer a clean custom CV; use Europass when the vacancy mentions it or for public-sector applications."],
  },
  {
    slug: "usa", image: "/images/batch-e/usa.jpg", imageAlt: "Statue of Liberty in New York, USA", imageCredit: "Photo: Jakub Hałun (CC BY 4.0)",
    name: "United States (USA)",
    region: "North America",
    docName: "Résumé (a CV is different — see notes)",
    length: "1 page for under 10 years of experience is the usual guide; 2 pages for senior professionals — follow the posting if it specifies a length",
    photo: "Do not include a photo on a US résumé — most employers prefer not to receive one.",
    spelling: "American English spelling (organized, specialized).",
    include: ["Name, city/state, phone, email, LinkedIn/portfolio", "Professional summary of 2–3 lines", "Bullet points starting with strong action verbs, heavy on numbers and results", "Skills section mirroring the job posting's real requirements"],
    sources: [
      { label: "CareerOneStop (US Dept. of Labor partner) — Resumes", url: "https://reentry.careeronestop.org/JobSearch/Resumes/resumes.aspx", supports: "Standard format of 1–2 pages, most recent first, ATS use in US hiring" },
      { label: "University of Wisconsin-Whitewater — What not to put on your resume", url: "https://blogs.uww.edu/ucinfo/2015/03/31/what-not-to-put-on-your-resume/", supports: "No personal data beyond contact details (age, birthday, marital status, SSN) and no headshot for most roles" },
    ],
    omit: ["Photo, date of birth, marital status, nationality, full street address", "Social Security Number — never on a résumé", "'Objective' statements — use a summary instead"],
    documents: ["Cover letter for most professional applications", "Portfolio/work samples for creative and technical roles"],
    notes: ["In the US, a résumé (1–2 pages, industry) is not a CV (long, academic/medical). Apply with a résumé unless the posting explicitly requests a CV.", "Most large US employers screen with ATS software first — plain formatting and honest keyword matching decide whether a human ever sees your résumé."],
  },
  {
    slug: "canada", image: "/images/batch-e/canada.jpg", imageAlt: "CN Tower in Toronto, Canada", imageCredit: "Photo: Scott Webb scottwebb (CC0)",
    name: "Canada",
    region: "North America",
    docName: "Résumé / CV",
    length: "1–2 pages",
    photo: "Do not include a photo.",
    spelling: "Canadian English (organized/organised both appear; be consistent). French is a major asset for federal and Quebec roles.",
    include: ["Name, city/province, phone, email, LinkedIn", "Summary and achievement-focused bullets with metrics", "Work authorisation status if you hold a work permit or PR", "Volunteer experience — genuinely valued by Canadian employers"],
    sources: [
      { label: "Government of Canada Job Bank — How to write a good resume", url: "http://www.jobbank.gc.ca/findajob/resources/write-good-resume", supports: "Limit to two pages; do not include a picture, unnecessary personal details, or your SIN; keep references on a separate sheet; include volunteer work" },
    ],
    omit: ["Photo, date of birth, SIN number, full address", "References on the résumé itself"],
    documents: ["Cover letter (expected)", "Credential assessment (ECA) for foreign degrees in immigration-linked hiring"],
    notes: ["Canadian employers value volunteer work and community involvement more than most markets — include it."],
  },
  {
    slug: "australia", image: "/images/batch-e/australia.jpg", imageAlt: "Sydney Opera House, Australia", imageCredit: "Photo: Dietmar Rabich (CC BY-SA 4.0)",
    name: "Australia",
    region: "Oceania",
    docName: "Résumé / CV (the terms are used interchangeably)",
    length: "2–4 pages is common for experienced professionals — many employers recommend no more than 3, so check the ad",
    photo: "Do not include a photo.",
    spelling: "Australian English (organised, specialise).",
    include: ["Name, suburb/city, phone, email", "Career profile, skills, and detailed achievements", "Work rights/visa status — employers ask early", "Referees are commonly listed (2) or provided on request — but some employers, including government agencies, capture referees in the application form instead, so follow the ad"],
    sources: [
      { label: "Australian Government (PM&C) — Your application", url: "https://www.pmc.gov.au/join-us/recruitment-and-selection-process/application-and-selection", supports: "Resume of no more than 3 pages; do not include age, gender, marital status or other personal information; referees are often captured in the application form; a separate written application is often requested" },
      { label: "UC Berkeley Global Internships — Sydney resume guidelines", url: "https://myapp.berkeley.edu/globalinternships/resume/sydney.pdf", supports: "Do not include a photo, age/date of birth or relationship status; references available on request" },
    ],
    omit: ["Date of birth, marital status, tax file number", "Photo and full street address"],
    documents: ["Cover letter (expected with most applications)", "For government roles: a separate written response to the selection criteria or a pitch is often requested — check the ad"],
    notes: ["Government and public-sector roles require addressing 'key selection criteria' point by point — a strong cover letter alone is not enough."],
  },
  {
    slug: "new-zealand", image: "/images/batch-e/new-zealand.jpg", imageAlt: "Auckland skyline, New Zealand", imageCredit: "Photo: Christian Mehlführer, User:Chmehl (CC BY 2.5)",
    name: "New Zealand",
    region: "Oceania",
    docName: "CV",
    length: "2–3 pages",
    photo: "Do not include a photo.",
    spelling: "New Zealand English (British-based spelling).",
    include: ["Name, location, phone, email", "Work eligibility — visa status matters and employers ask directly", "Skills and achievement-based experience", "Two referees are commonly named on NZ CVs (with permission) or supplied on request"],
    sources: [
      { label: "Unitec (NZ) — CV Guidelines", url: "https://www.unitec.ac.nz/wp-content/uploads/2026/10/CV-Guidelines.pdf", supports: "CVs no more than 2–3 pages; referees listed or 'available on request', with permission" },
      { label: "Careers New Zealand (Tahatū) — CV guides and templates", url: "https://www.careers.govt.nz/job-hunting/cvs-and-cover-letters/templates/", supports: "Official New Zealand CV guidance and templates hub" },
    ],
    omit: ["Date of birth, IRD number, full address, photo"],
    documents: ["Cover letter (expected — NZ employers read them)", "Visa/work-right evidence at offer stage"],
    notes: ["NZ employers are informal but thorough: a genuine, specific cover letter carries real weight."],
  },
];

export interface RolePage {
  slug: string;
  name: string;
  intro: string;
  skills: string[];
  keywords: string[];
  summaryStarter: string;
  tips: string[];
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
}

export const ROLE_PAGES: RolePage[] = [
  {
    slug: "fresh-graduate", image: "/images/batch-e/fresh-graduate.jpg", imageAlt: "Graduates throwing their caps in the air at a graduation ceremony", imageCredit: "Photo: Thepresido (CC BY-SA 4.0)",
    name: "Fresh Graduate",
    intro: "No job history yet? Employers hiring fresh graduates look for education, projects, internships, and proof you can learn fast. This page shows how to build a credible first resume from what you already have.",
    skills: ["Microsoft Office / Google Workspace", "Communication", "Teamwork", "Research", "Report writing", "Time management", "Data entry", "Social media basics", "Presentation skills", "Quick learning"],
    keywords: ["internship", "final year project", "thesis", "volunteer", "coursework", "academic project"],
    summaryStarter: "Recent [degree] graduate from [university] with hands-on project experience in [field]. Skilled in [skill 1], [skill 2] and [skill 3]. Completed [project/internship], which developed [result or learning]. Seeking an entry-level [role] role where I can contribute [strength] and grow with the team.",
    tips: ["Put education first — it is your strongest section right now.", "Treat final-year projects and internships as experience: describe what you built, your role, and the result.", "Add certifications (Google, Microsoft, Coursera) — they signal initiative.", "Keep it to one page and tailor it to every single application."],
  },
  {
    slug: "software-engineer", image: "/images/batch-e/software-engineer.jpg", imageAlt: "A software developer working on code at a computer", imageCredit: "Photo: Daniel Stenberg (CC BY-SA 4.0)",
    name: "Software Engineer",
    intro: "Software resumes are screened for exact technologies and real project outcomes. Show your stack, link your work, and quantify impact — scale, speed, users, uptime.",
    skills: ["JavaScript / TypeScript", "React", "Node.js", "Python", "REST APIs", "SQL / PostgreSQL", "Git & GitHub", "Docker", "CI/CD", "Testing (Jest / Pytest)", "Cloud (AWS / Azure)", "Agile / Scrum"],
    keywords: ["developed", "deployed", "optimised", "API", "latency", "test coverage", "code review"],
    summaryStarter: "Software engineer with [X] years building [type of systems] using [core stack]. Delivered [notable project/result with a number]. Comfortable across the full cycle — design, development, testing, deployment and support. Now targeting [role type] roles in [market].",
    tips: ["Match the skills section to the posting's exact stack — ATS filters are literal.", "Every project bullet needs a result: performance gained, users served, time saved.", "Link GitHub and live demos; working code beats adjectives.", "Cut technologies you cannot discuss in an interview."],
  },
  {
    slug: "data-analyst", image: "/images/batch-e/data-analyst.jpg", imageAlt: "A data analytics dashboard on a computer screen", imageCredit: "Photo: Krauss (CC BY-SA 4.0)",
    name: "Data Analyst",
    intro: "Data analyst resumes win on tools plus business outcomes: dashboards people used, decisions your analysis changed, hours your automation saved.",
    skills: ["SQL", "Excel / Google Sheets", "Power BI", "Tableau", "Python (pandas)", "Data cleaning", "Data visualisation", "Reporting & dashboards", "Statistics basics", "Business communication"],
    keywords: ["dashboard", "KPI", "insights", "reporting", "forecast", "data quality"],
    summaryStarter: "Data analyst with [X] years turning raw data into decisions using SQL, [BI tool] and Python. Built dashboards used by [audience] and automated reporting that saved [number] hours per week. Strong on data cleaning, KPI design and presenting findings to non-technical teams.",
    tips: ["Name your tools precisely — 'Power BI (DAX, Power Query)' beats 'BI tools'.", "Quantify: rows processed, report frequency, accuracy improved.", "Include one business outcome per role, not just tasks.", "A small portfolio dashboard (with sample data) is powerful proof."],
  },
  {
    slug: "office-assistant", image: "/images/batch-e/office-assistant.jpg", imageAlt: "An office reception desk at work", imageCredit: "Photo: Donald Trung Quoc Don (Chữ Hán: 徵國單) - Wikimedia Commons.(Want to use this image?) (CC BY-SA 4.0)",
    name: "Office Assistant / Administrator",
    intro: "Office and administration roles need reliability, organisation and software fluency. Show the volume you handled and the systems you know.",
    skills: ["Microsoft Word & Excel", "Email & calendar management", "Data entry (fast, accurate)", "Filing & records", "Customer dealing", "Office equipment", "Documentation", "Scheduling", "Petty cash / basic accounts support", "Urdu/English correspondence"],
    keywords: ["organised", "records", "scheduling", "correspondence", "front desk", "documentation"],
    summaryStarter: "Office assistant with [X] years supporting daily operations at [organisation type]. Skilled in documentation, scheduling, data entry and front-desk dealing, with strong command of MS Office. Known for accuracy, punctuality and keeping records audit-ready.",
    tips: ["State typing speed and software honestly — employers test both.", "Quantify volume: files per day, visitors handled, registers maintained.", "Mention languages — English plus regional languages is a real asset in Gulf and Pakistan offices."],
  },
];

export const SKILL_BANK: Record<string, string[]> = {
  software: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "REST APIs", "SQL", "Git", "Docker", "AWS", "Testing"],
  data: ["SQL", "Excel", "Power BI", "Tableau", "Python (pandas)", "Data cleaning", "Dashboards", "Reporting", "Statistics", "Google Sheets"],
  office: ["MS Word", "MS Excel", "Data entry", "Scheduling", "Documentation", "Email management", "Filing & records", "Front desk", "Customer dealing"],
  support: ["Customer communication", "Ticket handling", "CRM tools", "Problem solving", "Patience & empathy", "Live chat support", "Phone etiquette", "Complaint resolution"],
  sales: ["Lead generation", "Negotiation", "CRM (HubSpot/Salesforce)", "Cold calling", "Product demos", "Target achievement", "Client relationships", "Market research"],
  marketing: ["Social media management", "Content writing", "SEO basics", "Meta Ads", "Google Ads", "Email marketing", "Canva", "Analytics"],
  finance: ["Bookkeeping", "QuickBooks", "Tally / ERP", "Invoicing", "Payroll support", "Bank reconciliation", "VAT / tax basics", "MS Excel (advanced)"],
  teaching: ["Lesson planning", "Classroom management", "Student assessment", "Curriculum delivery", "Online teaching tools", "Parent communication", "Subject expertise"],
  general: ["Communication", "Teamwork", "Time management", "Problem solving", "Attention to detail", "Adaptability", "Leadership", "Microsoft Office"],
};

export const SKILL_LEXICON: string[] = Array.from(
  new Set([
    ...Object.values(SKILL_BANK).flat(),
    "Project management", "Agile", "Scrum", "Communication", "Leadership", "Budgeting",
    "Inventory", "Procurement", "Quality control", "Safety compliance", "Driving licence",
    "Arabic", "English", "Urdu", "Hindi", "German", "Italian", "French",
    "Accounting", "Auditing", "HR", "Recruitment", "Training", "Customer service",
    "Marketing", "SEO", "Content writing", "Graphic design", "Video editing",
    "Networking", "Cybersecurity", "Linux", "Windows Server", "Technical support",
    "Sales", "Negotiation", "Reporting", "Forecasting", "Risk management",
  ].map((s) => s.trim()))
);

export const ACTION_VERBS = [
  "achieved", "automated", "built", "coordinated", "created", "delivered", "designed",
  "developed", "improved", "increased", "launched", "led", "managed", "maintained",
  "organised", "organized", "reduced", "resolved", "streamlined", "supervised",
  "trained", "implemented", "analysed", "analyzed", "prepared", "processed",
  "supported", "handled", "negotiated", "planned", "monitored", "documented",
];

const STOPWORDS = new Set(
  "the a an and or of to in for with on at by from as is are was were be been being will would can could should may might must have has had do does did this that these those we you they he she it our your their his her its who whom which what when where why how all any both each few more most other some such no nor not only own same so than too very s t just about into over under again further then once here there out up down off above below between through during before after while per etc including include includes required requirements experience years year work working team ability strong excellent good knowledge skills skill job role responsibilities candidate ideal plus preferred".split(" ")
);

export function topKeywords(text: string, limit = 40): string[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().replace(/[^a-z0-9+#./ ]/g, " ").split(/\s+/)) {
    const w = raw.trim();
    if (w.length < 3 || STOPWORDS.has(w) || /^\d+$/.test(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([w]) => w);
}

/**
 * TOKEN / PHRASE MATCHING RULE (shared by skill extraction, resume-side
 * skill matching AND keyword matching — one helper, no per-case blocklist).
 *
 * Old behaviour was raw substring matching (`text.includes(skill)`), which
 * credited skills hidden inside unrelated words: "through" contains "hr",
 * "digital" contains "git", "excellent" contains "excel" and "lawsuit"
 * contains "aws". The rule below is principled, not a list of those words:
 *
 *  1. Tokenise both the text and the skill phrase into lowercase
 *     alphanumeric tokens, splitting on anything else (spaces, punctuation,
 *     "&", "/", parentheses). So "MS Excel" -> ["ms", "excel"] and
 *     "Git & GitHub" -> ["git", "github"].
 *  2. A single-token skill matches only as a WHOLE token (token equality),
 *     never as a substring of a longer word. That alone kills all four
 *     false credits above, for any word, present or future.
 *  3. A multi-token skill matches only as a CONTIGUOUS token sequence in
 *     the text ("MS Excel" matches "MS Excel" and "MS, Excel" but not
 *     "Excel" alone, and not "Excel ... MS" scattered across a sentence).
 *  4. LONGEST-PHRASE-WINS SPAN CLAIMING (duplicate credit): all candidate
 *     occurrences are collected, sorted longest-phrase-first (then earliest
 *     position, then lexicon order for determinism), and token spans are
 *     claimed greedily — one token span credits at most one skill. So one
 *     occurrence of "MS Excel" credits exactly "MS Excel", not both
 *     "Excel" and "MS Excel". A genuinely separate later "Excel" still
 *     credits "Excel" (its own span). A JD requirement is counted once in
 *     the denominator even if it appears several times in the JD.
 */
export function tokenizeText(text: string): string[] {
  return (text || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function phraseTokenSequence(phrase: string): string[] {
  return tokenizeText(phrase);
}

/** True when the token sequence of `phrase` occurs contiguously in `text`. */
export function containsPhrase(text: string, phrase: string): boolean {
  const tokens = tokenizeText(text);
  const wanted = phraseTokenSequence(phrase);
  if (!wanted.length) return false;
  for (let i = 0; i + wanted.length <= tokens.length; i++) {
    if (wanted.every((w, j) => tokens[i + j] === w)) return true;
  }
  return false;
}

interface PhraseOccurrence {
  skill: string;
  start: number;
  end: number; // exclusive token index
  tokenCount: number;
  lexiconIndex: number;
}

/**
 * All lexicon skills present in `text`, with longest-phrase-wins span
 * claiming applied (see the matching rule above). Returned in lexicon
 * order, each skill at most once.
 */
export function lexiconSkills(text: string): string[] {
  return claimedSkills(tokenizeText(text), SKILL_LEXICON);
}

/** Same span-claiming matcher, restricted to a candidate skill list. */
export function claimedSkills(textTokens: string[], candidates: string[]): string[] {
  const occurrences: PhraseOccurrence[] = [];
  candidates.forEach((skill, lexiconIndex) => {
    const wanted = phraseTokenSequence(skill);
    if (!wanted.length) return;
    for (let i = 0; i + wanted.length <= textTokens.length; i++) {
      if (wanted.every((w, j) => textTokens[i + j] === w)) {
        occurrences.push({ skill, start: i, end: i + wanted.length, tokenCount: wanted.length, lexiconIndex });
      }
    }
  });
  occurrences.sort((a, b) => b.tokenCount - a.tokenCount || a.start - b.start || a.lexiconIndex - b.lexiconIndex);
  const claimedSpans: [number, number][] = [];
  const claimed = new Set<string>();
  for (const occ of occurrences) {
    const overlaps = claimedSpans.some(([s, e]) => occ.start < e && s < occ.end);
    if (overlaps) continue;
    claimedSpans.push([occ.start, occ.end]);
    claimed.add(occ.skill);
  }
  return candidates.filter((s) => claimed.has(s));
}

/**
 * SECTION-HEADING RULE (replaces whole-text regexes, which counted any
 * occurrence anywhere — e.g. the sentence "my skills include teamwork"
 * counted as a Skills section, and body text could mask a garbled heading).
 *
 * A heading is a LINE that IS the section, nothing else:
 *  - the line, trimmed, with an optional trailing colon (and optional
 *    leading bullet/number marker such as "- ", "• " or "1. "), equals —
 *    case-insensitively, with collapsed whitespace — one of the recognised
 *    variants for that section (see SECTION_VARIANTS);
 *  - a line containing the replacement character � is never a heading, so
 *    a garbled heading ("Sk�lls", "Educat�on") cannot count;
 *  - words inside a longer line (a sentence, a bullet, a "Skills: Python"
 *    list line) do NOT count — that line is content, not a heading.
 * Tolerated variants are ordinary resume conventions only (e.g. "SKILLS:",
 * "Work Experience", "Employment History"); invented or misspelled
 * headings are not guessed.
 */
export const SECTION_VARIANTS: Record<string, string[]> = {
  "Professional summary": ["professional summary", "summary", "profile", "objective", "about me", "career summary", "personal profile", "career objective"],
  "Work experience": ["work experience", "experience", "employment", "employment history", "work history", "professional experience", "career history"],
  Education: ["education", "academic background", "academic qualifications", "qualifications", "educational background", "academic history"],
  Skills: ["skills", "technical skills", "core skills", "key skills", "competencies", "technical competencies", "skills and competencies", "key competencies"],
  Certifications: ["certifications", "certification", "certificates", "certificate", "training", "licences", "licenses", "licence", "license"],
  Languages: ["languages", "language skills", "language"],
};

export interface DetectedHeading {
  label: string;
  /** Index into the trimmed, non-empty line list of the text. */
  lineIndex: number;
}

function normaliseHeadingLine(line: string): string {
  if (line.includes("�")) return "";
  let t = line.trim();
  t = t.replace(/^[#•*\-\u2013\u2014\s]+/, "");
  t = t.replace(/^\d+[.)]\s+/, "");
  t = t.replace(/[:.\s]+$/, "");
  return t.toLowerCase().replace(/\s+/g, " ").trim();
}

/** First heading line per section label, in document order. */
export function detectSectionHeadings(text: string): DetectedHeading[] {
  const lines = (text || "").split(/\n/).map((l) => l.trim()).filter(Boolean);
  return detectSectionHeadingsInLines(lines);
}

export function detectSectionHeadingsInLines(lines: string[]): DetectedHeading[] {
  const found = new Map<string, number>();
  lines.forEach((line, i) => {
    const norm = normaliseHeadingLine(line);
    if (!norm) return;
    for (const [label, variants] of Object.entries(SECTION_VARIANTS)) {
      if (!found.has(label) && variants.includes(norm)) found.set(label, i);
    }
  });
  return [...found.entries()]
    .map(([label, lineIndex]) => ({ label, lineIndex }))
    .sort((a, b) => a.lineIndex - b.lineIndex);
}

/** Lines belonging to a section: from its heading to the next heading. */
export function sectionLines(lines: string[], headings: DetectedHeading[], label: string): string[] {
  const head = headings.find((h) => h.label === label);
  if (!head) return [];
  const next = headings.filter((h) => h.lineIndex > head.lineIndex).sort((a, b) => a.lineIndex - b.lineIndex)[0];
  return lines.slice(head.lineIndex + 1, next ? next.lineIndex : lines.length);
}

const DATE_LIKE_RE = /\b(19|20)\d{2}\b|\bpresent\b|\bcurrent\b|\btill date\b|\bto date\b|\bongoing\b/i;

/**
 * JD requirements that are NEITHER matched NOR missing, because they sit
 * outside the recognised lexicon (e.g. "patient care", "stakeholder
 * management"). Extraction is deliberately list-shaped, and its limits are
 * stated, not hidden: only (a) comma/semicolon-separated list items and
 * bullet lines in the JD, and (b) phrases after "experience in/with",
 * "knowledge of", "proficiency in", "skilled in", "familiar with",
 * "expertise in" or "background in" are considered. Free-prose JD
 * requirements written any other way are NOT listed here — they are
 * simply not classified, and the Skills score below measures
 * recognised-lexicon coverage only. Candidates are capped at 20, in
 * first-appearance order. This field never affects the score.
 */
const GENERIC_SINGLE_WORDS = new Set([
  "team", "work", "job", "role", "candidate", "company", "years", "year",
  "experience", "duties", "responsibilities", "environment", "skills", "skill",
]);

function cleanRequirementCandidate(raw: string): string | null {
  let tokens = tokenizeText(raw);
  // Strip leading/trailing stopwords and generic trailing words.
  while (tokens.length && (STOPWORDS.has(tokens[0]) || tokens[0] === "and")) tokens = tokens.slice(1);
  while (tokens.length && (STOPWORDS.has(tokens[tokens.length - 1]) || tokens[tokens.length - 1] === "and")) tokens = tokens.slice(0, -1);
  while (tokens.length && ["experience", "required", "preferred", "desired"].includes(tokens[tokens.length - 1])) tokens = tokens.slice(0, -1);
  while (tokens.length && STOPWORDS.has(tokens[tokens.length - 1])) tokens = tokens.slice(0, -1);
  if (!tokens.length || tokens.length > 4) return null;
  if (tokens.some((t) => /^\d+$/.test(t))) return null;
  if (tokens.length === 1 && GENERIC_SINGLE_WORDS.has(tokens[0])) return null;
  if (tokens.every((t) => STOPWORDS.has(t))) return null;
  return tokens.join(" ");
}

export function extractUnclassifiedJdRequirements(jdText: string, classifiedSkills: string[]): string[] {
  const jd = jdText || "";
  const classifiedTokenSets = classifiedSkills.map((s) => phraseTokenSequence(s));
  const isClassified = (candidateTokens: string[]): boolean => {
    // Exact match with a classified skill, or containing one as a contiguous span.
    for (const wanted of classifiedTokenSets) {
      if (!wanted.length) continue;
      for (let i = 0; i + wanted.length <= candidateTokens.length; i++) {
        if (wanted.every((w, j) => candidateTokens[i + j] === w)) return true;
      }
    }
    return false;
  };
  const out: string[] = [];
  const push = (raw: string) => {
    const cleaned = cleanRequirementCandidate(raw);
    if (!cleaned) return;
    const tokens = tokenizeText(cleaned);
    if (isClassified(tokens)) return;
    if (!out.includes(cleaned)) out.push(cleaned);
  };
  for (const rawLine of jd.split(/\n/)) {
    const line = rawLine.trim().replace(/^[•*\-\u2013\u2014]\s+/, "");
    if (!line) continue;
    if (line.includes(",") || line.includes(";")) {
      for (const segment of line.split(/[,;]/)) push(segment);
    } else if (/^[•*\-]/.test(rawLine.trim())) {
      push(line);
    }
  }
  const triggerRe = /(?:experience\s+(?:in|with)|knowledge\s+of|proficiency\s+in|skilled\s+in|familiar\s+with|expertise\s+in|background\s+in)\s+([a-z][a-z\s\-]{1,60}?)(?=[,.;:\n]| and | or |$)/gi;
  for (const m of jd.matchAll(triggerRe)) push(m[1]);
  return out.slice(0, 20);
}

export interface AtsResult {
  score: number;
  /**
   * "job-match" when a job description was supplied (full 100-point
   * formula). "resume-only" when no job description was supplied: the
   * score is the JD-independent points only (structure 20 + contact 10 +
   * action verbs 8 + numbers 7 = 45 max, or the flat +5 no-bullets
   * allowance in place of the verb/number rows), scaled to 100.
   */
  mode: "resume-only" | "job-match";
  matchedSkills: string[];
  missingSkills: string[];
  keywordRate: number;
  checks: { label: string; ok: boolean; detail: string }[];
  recommendations: string[];
  improvedBullets: { original: string; improved: string }[];
  /** JD requirements outside the recognised lexicon: neither matched nor missing. Never affects the score. */
  unclassifiedJdRequirements: string[];
  /** Warning only (0 points): null unless a Work Experience section exists with no date-like token in it. */
  missingDatesWarning: string | null;
}

export function improveBullet(line: string): string {
  let t = line.replace(/^[-•*\s]+/, "").trim();
  if (!t) return t;
  const weak: [RegExp, string][] = [
    [/^responsible for\s+/i, "Managed "],
    [/^in charge of\s+/i, "Led "],
    [/^worked on\s+/i, "Developed "],
    [/^helped (with|in)\s+/i, "Supported "],
    [/^helped\s+/i, "Supported "],
    [/^did\s+/i, "Completed "],
    [/^made\s+/i, "Created "],
    [/^used to\s+/i, ""],
    [/^tasked with\s+/i, "Delivered "],
    [/^duties included\s+/i, "Handled "],
  ];
  let replaced = false;
  for (const [re, rep] of weak) {
    if (re.test(t)) { t = t.replace(re, rep); replaced = true; break; }
  }
  t = t.charAt(0).toUpperCase() + t.slice(1);
  t = t.replace(/\s+/g, " ").replace(/[.\s]+$/, "");
  if (!replaced) {
    const first = t.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");
    if (!ACTION_VERBS.includes(first)) t = t; // keep user's verb; flagged in tips instead
  }
  return t;
}

export function analyzeResume(resumeText: string, jdText: string): AtsResult {
  const resume = resumeText || "";
  const jd = jdText || "";
  const resumeOnly = !jd.trim();
  const jdSkills = lexiconSkills(jd);
  // Resume-side matching uses the SAME token/phrase matcher with span
  // claiming (longest phrase wins), so "MS Excel" in the resume cannot
  // credit both "Excel" and "MS Excel" when both are JD requirements.
  const resumeTokens = tokenizeText(resume);
  const matchedSkills = claimedSkills(resumeTokens, jdSkills);
  const missingSkills = jdSkills.filter((s) => !matchedSkills.includes(s));
  const unclassifiedJdRequirements = extractUnclassifiedJdRequirements(jd, jdSkills);

  // Keyword matching uses the same whole-token rule: a JD word counts only
  // as a whole token in the resume ("git" must not match "digital").
  const jdWords = topKeywords(jd, 30);
  const resumeTokenSet = new Set(resumeTokens);
  const matchedWords = jdWords.filter((w) => resumeTokenSet.has(w));
  const keywordRate = jdWords.length ? matchedWords.length / jdWords.length : 0;
  const skillRate = jdSkills.length ? matchedSkills.length / jdSkills.length : keywordRate;

  const lines = resume.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const headings = detectSectionHeadingsInLines(lines);
  const bullets = lines.filter((l) => l.length > 25);
  const verbBullets = bullets.filter((l) =>
    ACTION_VERBS.includes(l.replace(/^[-•* ]+/, "").split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "")
  );
  const quantified = bullets.filter((l) => /\d/.test(l));

  const checks: AtsResult["checks"] = [];
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(resume);
  const hasPhone = /(\+?\d[\d\s-]{7,}\d)/.test(resume);
  checks.push({ label: "Contact details", ok: hasEmail && hasPhone, detail: hasEmail && hasPhone ? "Email and phone number found." : "Add a professional email and a phone number near the top — recruiters and ATS parsers look for both." });
  // Structure checks use heading-LINE detection (see the section-heading
  // rule above), not whole-text substring matches. Order and labels are
  // unchanged so the breakdown's checks[1..4] indexing still holds.
  for (const label of ["Professional summary", "Work experience", "Education", "Skills"]) {
    const ok = headings.some((h) => h.label === label);
    checks.push({ label: `${label} section`, ok, detail: ok ? "Detected as a standalone heading line." : `No clear "${label}" heading found. Standard headings help ATS parsers file your information correctly.` });
  }
  const words = resume.split(/\s+/).filter(Boolean).length;
  checks.push({ label: "Length", ok: words >= 250 && words <= 1200, detail: words < 250 ? `Only about ${words} words — most competitive resumes run 350–800 words for a 1–2 page document.` : words > 1200 ? `About ${words} words — long for most roles; trim older or irrelevant detail.` : `About ${words} words — a healthy range for a 1–2 page resume.` });
  checks.push({ label: "Action verbs", ok: bullets.length === 0 || verbBullets.length / Math.max(bullets.length, 1) >= 0.4, detail: bullets.length ? `${verbBullets.length} of ${bullets.length} statement lines start with a strong action verb.` : "No bullet statements detected — describe experience as short achievement lines." });
  checks.push({ label: "Measurable results", ok: bullets.length === 0 || quantified.length / Math.max(bullets.length, 1) >= 0.3, detail: bullets.length ? `${quantified.length} of ${bullets.length} lines contain numbers. Numbers (%, counts, money, time saved) are the strongest credibility signal.` : "Add numbers to your achievements wherever they are true." });
  checks.push({ label: "Formatting risk", ok: !/(│|\|{2,}|─|═)/.test(resume), detail: "Pasted text cannot show tables, text boxes, headers/footers or graphics — those are the elements ATS parsers most often scramble. Keep one clean column, standard headings and a normal font." });

  // JD-independent points (max 45): structure 20 + contact 10 + action
  // verbs 8 + numbers 7 — or the flat +5 no-bullets allowance in place of
  // the verb/number rows when no statement lines exist. With a job
  // description these enter the score as-is alongside skills 45 +
  // keywords 10 (max 100). Without one, the resume-only score is the
  // same raw total scaled to 100, so a strong resume on its own still
  // scores high instead of being capped at 45.
  const structureOk = checks.slice(1, 5).filter((c) => c.ok).length;
  const contactPoints = hasEmail && hasPhone ? 10 : hasEmail || hasPhone ? 5 : 0;
  const verbPoints = bullets.length ? Math.round((verbBullets.length / bullets.length) * 8) : 0;
  const quantPoints = bullets.length ? Math.round((quantified.length / bullets.length) * 7) : 0;
  const noBulletsBonus = bullets.length ? 0 : 5;
  const jdFreeRaw = structureOk * 5 + contactPoints + verbPoints + quantPoints + noBulletsBonus;

  let score: number;
  if (resumeOnly) {
    score = Math.max(2, Math.min(97, Math.round((jdFreeRaw / 45) * 100)));
  } else {
    score = Math.round(skillRate * 45) + Math.round(keywordRate * 10) + jdFreeRaw;
    score = Math.max(2, Math.min(97, score));
  }

  const recommendations: string[] = [];
  if (missingSkills.length) recommendations.push(`Add the missing skills you genuinely have — ${missingSkills.slice(0, 6).join(", ")} — into your skills section and, where true, into experience bullets. Never add a skill you cannot demonstrate.`);
  if (keywordRate < 0.5 && jdWords.length) recommendations.push("Mirror the job description's own wording for your real experience (same job title terms and tool names). ATS matching is literal.");
  if (quantified.length < bullets.length / 3) recommendations.push("Quantify more achievements: add counts, percentages, time saved or money handled — only numbers that are true.");
  if (!checks[1].ok) recommendations.push(resumeOnly ? "Add a 2–3 line professional summary under your name." : "Add a 2–3 line professional summary under your name, tailored to this role.");
  if (!checks[2].ok) recommendations.push("Label your experience section simply 'Work Experience' so parsers classify it correctly.");
  recommendations.push("Export as PDF from a single-column layout, and keep the file name professional: Firstname-Lastname-Resume.pdf.");

  /**
   * WEAK-LINE SCOPING RULE: only experience lines are flagged for lacking
   * a measurable result. When a Work Experience heading is detected, the
   * candidates are exactly the lines of that section (up to the next
   * heading) — skills and summary lines are never flagged, however weak
   * they read. FALLBACK when no Work Experience heading is detected: only
   * lines starting with a bullet marker (-, •, *, –, —) are candidates,
   * so a job-title or summary line is not mistaken for an experience
   * bullet. The length (>30 chars) and no-digit filters are unchanged.
   * Note: the action-verb and measurable-results SCORE rates above still
   * use all statement lines (unchanged formula); only this fix list is
   * scoped. improveBullet() itself is untouched — the Builder's
   * "Improve bullet wording" path operates on user-entered experience
   * bullets directly and does not go through this scoping.
   */
  const experienceLines = sectionLines(lines, headings, "Work experience");
  const weakCandidates = headings.some((h) => h.label === "Work experience")
    ? experienceLines
    : lines.filter((l) => /^[-•*–—]/.test(l));
  const weakBullets = weakCandidates
    .filter((l) => !/\d/.test(l) && l.length > 30)
    .slice(0, 3)
    .map((l) => ({ original: l, improved: improveBullet(l) + " — [add your real number: volume, %, or time saved]" }));

  /**
   * MISSING-EMPLOYMENT-DATES WARNING — display only, exactly 0 points.
   * It is NOT a check, NOT a breakdown row and NOT part of the score:
   * the score above is computed before this line and never reads it.
   * It fires only when a Work Experience section exists but none of its
   * lines carries a date-like token (a 4-digit year, or Present/Current/
   * Till date/To date/Ongoing). No dates are invented — the user is told
   * to add their own true dates.
   */
  const missingDatesWarning = headings.some((h) => h.label === "Work experience") &&
    !experienceLines.some((l) => DATE_LIKE_RE.test(l))
    ? "No employment dates were found in your Work Experience section. Add a start and end date (or 'Present' for a current role) to each role — recruiters and ATS parsers use dates to judge recency and continuity. This warning does not change your score."
    : null;

  return { score, mode: resumeOnly ? "resume-only" : "job-match", matchedSkills, missingSkills, keywordRate, checks, recommendations, improvedBullets: weakBullets, unclassifiedJdRequirements, missingDatesWarning };
}

export const COMMON_MISSPELLINGS: Record<string, string> = {
  recieve: "receive", seperate: "separate", occured: "occurred", managment: "management",
  experiance: "experience", enviroment: "environment", goverment: "government",
  acheivement: "achievement", responsiblity: "responsibility", comunication: "communication",
  knowlege: "knowledge", definately: "definitely", sucessful: "successful",
  employement: "employment", certifcate: "certificate", gradute: "graduate",
  langauge: "language", writting: "writing", developement: "development",
  maintanance: "maintenance", asistant: "assistant", secratary: "secretary",
};

export interface GrammarIssue { type: string; detail: string; fix?: string }

export function grammarCheck(text: string): { fixed: string; issues: GrammarIssue[] } {
  const issues: GrammarIssue[] = [];
  let fixed = text;
  const doubles = (fixed.match(/ {2,}/g) || []).length;
  if (doubles) { issues.push({ type: "Spacing", detail: `${doubles} place(s) with double spaces — cleaned in the fixed version.` }); fixed = fixed.replace(/ {2,}/g, " "); }
  if (/ [,.]/.test(fixed)) { issues.push({ type: "Punctuation", detail: "Spaces before commas/periods removed." }); fixed = fixed.replace(/ +([,.])/g, "$1"); }
  for (const [wrong, right] of Object.entries(COMMON_MISSPELLINGS)) {
    const re = new RegExp(`\\b${wrong}\\b`, "gi");
    if (re.test(fixed)) { issues.push({ type: "Spelling", detail: `“${wrong}” → “${right}”`, fix: right }); fixed = fixed.replace(re, (m) => (m[0] === m[0].toUpperCase() ? right[0].toUpperCase() + right.slice(1) : right)); }
  }
  if (/\bi\b/.test(fixed)) { issues.push({ type: "Capitalisation", detail: "The pronoun “I” must always be capital." }); fixed = fixed.replace(/\bi\b/g, "I"); }
  const capFixed = fixed.replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());
  if (capFixed !== fixed) { issues.push({ type: "Capitalisation", detail: "Sentence starts capitalised in the fixed version." }); fixed = capFixed; }
  const weakPhrases = ["responsible for", "worked on", "helped with", "in charge of", "duties included"];
  for (const w of weakPhrases) if (fixed.toLowerCase().includes(w)) issues.push({ type: "Weak phrasing", detail: `“${w}” is weak on a resume — lead with a strong verb instead (Managed, Led, Delivered…).` });
  const firstPerson = (fixed.match(/\b(I|my|me)\b/g) || []).length;
  if (firstPerson > 4) issues.push({ type: "Style", detail: "Resumes usually drop “I/my” and start lines with verbs. Your text uses first person " + firstPerson + " times — consider trimming." });
  if (!issues.length) issues.push({ type: "Clean", detail: "No common issues found by the basic checker. A human proofread is still recommended — this free check covers common patterns only." });
  return { fixed, issues };
}

export function generateSummary(opts: {
  role: string; years: string; skills: string[]; industry?: string; strength?: string; audience?: "professional" | "graduate" | "career-change"; previousField?: string;
}): string[] {
  const skills = opts.skills.filter(Boolean).slice(0, 4);
  const skillText = skills.length ? skills.join(", ") : "strong workplace skills";
  const yrs = opts.years?.trim();
  const role = opts.role || "professional";
  if (opts.audience === "graduate") {
    return [
      `Recent graduate seeking an entry-level ${role} role. Built a practical foundation in ${skillText} through coursework, projects and internships. Known for ${opts.strength || "fast learning, reliability and clear communication"}. Ready to contribute from day one and grow with structured mentoring.`,
      `Motivated graduate with hands-on project experience in ${skillText}. Combines fresh training with ${opts.strength || "discipline and genuine enthusiasm for the field"}. Looking for a first professional role where effort and learning speed matter.`,
    ];
  }
  if (opts.audience === "career-change") {
    return [
      `${role.charAt(0).toUpperCase() + role.slice(1)} transitioning from ${opts.previousField || "a previous field"}, bringing transferable strengths in ${skillText}. ${yrs ? `${yrs} of professional experience built ` : "Professional experience built "}discipline, stakeholder handling and delivery under pressure — now retrained and focused on ${role} work. Offers a rare mix: proven work maturity plus current, relevant skills.`,
    ];
  }
  return [
    `${role.charAt(0).toUpperCase() + role.slice(1)} with ${yrs || "several years"} of experience${opts.industry ? ` in ${opts.industry}` : ""}. Skilled in ${skillText}, with a record of dependable delivery and ${opts.strength || "clear communication with teams and clients"}. Recognised for turning requirements into results and for keeping quality high under deadlines.`,
    `Results-focused ${role} bringing ${yrs || "solid"} experience and strengths in ${skillText}. Combines technical depth with ${opts.strength || "a calm, organised working style"}. Now seeking a ${role} role where measurable impact matters more than titles.`,
  ];
}

/** Guides under about 250 words. They stay on the site but out of search results
 *  and the sitemap until they are written out in full. Remove a slug once its guide is. */
export const SHORT_RESUME_GUIDES = new Set([
  "india", "bangladesh", "qatar", "kuwait", "bahrain", "oman", "canada", "new-zealand",
  "fresh-graduate", "software-engineer", "data-analyst", "office-assistant",
]);
