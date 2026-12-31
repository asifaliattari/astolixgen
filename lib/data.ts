/* ------------------------------------------------------------------ */
/* AstolixGen — central content store.                                   */
/* All site copy lives here as typed data; pages render from it.        */
/* Static generation everywhere: no database, no CMS, no backend.       */
/* ------------------------------------------------------------------ */

export const SITE_URL = "https://astolixgen.com";

export const company = {
  name: "AstolixGen",
  tagline: "AI for Cleaner Seas and a Cooler Climate",
  heroHeadline: "AI. Automation. Software. IoT.",
  heroSubhead:
    "We build intelligent digital systems that connect AI, automation, software and the physical world.",
  primaryCta: "Tell us what you want to automate",
  heroSecondaryCta: "Explore our capabilities",
  phone: "+92 349 2223336",
  email: "astolixgen@gmail.com",
  location: "Karachi, Pakistan",
  socials: {
    linkedin: "https://linkedin.com/in/asif-ali-a1879a2ba",
    github: "https://github.com/asifaliattari",
    youtube: "https://youtube.com/@astolixgen",
  },
};

export const founder = {
  name: "Asif Ali",
  role: "Founder & CEO, AstolixGen",
  location: "Karachi, Pakistan",
  bio: [
    "Asif Ali is the Founder & CEO of AstolixGen and co-founder of BlackInkMotion. With 22+ years in IT and technical operations — including service in high-responsibility, mission-critical environments — he brings a rare mix of disciplined operations experience and hands-on modern technology skills.",
    "His work spans AI solutions, business automation, software development, data analytics and IoT concepts. At AstolixGen he focuses on practical, working systems: AI assistants that answer from your own documents, automations that remove repetitive work, dashboards that turn raw data into decisions, and IoT concepts that connect software to the physical world.",
    "Asif is a Karachi City Hackathon winner (2021) and a recipient of the Tamgha-e-Khidmat (Class III) (14 August 2025), a distinguished service medal awarded by the President of Pakistan.",
  ],
  certifications: [
    "Google Data Analytics",
    "Agentic AI Developer",
    "Cisco Networking Academy",
  ],
  achievements: [
    "Tamgha-e-Khidmat (Class III) — Distinguished Service Medal, awarded by the President of Pakistan (14 August 2025)",
    "Karachi City Hackathon — Winner (2021)",
    "Google Local Guide — Level 7",
  ],
  cofounders: ["Taha Ahmed", "Ishtiaq Khan", "Sharmeen Asif", "Abdul Latif"],
};

/* ------------------------------- Services ------------------------------- */

export interface Service {
  slug: string;
  name: string;
  short: string; // one-line summary for cards
  description: string[]; // detail-page paragraphs
  offerings: string[];
  useCases: { title: string; detail: string }[];
  process?: string[]; // ordered working steps (M4 improvement, 2026-11-03)
  deliverables?: string[];
  example?: { title: string; detail: string }; // illustrative example, never a past client
  limitations?: string[];
  image?: string;
  imageCredit?: string;
}

