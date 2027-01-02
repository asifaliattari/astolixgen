import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ShareButtons from "@/components/ShareButtons";
import { services, SITE_URL } from "@/lib/data";
import SentimentAnalyzer from "@/components/demos/SentimentAnalyzer";
import AgentSimulator from "@/components/demos/AgentSimulator";
import PageBuilder from "@/components/demos/PageBuilder";
import MiniDashboard from "@/components/demos/MiniDashboard";
import SensorSimulator from "@/components/demos/SensorSimulator";
import ArtGenerator from "@/components/demos/ArtGenerator";
import AiQuiz from "@/components/demos/AiQuiz";
import { OG_IMAGES } from "@/lib/seo";

type DemoEntry = {
  slug: string;
  /** Service this demo belongs to in the portfolio (defaults to slug). */
  serviceSlug?: string;
  image?: string;
  imageCredit?: string;
  title: string;
  description: string;
  serviceText: string;
  /** Written guide rendered under the demo: what it shows, how it works, what production adds. */
  guide: { heading: string; text: string }[];
  Component: () => JSX.Element;
};

const DEMOS: DemoEntry[] = [
  {
    slug: "ai-solutions",
    image: "/images/batch-b/demos-ai-solutions.jpg",
    imageCredit: "Photo: mikemacmarketing (CC BY 2.0)",
    title: "Sentiment Analyzer",
    description:
      "Type or paste any text and get an instant sentiment read. A small lexicon engine scores every word and rolls it up into an overall verdict.",
    serviceText:
      "This is a miniature version of the text-intelligence systems we build for clients \u2014 review monitoring, support-ticket triage, and brand listening. Production versions use trained models and connect to live data sources; the scoring principle is the same.",
    guide: [
      {
        heading: "What this demo shows",
        text: "Paste any text — a product review, a customer message, a social media comment — and the analyzer scores its emotional tone instantly. Words are matched against a built-in sentiment lexicon, positive and negative scores are tallied separately, and the balance becomes the verdict you see. It is a working demonstration of the first step in every text-intelligence pipeline: turning unstructured words into a number a business can act on, such as the share of unhappy customers this week versus last week.",
      },
      {
        heading: "How it works",
        text: "Each word in your text is looked up in a scored dictionary: words like \u201cexcellent\u201D carry strong positive weight, words like \u201Cbroken\u201D carry negative weight, and intensifiers and negations adjust the words around them. The demo highlights which words drove the result, so you can see the reasoning instead of trusting a black box. That transparency matters in production too — when a support team acts on a sentiment alert, they need to know why the system flagged the message.",
      },
      {
        heading: "What the production version adds",
        text: "Client systems replace the starter lexicon with trained models that understand context, sarcasm and industry vocabulary, and they handle Urdu and Roman Urdu alongside English — essential for Pakistani customer feedback. They also connect to live sources: Google reviews, WhatsApp inboxes, support tickets and app-store ratings, with dashboards that track sentiment over time and alerts when negative mentions spike. If your business receives more feedback than anyone can read, this is the service that reads all of it.",
      },
    ],
    Component: SentimentAnalyzer,
  },
  {
    slug: "ai-automation-agents",
    image: "/images/batch-b/demos-ai-automation-agents.jpg",
    imageCredit: "Photo: Shixart1985 (CC BY 2.0)",
    title: "Agent Workflow Simulator",
    description:
      "Configure a trigger and up to three actions, then run the agent and watch each step execute with live timestamps \u2014 just like a real automation run.",
    serviceText:
      "Our automation agents watch for triggers (new emails, form submissions, schedules) and execute multi-step workflows: notifying teams, updating records, and drafting AI summaries. This simulator mirrors the run-log experience of the production agents we deploy.",
    guide: [
      {
        heading: "What this demo shows",
        text: "This simulator lets you build a small automation agent the way we configure real ones: choose a trigger (a new email, a form submission, a schedule), attach up to three actions, and press run. You then watch a live run log with timestamps as each step executes — the same operational view our clients use to trust that their automations actually did what they were supposed to do, every single time.",
      },
      {
        heading: "How it works",
        text: "Every automation follows the same anatomy. A trigger fires when something happens in one of your tools. Condition checks decide whether this particular event deserves action — a VIP customer might get a phone call while a routine enquiry gets a template reply. Actions then run in sequence: notify the team, update the record, draft a summary. The run log records each step with its time and result, because an automation you cannot audit is an automation you cannot trust with customers.",
      },
      {
        heading: "What the production version adds",
        text: "Deployed agents connect to the tools you already use — Gmail, WhatsApp Business, Google Sheets, your CRM — and run around the clock with retries when a service hiccups, human approval steps for sensitive actions, and instant alerts when something fails. Typical first projects are lead follow-up that never forgets, invoice reminders that send themselves, and daily reports that compile themselves. The simulator above is small; the pattern scales to workflows that save whole working days every week.",
      },
    ],
    Component: AgentSimulator,
  },
  {
    slug: "software-web-development",
    image: "/images/batch-b/demos-software-web-development.jpg",
    imageCredit: "Photo: Markus Spiske (CC0)",
    title: "Landing-Page Builder",
    description:
      "Type a headline, pick an accent color, and toggle sections \u2014 the preview panel rebuilds instantly, the same way we iterate on client sites.",
    serviceText:
      "We design and build fast, modern websites for businesses. This builder shows our iterative process in miniature: real copy, real styling controls, and instant visual feedback before anything ships.",
    guide: [
      {
        heading: "What this demo shows",
        text: "Type a headline, pick an accent color, toggle the sections — and the page preview rebuilds instantly. This is the iteration loop we use with clients, compressed into a toy: real copy, real styling controls, real layout, with feedback in milliseconds instead of days. Most website projects fail on slow feedback, not bad design; when a client can see a change immediately, decisions get made in one meeting instead of five email threads.",
      },
      {
        heading: "How it works",
        text: "The builder is component-based, exactly like the production sites we ship. Each section — hero, features, testimonials, call to action — is an independent component rendered from your settings, so changing the headline never risks breaking the footer. That architecture is why our sites are easy to extend later: a new page reuses proven components instead of starting from a blank file, and a design change in one place updates everywhere it should.",
      },
      {
        heading: "What the production version adds",
        text: "A shipped website adds everything a demo does not need: search-engine metadata and sitemaps so Google can find you, contact forms wired to email or a CRM, analytics that show which pages earn enquiries, image optimization and performance budgets so pages load fast on Pakistani mobile networks, and accessibility checks so every visitor can use the site. If you need a site — or your current one is not bringing business — the services page explains our packages, and the contact page starts the conversation.",
      },
    ],
    Component: PageBuilder,
  },
  {
    slug: "data-analytics",
    image: "/images/batch-b/demos-data-analytics.jpg",
    imageCredit: "Photo: HelicalInsight OpenSourceBI (CC BY-SA 4.0)",
    title: "Mini KPI Dashboard",
    description:
      "A sample sales dataset, computed live in your browser. Filter by category and watch the KPIs and chart recalculate instantly.",
    serviceText:
      "We turn raw business data into dashboards decision-makers actually use \u2014 KPI tracking, sales analytics, and Power BI solutions. This demo is a tiny slice of that: real aggregation logic running on real (sample) data.",
    guide: [
      {
        heading: "What this demo shows",
        text: "This mini dashboard computes everything live in your browser from a sample sales dataset. Change the category filter and the KPI cards and chart recalculate instantly — no page reload, no waiting. It demonstrates the core promise of every dashboard we build: the numbers on screen are computed from the data underneath, right now, so what you see is what is actually true. On the Data Analytics service page you can also try the Instant Dashboard: upload your own CSV or spreadsheet and watch it generate KPIs and charts from your real file, privately, in your browser.",
      },
      {
        heading: "How it works",
        text: "Underneath, the demo runs the same operations a professional BI tool performs: it groups rows by category, sums the measures, and derives ratios like average order value. In Power BI — our main production tool — those operations are written as DAX measures over a cleaned data model, which is what makes a dashboard fast and trustworthy even with millions of rows. The filtering behaviour is identical too: one click narrows every visual at once, because all of them read from the same model.",
      },
      {
        heading: "What the production version adds",
        text: "Client dashboards connect to live sources — accounting software, POS exports, Google Sheets, databases — and refresh on a schedule, so Monday's meeting opens with current numbers rather than last week's manual report. They add role-based access so staff see only their region or branch, exception alerts when a KPI crosses a line, and a data model documented well enough that your next analyst can maintain it. If your business still builds its weekly report by hand, start with our article on moving from spreadsheets to dashboards.",
      },
    ],
    Component: MiniDashboard,
  },
  {
    slug: "iot-solutions",
    image: "/images/batch-b/demos-iot-solutions.jpg",
    imageCredit: "Photo: Stephan Brosnan, CSIRO (CC BY 3.0)",
    title: "Sensor Simulator",
    description:
      "Three virtual sensors stream temperature, humidity, and air-quality readings every two seconds \u2014 the same live-feed pattern our IoT dashboards use.",
    serviceText:
      "We build IoT monitoring systems \u2014 sensor networks, live dashboards, and alerts for agriculture, buildings, and industry. This simulator reproduces the live telemetry feed at the heart of those platforms.",
    guide: [
      {
        heading: "What this demo shows",
        text: "Three virtual sensors stream a new reading every two seconds — temperature, humidity and air quality — with a live chart and status indicators. This is the exact pattern at the heart of every IoT monitoring system we build: devices measure the physical world continuously, the data flows to one place, and people see the current state at a glance instead of discovering problems hours or days later.",
      },
      {
        heading: "How it works",
        text: "In production, small sensor nodes — often built around ESP32 microcontrollers — read their sensors and publish measurements over Wi-Fi using MQTT, a lightweight protocol designed for unreliable networks. A broker collects the streams, a database stores the history, and dashboards like this one subscribe to the live feed. Thresholds watch every reading: cross a line — a cold room warming up, air quality dropping in a classroom — and the system raises an alert immediately rather than waiting for someone to check a chart.",
      },
      {
        heading: "What the production version adds",
        text: "Real deployments add the unglamorous parts that make monitoring trustworthy: sensor calibration so readings mean something, battery and solar power options for fields and rooftops, offline buffering for areas with weak connectivity, and alert delivery by SMS or WhatsApp to the person who can actually act. Our current exploration areas are smart agriculture — soil moisture guiding irrigation in water-scarce regions — and indoor air-quality monitoring for schools and offices. The simulator above uses generated data; the architecture around it is the real thing.",
      },
    ],
    Component: SensorSimulator,
  },
  {
    slug: "ai-creative-studio",
    image: "/images/batch-b/demos-ai-creative-studio.jpg",
    imageCredit: "Photo: Ryan Hagerty, U.S. Fish and Wildlife Service (Public domain)",
    title: "Procedural Art Generator",
    description:
      "Every click paints a one-of-a-kind artwork: layered gradients plus seeded particles. Tune the palette and complexity, then download your piece.",
    serviceText:
      "Our creative studio produces branded visuals, motion graphics, and media content. Generative techniques like these let us explore dozens of art directions quickly before refining the winner by hand.",
    guide: [
      {
        heading: "What this demo shows",
        text: "Every click paints a one-of-a-kind artwork: layered colour gradients with seeded particles scattered across the canvas. Choose a palette, adjust the complexity, and download the pieces you like. Generative art like this is a direction-finding tool — it can explore fifty visual moods in a minute, which is why our creative studio uses generative techniques at the start of brand and campaign work instead of sketching one idea at a time.",
      },
      {
        heading: "How it works",
        text: "The artwork is deterministic: a random seed drives every gradient and particle, so the same seed always paints the same picture. Change the seed and you get a new composition; raise the complexity and more particle layers are drawn. This seeded approach is the same principle behind professional generative workflows — explore widely with the machine, then choose and refine by hand. Nothing here is a copied image; every piece is computed in your browser the moment you click.",
      },
      {
        heading: "What the studio does with this",
        text: "In client work, generated directions are the beginning, not the end. Our creative team — with BlackInkMotion, our motion and media partner — takes the winning direction into proper design: brand visuals, product imagery, social content and video, refined by humans who understand the client's audience.",
      },
    ],
    Component: ArtGenerator,
  },
  {
    slug: "ai-education-training",
    image: "/images/batch-b/demos-ai-education-training.jpg",
    imageCredit: "Photo: Sathya Narayanan Subramanian (CC BY-SA 3.0)",
    title: "Interactive AI Quiz",
    description:
      "Five questions on AI basics, one at a time. Answer to see instant feedback with a plain-language explanation, then get your final score.",
    serviceText:
      "We run practical AI training for teams and students. Good training is interactive \u2014 this quiz format is exactly how we check understanding in our workshops.",
    guide: [
      {
        heading: "What this demo shows",
        text: "Five questions on AI fundamentals, answered one at a time, with instant feedback after each answer — including a plain-language explanation of why the right answer is right. That explanation step is the whole point. A score alone tells a learner where they stand; feedback tells them what to fix. This is the formative-assessment format we use in our own workshops for teams and students.",
      },
      {
        heading: "How it works",
        text: "Each question targets a misconception we genuinely see in training rooms — for example, the belief that AI systems \u201Cunderstand\u201D text the way people do, or that more data automatically means better results. When you answer, the demo explains the concept in everyday language before moving on, because correcting a misconception immediately is far more effective than marking it wrong in a report a week later. Your final score summarises the session, and retaking the quiz after reading the explanations is exactly how the learning sticks.",
      },
      {
        heading: "What our training adds",
        text: "AstolixGen runs practical AI training for school and college teachers, office teams and students across Pakistan — including the low-resource classrooms featured on our Impact page, where sessions run on passion more than budget. Full programmes add hands-on labs with real tools, Urdu-friendly explanations for mixed-English groups, and follow-up support while participants apply what they learned. If your school or company wants its people genuinely capable with AI — not just shown slides about it — talk to us via the contact page.",
      },
    ],
    Component: AiQuiz,
  },
];