export const services: Service[] = [
  {
    slug: "ai-solutions",
    image: "/images/batch-b/services-ai-solutions.jpg",
    imageCredit: "Photo: Sergei Magel/HNF (CC BY-SA 4.0)",
    name: "AI Solutions",
    short: "Practical AI systems — assistants, knowledge search and computer vision.",
    description: [
      "We design AI solutions around real business problems, not demos. From assistants that answer questions using your own documents to computer-vision systems that watch and interpret the physical world, every build is scoped, tested and documented.",
      "We work with modern large language models and retrieval techniques, and we prototype fast so you can see working software early — before committing to a full build.",
    ],
    offerings: [
      "AI assistants for customer support and internal teams",
      "RAG / knowledge assistants that answer from your documents",
      "Computer vision prototypes (detection, counting, monitoring)",
      "AI research & proof-of-concept prototypes",
    ],
    useCases: [
      {
        title: "Document Q&A assistant",
        detail:
          "Upload company manuals, policies or product docs; staff and customers ask questions in plain language and get grounded answers with sources.",
      },
      {
        title: "Visual monitoring prototype",
        detail:
          "Camera-based counting or presence detection for operations, safety or retail analytics — validated as a prototype before any hardware investment.",
      },
    ],
    process: [
      "Start with the problem, not the model: we map the decision or question the AI must serve, and what a good answer looks like.",
      "Prototype on a small slice of your real documents or images, so you see real behaviour before committing to a full build.",
      "Test against the cases you care about, including the ones where a wrong answer costs something, and document where the system is unreliable.",
      "Ship with a human in the loop for anything irreversible, plus logs you can actually read.",
    ],
    deliverables: [
      "A working prototype on your own documents or images",
      "A short test report: what it got right, what it got wrong, and where it should not be trusted",
      "Documentation of the setup, so any developer can extend it",
      "A clear recommendation: build further, change scope, or stop",
    ],
    example: {
      title: "Illustrative example — document Q&A, not a past client",
      detail:
        "A company with 200 pages of product manuals wants staff to find answers without reading whole documents. The prototype covers 20 pages first: staff ask questions in plain language and get answers with the source passage shown, so a wrong answer is visible instead of confident. Only if the prototype answers well does the full manual set follow.",
    },
    limitations: [
      "AI answers can be wrong with confidence; we design for verification (sources shown, human approval) rather than pretending otherwise.",
      "We do not build systems that make irreversible decisions without a human check.",
      "Results depend on the quality of your documents or images; messy inputs need cleanup first, which is scoped honestly before we start.",
    ],
  },
  {
    slug: "ai-automation-agents",
    image: "/images/batch-b/services-ai-automation-agents.jpg",
    imageCredit: "Photo: Nicolò Bertuccioli (CC BY-SA 4.0)",
    name: "AI Automation & Agents",
    short: "AI agents and workflow automation that remove repetitive work.",
    description: [
      "Repetitive work is where businesses quietly lose time and money. We connect your tools — WhatsApp, Gmail, Google Sheets, CRMs — with AI agents and automation workflows (including n8n) so routine tasks run themselves and your team handles the exceptions.",
      "Every automation is mapped to a measurable outcome: hours saved, faster response times, or leads that never slip through the cracks.",
    ],
    offerings: [
      "AI agents for lead qualification, FAQs and follow-ups",
      "n8n workflow automation across your apps",
      "WhatsApp business automation (replies, bookings, broadcasts)",
      "Business process automation & integration audits",
    ],
    useCases: [
      {
        title: "WhatsApp lead handling",
        detail:
          "New inquiries get an instant AI reply, are qualified with a few questions, and land in your Google Sheet or CRM — day or night.",
      },
      {
        title: "Back-office workflow automation",
        detail:
          "Invoices, reports and notifications generated automatically from the data you already collect, using n8n pipelines you can inspect and extend.",
      },
    ],
    process: [
      "Map the workflow as it runs today, including the exceptions and the person who handles them.",
      "Automate the data movement first — the form, the sheet, the notification — before adding any AI.",
      "Add AI only where judgment or conversation is needed, with approval before anything irreversible.",
      "Measure the outcome agreed at the start (hours saved, response time, missed leads) and hand over a workflow you can inspect and extend.",
    ],
    deliverables: [
      "A mapped workflow with the automated steps and the human handoffs marked",
      "Working n8n pipelines or agent setups you can inspect, not black boxes",
      "A measurement baseline and a first-month check on the agreed outcome",
      "Simple documentation: what runs, when, and who to call when it stops",
    ],
    example: {
      title: "Illustrative example — lead handling, not a past client",
      detail:
        "A small business receives inquiries on WhatsApp at all hours. New inquiries get an instant reply, are qualified with a few questions, and land in a shared sheet — the same pattern as the use case on this page. The automation is judged on countable numbers: inquiries answered outside office hours, and how many reached a human the next morning — not on how clever the replies sound.",
    },
    limitations: [
      "Automation cannot fix a broken process; if two people record the same sale differently, the workflow will faithfully reproduce the disagreement — cleanup comes first.",
      "AI replies need oversight: we do not let an agent promise prices, refunds, or bookings without a rule or a human check.",
      "WhatsApp and other platforms change their rules; automations built on them need occasional maintenance, which we state upfront.",
    ],
  },
  {
    slug: "software-web-development",
    image: "/images/batch-b/services-software-web-development.jpg",
    imageCredit: "Photo: Markus Spiske (CC0)",
    name: "Software & Web Development",
    short: "Fast, modern websites and web applications built with Next.js.",
    description: [
      "We build websites and web applications with modern tooling — primarily Next.js and TypeScript — engineered for speed, SEO and maintainability. No bloated page builders, no mystery plugins: clean code you (or any developer) can extend.",
      "From company websites to custom dashboards and internal tools, we ship responsive, production-ready software.",
    ],
    offerings: [
      "Business websites (fast, SEO-friendly, mobile-first)",
      "Next.js web applications",
      "Custom web applications & internal tools",
      "Dashboards and admin panels",
    ],
    useCases: [
      {
        title: "Company website rebuild",
        detail:
          "Replace a slow template site with a fast Next.js site that loads in under two seconds and ranks better on search.",
      },
      {
        title: "Operations dashboard",
        detail:
          "A single live view of sales, inventory or service tickets — replacing scattered spreadsheets and manual reports.",
      },
    ],
    process: [
      "Define the pages and the job each page must do, before any design work.",
      "Build with Next.js and TypeScript in the open, so you can watch progress and any developer can extend the code.",
      "Test on real phones and slow connections, not only on a fast office machine.",
      "Launch with search basics in place (titles, descriptions, sitemap) and a handover note on how to update content.",
    ],
    deliverables: [
      "A responsive, production-ready website or web application",
      "Clean source code with no page-builder lock-in",
      "Search foundations: titles, descriptions, sitemap, and mobile-first layout",
      "A short handover: how to edit content and where everything lives",
    ],
    example: {
      title: "Illustrative example — company website rebuild, not a past client",
      detail:
        "A business with a slow template site wants a site that loads fast on phones and ranks for its own name and services. The rebuild keeps the same pages and content, rebuilds them in Next.js, and is judged on load time on a mid-range phone and on whether contact inquiries arrive — not on design awards.",
    },
    limitations: [
      "We do not promise search rankings or traffic numbers; SEO foundations help, but rankings depend on competition and content over time.",
      "A website does not fix weak content: if the offer or the wording is unclear, a faster site only shows that faster.",
      "Ongoing content updates and hosting costs are yours after launch unless a maintenance arrangement is agreed.",
    ],
  },
  {
    slug: "data-analytics",
    image: "/images/batch-b/services-data-analytics.jpg",
    imageCredit: "Photo: Growthlakes (CC BY-SA 4.0)",
    name: "Data & Analytics",
    short: "From messy spreadsheets to Power BI dashboards and reporting systems.",
    description: [
      "Most small businesses already have the data they need — it's trapped in spreadsheets, inboxes and disconnected tools. We clean it, structure it and turn it into dashboards and automated reports that decision-makers actually open.",
      "Our analytics work is practical: Google Sheets automation for teams that live in Sheets, and proper Power BI dashboards — with data modeling, DAX measures and Power Query pipelines — when you outgrow them.",
    ],
    offerings: [
      "Data analysis & cleanup",
      "Power BI dashboards (data modeling, DAX, Power Query)",
      "Google Sheets automation (formulas, scripts, pipelines)",
      "Business dashboards (KPIs, sales, operations)",
      "Automated reporting systems",
    ],
    useCases: [
      {
        title: "Weekly reporting on autopilot",
        detail:
          "Raw sales or operations data flows into a clean dashboard and a Monday-morning summary email — no manual Excel work.",
      },
      {
        title: "Sheets-to-dashboard migration",
        detail:
          "Keep entering data in the Sheets your team knows; we pipe it into live charts and alerts automatically.",
      },
    ],
    process: [
      "Start from the decision: which number, for whom, how often.",
      "Clean one source of truth per dataset first — consistent formats, one header row, no hand-typed totals in the middle of tables.",
      "Build the dashboard on the clean data, then automate the refresh so the numbers stay current without manual rebuilding.",
      "Check the dashboard against the source data together with you, so you trust it before you rely on it.",
    ],
    deliverables: [
      "Cleaned, structured datasets with one source of truth each",
      "A live dashboard (Power BI or Sheets-based) with automated refresh",
      "A short guide: where each number comes from and how to update it",
      "An automated reporting routine (for example, a Monday-morning summary) where agreed",
    ],
    example: {
      title: "Illustrative example — weekly reporting, not a past client",
      detail:
        "A small team rebuilds the same sales report every Monday from scattered sheets. The fix keeps data entry in the sheets the team already knows, pipes them into one dashboard, and sends a Monday summary automatically. You can feel the same idea right on this page with the Instant Dashboard demo: drop in your own spreadsheet and it builds KPIs and charts in your browser, without uploading anything to us.",
    },
    limitations: [
      "A dashboard cannot fix disagreements in the underlying data: if two departments record the same sale differently, it will display the disagreement — cleanup comes first.",
      "We do not promise specific savings or growth figures; the value is time saved and decisions made on current numbers, which we measure with you.",
      "Power BI refresh has platform rules (for example, local workbooks need a gateway or a move to OneDrive or SharePoint); we state those before building, not after.",
    ],
  },
  {
    slug: "iot-solutions",
    image: "/images/batch-b/services-iot-solutions.jpg",
    imageCredit: "Photo: U.S. Department of Agriculture (Public domain)",
    name: "IoT Solutions",
    short: "Sensor-based monitoring that connects software to the physical world.",
    description: [
      "IoT is where our software meets the real world. We design sensor-based monitoring concepts and dashboards — measuring things like temperature, humidity, soil conditions or air quality — and stream that data into alerts and AI-assisted insights.",
      "Our current focus is R&D: smart-agriculture monitoring concepts and indoor air-quality monitoring, built as working prototypes you can evaluate before scaling.",
    ],
    offerings: [
      "Sensor-based monitoring concepts & prototypes",
      "Smart agriculture monitoring concepts",
      "Indoor air-quality monitoring concepts",
      "IoT dashboards, alerts and data pipelines",
    ],
    useCases: [
      {
        title: "Smart agriculture monitoring",
        detail:
          "Soil and environment sensors stream field conditions to a dashboard, with AI-assisted notes on irrigation timing and crop stress signals.",
      },
      {
        title: "Indoor air-quality monitoring",
        detail:
          "Continuous tracking of key air-quality indicators in offices or classrooms, with alerts when thresholds are crossed.",
      },
    ],
    process: [
      "Start smaller than you think: one location, three measurements, one alert that reaches a person who can act.",
      "Prototype with widely available parts (for example, an ESP32-class microcontroller and the sensors the job needs) and prove it survives real weather, dust, and power cuts.",
      "Stream readings over MQTT into a dashboard with alerts, and log the data so routines can be judged on evidence.",
      "Review the pilot on decisions changed, not charts produced, before expanding to a second location.",
    ],
    deliverables: [
      "A monitoring pilot at one location, with named measurements and one working alert",
      "A dashboard with live readings, thresholds, and logged history",
      "A pilot review: what stayed online, what alerts fired, what decisions changed",
      "An honest recommendation: expand, change, or stop",
    ],
    example: {
      title: "Illustrative example — classroom air quality, not a past deployment",
      detail:
        "A classroom gets a monitor showing CO2 and particulate readings, so opening windows at break time becomes a routine instead of a guess, and the logged data shows whether the routine works. The same pattern fits a cold-storage room protecting medicine or a fish farm watching oxygen: measure, make it visible, alert early. These are pilot concepts at R&D stage, not deployed production systems.",
    },
    limitations: [
      "Our IoT work is at R&D and pilot-concept stage: we scope and build pilots you can evaluate; we do not claim deployed production systems.",
      "Sensors need power, connectivity, and calibration; a pilot in one room does not prove a system across a farm or a building.",
      "The value is in acting on the data; if alerts reach nobody who can act, more sensors will not help, and we will say so.",
    ],
  },
  {
    slug: "ai-creative-studio",
    image: "/images/batch-b/services-ai-creative-studio.jpg",
    imageCredit: "Photo: Ntchi (CC BY 4.0)",
    name: "AI Creative Studio",
    short: "AI-assisted video, animation and brand content.",
    description: [
      "Through our creative arm, we produce AI-assisted video, 2D animation and brand films — combining generative media tools with human direction and editing. The result is professional content at a fraction of traditional production cost and time.",
      "From product explainers to social media content pipelines, we help brands publish consistently without a full studio budget.",
    ],
    offerings: [
      "AI-generated video & brand films",
      "AI 2D animation & motion graphics",
      "Product explainers",
      "Social media content production",
    ],
    useCases: [
      {
        title: "Product explainer video",
        detail:
          "A 60–90 second AI-assisted explainer that shows what your product does — script, visuals, voiceover and edit included.",
      },
      {
        title: "Content pipeline for social",
        detail:
          "A repeatable monthly workflow that turns your updates and offers into polished short-form video content.",
      },
    ],
    process: [
      "Agree the script and the message first; visuals serve the message, not the other way round.",
      "Produce a short draft early so direction can be corrected cheaply, before full production.",
      "Direct and edit with human judgment: AI generates material, a human chooses, cuts, and checks it.",
      "Deliver in the formats each platform needs, with the project files organised for reuse.",
    ],
    deliverables: [
      "A finished video or animation in the agreed length and formats",
      "Script and voiceover as approved by you",
      "Source project files and assets, organised for future edits",
      "A reuse plan: which pieces can be cut into shorter social versions",
    ],
    example: {
      title: "Illustrative example — product explainer, not a past client",
      detail:
        "A business wants a 60–90 second video showing what its product does. The script states one problem, one solution, and one next step; the visuals demonstrate the product rather than describing it in abstract terms; the voiceover is approved before the final edit. The result is judged on whether a viewer understands the product after one watch, not on how many effects it contains.",
    },
    limitations: [
      "AI-generated media can look polished while getting details wrong (hands, text, logos); we check outputs frame by frame for anything that must be exact.",
      "We do not claim broadcast quality or cinema production; the offer is professional short-form content at a lower cost and time than traditional production.",
      "Music, voice, and footage rights are confirmed before delivery; anything we cannot license, we do not ship.",
    ],
  },
  {
    slug: "ai-education-training",
    image: "/images/batch-b/services-ai-education-training.jpg",
    imageCredit: "Photo: Adebukola3ee (CC BY-SA 4.0)",
    name: "AI Education & Training",
    short: "Practical AI workshops for teams, companies and schools.",
    description: [
      "AI only pays off when people know how to use it. We run hands-on workshops and training programs — for corporate teams adopting AI tools, and for schools and teachers building AI literacy the right way.",
      "Every session is practical: real tools, real workflows, and exercises matched to what participants actually do day to day.",
    ],
    offerings: [
      "AI workshops (foundations to applied)",
      "Corporate AI training & adoption programs",
      "School & teacher AI training",
      "AI awareness programs",
    ],
    useCases: [
      {
        title: "Team AI onboarding",
        detail:
          "A one- or two-day workshop that takes a non-technical team from curious to confidently using AI in their daily work.",
      },
      {
        title: "Teacher training program",
        detail:
          "Practical sessions helping educators use AI for lesson planning, assessment support and classroom administration.",
      },
    ],
    process: [
      "Start from what participants actually do day to day, not from a generic syllabus.",
      "Teach with real tools and real workflows: participants practise on their own tasks during the session.",
      "Cover limits honestly alongside capabilities — including verification, privacy, and where AI answers must be checked.",
      "Leave behind exercises and a short guide so the learning survives after the workshop ends.",
    ],
    deliverables: [
      "A workshop matched to the participants' real work (foundations to applied)",
      "Hands-on exercises using the tools participants will actually use",
      "A take-home guide: what to use, what to check, and what not to hand to AI",
      "A short feedback summary: what landed, what needs a follow-up session",
    ],
    example: {
      title: "Illustrative example — team onboarding, not a past client",
      detail:
        "A non-technical team wants to use AI in daily work without guessing. A one- or two-day workshop walks them through their own tasks — drafting, summarising, checking AI output — and ends with each person having used the tools on a real piece of their own work, plus a guide for what to verify before trusting an answer.",
    },
    limitations: [
      "A workshop does not make anyone an AI expert; it builds confident, careful use of specific tools for specific tasks.",
      "We teach verification as a core skill, because AI output — including arithmetic and references — must be checked before it is trusted.",
      "Training does not replace policy: organisations still need their own rules on what data may go into AI tools, and we help draft the questions, not impose the answers.",
    ],
  },
];

/* ------------------------------- Projects ------------------------------- */

export interface Project {
  slug: string;
  title: string;
  status: string; // honest label: Concept / Prototype / R&D Concept
  summary: string;
  body: string[];
  tags: string[];
  highlights: string[];
  image?: string;
  imageCredit?: string;
}

export const projects: Project[] = [
  {
    slug: "agrisense-iot-concept",
    image: "/images/batch-b/projects-agrisense-iot-concept.jpg",
    imageCredit: "Photo: U.S. Department of Agriculture (Public domain)",
    title: "AgriSense IoT Concept",
    status: "R&D Concept",
    summary:
      "An AI + IoT agriculture and environment monitoring concept: sensor-based field monitoring with AI-assisted insights.",
    body: [
      "AgriSense is our in-house research concept exploring how low-cost sensors and AI can support smarter farming. The concept pairs field sensors — tracking soil and environmental conditions — with a dashboard that turns raw readings into plain-language guidance.",
      "The goal is practical: help growers see what's happening in their fields without walking every row, and flag early signs of stress such as irrigation needs. This is active R&D, not a finished commercial product — we're validating the concept step by step, starting with indoor air-quality monitoring as a parallel testbed.",
      "If you work in agriculture, agritech or environmental monitoring and want to collaborate on or pilot this concept, we'd like to hear from you.",
    ],
    tags: ["IoT", "Smart Agriculture", "AI Insights", "Dashboards"],
    highlights: [
      "Sensor-based crop & environment monitoring concept",
      "AI-assisted irrigation and stress-signal notes",
      "Live dashboard with threshold alerts",
      "Parallel indoor air-quality monitoring testbed",
    ],
  },
  {
    slug: "whatsapp-business-automation",
    image: "/images/batch-b/projects-whatsapp-business-automation.jpg",
    imageCredit: "Photo: Nenad Stojkovic (CC BY 2.0)",
    title: "WhatsApp Business Automation",
    status: "Concept",
    summary:
      "A concept in development: AI + WhatsApp + automation + Google Sheets for instant lead handling, day or night.",
    body: [
      "This concept describes an end-to-end automated lead pipeline. When a customer messages on WhatsApp, an AI agent responds instantly, asks a few qualifying questions, and records the structured lead in Google Sheets — ready for the sales team each morning.",
      "Planned with conversational AI and workflow automation (n8n-style pipelines), the concept is designed to be adapted to real businesses: appointment booking, FAQ handling, order intake and follow-up reminders are all natural extensions.",
      "We're developing this into a deployable service for small businesses that live on WhatsApp. Talk to us if you want it adapted for your business.",
    ],
    tags: ["AI Agents", "WhatsApp", "n8n", "Google Sheets"],
    highlights: [
      "Instant AI replies to new WhatsApp inquiries",
      "Automated lead qualification conversation",
      "Structured leads logged to Google Sheets / CRM",
      "Extensible to bookings, FAQs and reminders",
    ],
  },
  {
    slug: "ai-creative-production",
    image: "/images/batch-b/projects-ai-creative-production.jpg",
    imageCredit: "Photo: Patrick Roque (CC BY-SA 4.0)",
    title: "AI Creative Production",
    status: "Concept",
    summary:
      "AI-assisted video, animation and brand content production via our creative arm, BlackInkMotion.",
    body: [
      "Through BlackInkMotion, our creative arm, we're building an AI-assisted production pipeline: generative video and 2D animation tools combined with human direction, scripting and editing.",
      "The concept is simple — professional brand films, product explainers and social content at a fraction of traditional production cost and turnaround time. Early work focuses on short-form explainers and animated brand pieces.",
      "If your brand needs consistent video content without a studio budget, this is the production model we're refining.",
    ],
    tags: ["AI Video", "2D Animation", "Brand Films", "Social Content"],
    highlights: [
      "AI-assisted video & animation pipeline",
      "Product explainers (60–90 seconds)",
      "Brand films and motion graphics",
      "Repeatable monthly content workflows",
    ],
  },
];