export function generateStaticParams() {
  return DEMOS.map((d) => ({ slug: d.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const demo = DEMOS.find((d) => d.slug === params.slug);
  const service = services.find((s) => s.slug === (demo?.serviceSlug ?? params.slug));
  if (!demo || !service) return { title: "Demo not found" };
  return {
    alternates: { canonical: `https://astolixgen.com/demos/${demo.slug}` },
    title: `${demo.title} \u2014 ${service.name} demo`,
    description: demo.description,
    openGraph: { images: OG_IMAGES,
      title: `${demo.title} | AstolixGen live demo`,
      description: demo.description,
      url: `https://astolixgen.com/demos/${demo.slug}`,
    },
    twitter: {
      card: "summary",
      title: `${demo.title} | AstolixGen live demo`,
      description: demo.description,
    },
  };
}

export default function DemoPage({ params }: { params: { slug: string } }) {
  const demo = DEMOS.find((d) => d.slug === params.slug);
  const service = services.find((s) => s.slug === (demo?.serviceSlug ?? params.slug));
  if (!demo || !service) notFound();

  const { Component } = demo;

  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <Link
              href={`/services/${service.slug}`}
              className="text-sm text-slate-500 transition-colors hover:text-accent"
            >
              \u2190 {service.name}
            </Link>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Live demo
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {demo.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              {demo.description}
            </p>
            {demo.image && (
              <figure className="mt-8 max-w-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={demo.image} alt={demo.title} className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
                {demo.imageCredit && (
                  <figcaption className="mt-2 text-right text-xs text-slate-500">{demo.imageCredit}</figcaption>
                )}
              </figure>
            )}
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-6 sm:px-6">
        <Reveal>
          <div className="card-border rounded-2xl p-6 sm:p-8">
            <Component />
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
        <Reveal>
          <div className="space-y-8">
            {demo.guide.map((g) => (
              <div key={g.heading}>
                <h2 className="font-display text-2xl font-bold text-white">{g.heading}</h2>
                <p className="mt-3 leading-relaxed text-slate-400">{g.text}</p>
              </div>
            ))}
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Who this demo is for, and its limits</h2>
              <p className="mt-3 leading-relaxed text-slate-400">
                The {demo.title} is for anyone evaluating our {service.name} work who
                would rather try a working miniature than read claims about one — no
                sign-up, nothing to install, and the guide above explains exactly what
                you are seeing. Its limits are the honest ones: it is a simplified
                demonstration running in your browser, not the production system, so
                scale, live data connections, accounts, security hardening and
                support are precisely the parts a real engagement adds. Treat what
                it shows as evidence of approach and craft, and use the service page
                and a conversation with us to judge fit for your actual problem.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-white">
              How this relates to our service: {service.name}
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">{demo.serviceText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                Discuss your project
              </Link>
              <Link
                href={`/services/${service.slug}`}
                className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-accent hover:text-accent"
              >
                Back to {service.name}
              </Link>
            </div>
          </div>
        </Reveal>
        <div className="mt-10 flex justify-center">
          <ShareButtons url={`${SITE_URL}/demos/${demo.slug}`} title={demo.title} />
        </div>
      </section>
    </>
  );
}