/* --------------------------------- Blog --------------------------------- */

export { posts } from "./posts";
export type { BlogPost } from "./posts";

/* ------------------------------ Process steps ---------------------------- */

export const processSteps = [
  {
    step: "01",
    title: "Discover",
    detail:
      "We map your goals, workflows and pain points — and identify where AI, automation or software will actually move the needle.",
  },
  {
    step: "02",
    title: "Design",
    detail:
      "You get a clear plan: architecture, screens or workflow diagrams, timelines and honest cost — before any code is written.",
  },
  {
    step: "03",
    title: "Build",
    detail:
      "We build in working increments you can see and test, with clean, documented, maintainable code throughout.",
  },
  {
    step: "04",
    title: "Deploy & Support",
    detail:
      "We ship to production, hand over documentation, and stay available for support, training and iteration.",
  },
];

/* --------------------------------- Values -------------------------------- */

export const values = [
  {
    title: "Practical over flashy",
    detail:
      "We build systems that work in the real world and pay for themselves — not demos that impress once and gather dust.",
  },
  {
    title: "Honest scoping",
    detail:
      "If a simple spreadsheet beats an AI system for your problem, we'll tell you. We'd rather earn trust than invoices.",
  },
  {
    title: "Clean, ownable code",
    detail:
      "Everything we build is documented and maintainable — by us, or by any developer you hire later. No lock-in.",
  },
  {
    title: "Security & privacy aware",
    detail:
      "Your data stays yours. We design with least-privilege access, and we never train models on your private data without consent.",
  },
];

/* --------------------------------- Impact -------------------------------- */
/* Field work: real visits, real videos, real photos.                        */
/* Videos below are real uploads from the AstolixGen YouTube channel.        */
/* Photos: drop real field photos into public/impact/ and list them here.   */

export const impactStories = [
  {
    id: "kpk-rural",
    kicker: "Rural KPK",
    title: "Where Education Is a Daily Struggle",
    description:
      "The AstolixGen team travelled to rural and remote mountain communities in Khyber Pakhtunkhwa to see firsthand how children learn where schools, teachers and connectivity are scarce — and to talk about what AI and IT education could mean for them.",
    youtubeId: "yfKlANrd5zg",
  },
  {
    id: "karachi-schools",
    kicker: "Karachi · Low-cost schools",
    title: "IT & AI Awareness for Teachers",
    description:
      "Sessions with teachers at low-resource schools in Karachi — including Qamar Educational Academy — on bringing IT and AI awareness into classrooms that run on passion more than budget.",
    youtubeId: "dV9OCJ04cyE",
  },
  {
    id: "itcn-asia-2026",
    kicker: "ITCN Asia 2026 · Karachi",
    title: "Pakistan's Biggest Tech & AI Exhibition",
    description:
      "AstolixGen at ITCN Asia 2026 in Karachi — one of Pakistan's largest technology and AI exhibitions — connecting with the country's tech community, including a visit with Rehan Allahwala.",
    youtubeId: "31ureB0omfc",
  },
  {
    id: "itcn-asia-2025",
    kicker: "ITCN Asia 2025 · Karachi",
    title: "On the floor of Pakistan's biggest ICT exhibition",
    description:
      "A look back at ITCN Asia 2025 — walking the floors of Pakistan's largest ICT and technology exhibition and meeting the builders shaping the industry.",
    youtubeId: "v3GeDJzaBTE",
  },
];

/* Real field photos. Files live in public/impact/. Add entries as photos arrive. */
export const impactPhotos: { src: string; alt: string }[] = [
  // Example once photos are provided:
  // { src: "/impact/kpk-visit-1.jpg", alt: "AstolixGen team with students in rural KPK" },
];

/* ---------------------------------- Team --------------------------------- */
/* Individual profile pages live at /team/<slug>.                           */

export const team = [
  {
    slug: "asif-ali",
    name: "Asif Ali",
    role: "Founder & CEO, AstolixGen",
    linkedin: "https://www.linkedin.com/in/asif-ali-a1879a2ba/",
    initials: "AA",
    bio: [
      "Asif Ali is the Founder & CEO of AstolixGen and co-founder of BlackInkMotion. With 22+ years in IT and technical operations — including service in the Pakistan Navy in high-responsibility, mission-critical environments — he brings a rare mix of disciplined operations experience and hands-on modern technology skills.",
      "His work spans AI solutions, business automation, software development, data analytics and IoT concepts. At AstolixGen he focuses on practical, working systems: AI assistants that answer from your own documents, automations that remove repetitive work, dashboards that turn raw data into decisions, and technology that reaches underserved communities.",
      "Asif is a Karachi City Hackathon winner (2021) and a recipient of the Tamgha-e-Khidmat (Class III) (14 August 2025), a distinguished service medal awarded by the President of Pakistan. He is also a Google Local Guide (Level 7) and holds certifications in Google Data Analytics, Agentic AI Development, and Cisco Networking Academy.",
    ],
    highlights: [
      "Tamgha-e-Khidmat (Class III) — Distinguished Service Medal, awarded by the President of Pakistan (14 August 2025)",
      "Karachi City Hackathon — Winner (2021)",
      "22+ years in IT & technical operations",
    ],
  },
  {
    slug: "taha-siddiqui",
    name: "Taha Ahmed",
    role: "Co-founder, AstolixGen · Founder, BlackInkMotion",
    linkedin: "https://www.linkedin.com/in/taha-siddiqui-dev/",
    initials: "TS",
    aka: "Taha Siddiqui",
    whatsapp: "https://wa.me/12148968568",
    whatsappDisplay: "+1 (214) 896-8568",
    spotlight: {
      kicker: "Education platform",
      title: "CoreEd — learn by building",
      intro:
        "Taha runs CoreEd, a YouTube education platform with step-by-step series on modern development — from building AI agents with Python and FastAPI to full project management systems with Node.js. Practical, project-based learning in the same spirit as AstolixGen's field work.",
      sections: [],
      videos: [
        { youtubeId: "20-KuOImK0s", title: "FastAPI with Agentic AI — Build AI Agents with Python" },
        { youtubeId: "Zvig_ey2plo", title: "Project Management System — Node.js" },
      ],
      cta: { label: "Visit CoreEd on YouTube", href: "https://www.youtube.com/@CoreEd-qp2jh" },
    },
    bio: [
      "Taha Siddiqui is a co-founder of AstolixGen and the founder of BlackInkMotion, an AI video production and motion design studio creating cinematic brand films, commercials and visual storytelling for ambitious brands.",
      "At AstolixGen, Taha bridges creative technology and artificial intelligence — leading how the company's work is documented, explained and shared with the world, from field-visit documentaries in rural KPK to educational content that makes AI click for beginners.",
      "His studio's expertise in AI-driven video production, motion graphics and character animation powers AstolixGen's mission to spread AI and IT education far beyond the big cities.",
    ],
    highlights: [
      "Founder — BlackInkMotion (AI video production studio)",
      "AI-driven storytelling & motion design",
      "Educational media for underserved communities",
    ],
  },
  {
    slug: "sharmeen-asif",
    name: "Sharmeen Asif",
    role: "Co-founder, AstolixGen",
    linkedin: "https://www.linkedin.com/in/sharmeen-asif-654727373/",
    initials: "SA",
    spotlight: {
      kicker: "Research desk",
      title: "From curious student to AI researcher",
      intro:
        "Sharmeen's corner of AstolixGen is research: asking sharp questions, testing ideas properly, and publishing so others can build on the work. This is her field guide for anyone who wants to follow that path — students especially.",
      sections: [
        {
          heading: "What the research focuses on",
          paragraphs: [
            "Applied artificial intelligence: how modern AI techniques — from classical machine learning to large language models — can solve real problems in education, business and everyday life. The emphasis is always on work that can be reproduced, measured and honestly reported.",
          ],
        },
        {
          heading: "The researcher's toolkit",
          bullets: [
            "Python — the working language of AI research (NumPy, pandas, scikit-learn)",
            "PyTorch / TensorFlow — deep learning frameworks for experiments",
            "Jupyter Notebooks — exploratory analysis you can share and rerun",
            "Overleaf (LaTeX) — writing papers with proper math and citations",
            "Zotero / Mendeley — organizing the papers you read",
            "Google Scholar — tracking citations and finding related work",
            "GitHub — publishing code so results can be reproduced",
          ],
        },
        {
          heading: "Your first publication — step by step",
          bullets: [
            "Beginner: build foundations — Python, statistics, and one ML course. Read 2–3 papers a week; start with surveys before diving into technical papers.",
            "Beginner: reproduce — pick a published result and reimplement it. Reproducing teaches you more than reading ever will.",
            "Intermediate: find a gap — while reading, note what authors list as limitations or future work. That's where your contribution hides.",
            "Intermediate: run small experiments — change one thing at a time, log everything, and be honest about negative results.",
            "Advanced: write it up — follow the IMRaD structure (Introduction, Methods, Results, Discussion). Clear writing beats clever writing.",
            "Advanced: submit, revise, resubmit — rejection with reviewer feedback is normal and makes the work stronger. Every published researcher has a drawer of rejections.",
          ],
        },
        {
          heading: "Advice for students",
          bullets: [
            "Start reading papers early — even if you understand 30% at first, that compounds fast.",
            "Join a reading group or find one mentor who publishes; feedback loops beat solo grinding.",
            "Your thesis is a project, not a monument — pick a question small enough to finish, then finish it well.",
            "Document as you go: lab notebooks (even digital ones) save you during thesis writing.",
          ],
        },
        {
          heading: "Where to publish and share",
          bullets: [
            "arXiv — preprint server; share your work fast and get early feedback",
            "IEEE Xplore / ACM Digital Library — the major peer-reviewed venues for CS & AI",
            "Conferences & workshops — present, get questioned, meet collaborators",
            "Google Scholar profile — make your work findable and track citations",
            "ResearchGate — share preprints and connect with other researchers",
          ],
        },
      ],
      videos: [],
      note: "Sharmeen's own publication list is being compiled and will appear here soon.",
    },
    bio: [
      "Sharmeen Asif is a co-founder of AstolixGen, bringing academic depth in artificial intelligence to the team's practical work.",
      "She is pursuing her MS in Artificial Intelligence at Bahria University, Karachi, and is actively engaged in research — keeping AstolixGen's solutions grounded in current science, not just current hype.",
      "Her research perspective shapes how AstolixGen evaluates new AI techniques and translates them into systems that work reliably for real clients and real communities.",
    ],
    highlights: [
      "MS Artificial Intelligence — Bahria University, Karachi",
      "Active in AI research",
    ],
  },
  {
    slug: "ishtiaq-khan",
    name: "Ishtiaq Khan",
    role: "Co-founder · HR Manager, AstolixGen",
    linkedin: "https://www.linkedin.com/in/ishtiaq-khan2603/",
    initials: "IK",
    bio: [
      "Ishtiaq Khan is a co-founder of AstolixGen and its HR Manager — the person who builds and looks after the team behind the technology.",
      "Beyond the company, Ishtiaq is an active member of a Thalassemia awareness team, volunteering his time to spread understanding of the condition, the importance of screening, and support for affected families.",
      "He shares AstolixGen's founding mission: honest, working technology — and carrying AI and IT education to the communities that need it most.",
    ],
    highlights: ["Co-founder & HR Manager, AstolixGen", "Thalassemia awareness volunteer"],
  },
  {
    slug: "abdul-latif",
    name: "Abdul Latif",
    role: "Co-Founder & Director of International Operations, AstolixGen",
    initials: "AL",
    bio: [
      "Abdul Latif is the Co-Founder and Director of International Operations at AstolixGen, bringing approximately 30 years of business experience in business operations, Business Process Outsourcing (BPO), e-commerce, business strategy, client relationship management, and professional meeting coordination.",
      "With extensive practical knowledge of business development and operational management, Abdul plays an important role in supporting AstolixGen's international growth, building strategic partnerships, and identifying new business opportunities across the United States and global markets.",
      "His responsibilities include developing relationships with international clients and business partners, coordinating meetings and business negotiations, exploring e-commerce opportunities, identifying outsourcing partnerships, and supporting strategies for sustainable business expansion.",
      "Abdul also helps bridge the gap between business requirements and technology solutions by connecting organizations with AstolixGen's capabilities in Artificial Intelligence (AI), IT services, software development, automation, Internet of Things (IoT), and digital transformation. His goal is to help build lasting partnerships and support the company's growth across the United States and other international markets.",
      "USA & International Operations — Phone: +1 (805) 424-2130 · Office: 26136 Veva Way, Calabasas, California 91302, USA.",
    ],
    highlights: [
      "International Business Operations",
      "Business Development and Strategic Partnerships",
      "BPO and Outsourcing Opportunities",
      "E-commerce Business Strategy",
      "Client Relationship Management",
      "Business Meetings and Negotiations",
      "International Market Expansion",
      "Commercial Strategy and Growth Opportunities",
      "Technology Business Partnerships",
      "Digital Transformation and AI Business Opportunities",
    ],
  },
  {
    slug: "muhammad-arib",
    name: "Muhammad Arib",
    role: "GenZ Leader · Video Animator · Company Tool Promoter, AstolixGen",
    initials: "MA",
    photo: "/team/muhammad-arib.jpg",
    bio: [
      "Muhammad Arib is a creative and energetic member of the AstolixGen team, bringing fresh ideas, creativity, and a Gen Z perspective to the company. As a GenZ Leader, he helps connect young talent with innovative ideas and digital opportunities.",
      "With his skills in video animation, he contributes to creating engaging visual content that communicates ideas effectively. He also promotes AstolixGen's digital tools and solutions, helping people discover how technology and AI-powered innovations can make their work easier and more productive.",
      "At AstolixGen, Muhammad Arib represents the creativity, energy, and innovative mindset of the next generation.",
      "Connect with innovation. Create with creativity. Grow with AstolixGen.",
    ],
    highlights: [
      "GenZ Leader — connecting young talent with digital opportunities",
      "Video animation — engaging visual content",
      "Promoting AstolixGen's digital tools and AI-powered solutions",
    ],
  },
];
