import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { company } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Privacy Policy | AstolixGen",
    description: "Privacy Policy of AstolixGen (astolixgen.com) — what data we collect, how we use cookies, Google AdSense advertising, and your rights.",
    url: "https://astolixgen.com/privacy",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy | AstolixGen",
    description: "Privacy Policy of AstolixGen (astolixgen.com) — what data we collect, how we use cookies, Google AdSense advertising, and your rights.",
  },
  alternates: { canonical: "https://astolixgen.com/privacy" },
  title: "Privacy Policy",
  description:
    "Privacy Policy of AstolixGen (astolixgen.com) — what data we collect, how we use cookies, Google AdSense advertising, and your rights.",
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "1. Who we are",
    body: [
      `AstolixGen ("we", "us") operates the website astolixgen.com from ${company.location}. We are a technology company providing AI, automation, software, data and IoT services, plus free interactive demos and learning resources.`,
      `If you have any question about this policy, contact us at ${company.email}.`,
    ],
  },
  {
    heading: "2. Information we collect",
    body: [
      "We collect as little personal information as possible. The information we may hold is limited to the following:",
      "• Contact form: when you write to us through the contact page, we receive the name, email address and message you choose to send. Sending the form opens your own email app to deliver the message — we run no form backend of our own. We use it only to respond to your enquiry and never sell or share it with third parties for marketing.",
      "• Learning library & demos: our learning books and interactive demos (e.g. the Instant Dashboard, the Interactive AI Quiz) run entirely in your browser. Files you open or data you create in them stay on your device; they are not uploaded to our servers.",
      "• Career tools & resumes: our resume builder, ATS checker and other career tools run in your browser. Resume text you enter or paste is never indexed publicly, and never used for advertising or any unrelated purpose. Work in progress is stored only in your own browser's local storage; use the tools' Reset/clear controls or your browser settings to delete it permanently. Exception, only when you click an “AI” button in the Resume Builder or Cover Letter Generator: the text you entered for that task is sent through our server to OpenAI (api.openai.com) so it can be rewritten, under OpenAI's own terms. We do not store that text, we do not store your resume on our servers, and no API key ever appears in the page. The free rule-based suggestions always work without any external AI service.",
      "• Basic technical logs: our hosting provider (Vercel) may record standard web-server information such as IP address, browser type and pages visited, used only for security and performance.",
      "• Embedded videos: pages with YouTube videos load video thumbnails from YouTube (Google) when the video section comes into view (thumbnails are lazy-loaded); YouTube may record your IP address and browser information under Google's privacy policy. The video itself only loads when you click play.",
    ],
  },
  {
    heading: "3. Cookies",
    body: [
      "Our own code sets no cookies. It uses your browser's local storage, and — only after you consent through our consent message (see below) — the Google AdSense library may set third-party cookies:",
      "• Consent message: visitors in the European Economic Area (EEA), the UK and Switzerland see a consent message from Google's certified consent management platform (Funding Choices), which follows the IAB Transparency and Consent Framework (TCF) v2.3 with Google's Additional Consent specification. The message lists the ad technology partners your data may be shared with and offers three choices: Consent, Manage options, and Do not consent.",
      "• What consent does: the Google AdSense library is loaded only after you consent through that message. If you choose Do not consent, the library is not loaded at all. If no consent message applies to you, the library is not loaded either — it is never loaded without a consent signal. No ad units are displayed at present. Once advertising is enabled, third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this and other websites (see section 4).",
      "• Changing your choice: use the “Cookie settings” link in the footer of any page to re-open the consent message at any time. When it reappears it again offers all three choices: Do not consent, Consent, and Manage options.",
      "• Tools and local storage: several tools store your work (e.g. your in-progress resume, study progress) locally on your device — never on our servers.",
      "You can delete or block cookies at any time through your browser settings; the site remains usable, though some demo features rely on local storage to remember your work.",
    ],
  },
  {
    heading: "4. Advertising — Google AdSense",
    body: [
      "We use the Google AdSense library on this site, but only after consent as described in section 3; no ad units are displayed at present, and advertising will only appear if Google approves the site. If approved, Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to our site and/or other sites on the internet.",
      "Google uses the DoubleClick cookie (also known as the DART cookie). You may opt out of the use of the DoubleClick cookie for interest-based advertising by visiting Google's Ads Settings at https://www.google.com/settings/ads, or opt out of third-party vendors' use of cookies for interest-based advertising at https://www.aboutads.info/choices/.",
      "We do not control the ads shown or the cookies set by Google and its partners; their practices are governed by Google's own privacy policy at https://policies.google.com/privacy.",
      "Consent platform: consent is collected through Google's certified consent management platform (Funding Choices), which integrates with the IAB Transparency and Consent Framework (TCF) v2.3 and Google's Additional Consent specification, as required by Google's EU User Consent Policy for personalized ads to visitors in the EEA, the UK and Switzerland. The consent message lists the ad technology partners your data may be shared with, and consent records are retained by Google under its own policy. This privacy page itself never loads the AdSense library or the consent message tag.",
    ],
  },
  {
    heading: "5. How we use your information",
    body: [
      "Any information you send us is used only to: respond to your enquiry or request a quote; improve the content and performance of the website; and comply with legal obligations. We do not sell, rent or trade personal information.",
    ],
  },
  {
    heading: "6. Data sharing",
    body: [
      "We do not share personal information with third parties except: (a) our hosting and infrastructure providers, who process data only to operate the site; (b) Google and advertising partners as described in section 4, once ads are enabled; and (c) where required by law or a lawful court order.",
    ],
  },
  {
    heading: "7. Your rights",
    body: [
      "You may at any time ask us what personal information we hold about you, ask us to correct it, or ask us to delete it, by emailing astolixgen@gmail.com. We will respond within a reasonable time. Because our demos and library run locally in your browser, you can also delete that data yourself at any time by clearing your browser storage.",
    ],
  },
  {
    heading: "8. Children's privacy",
    body: [
      "This site is not directed at children under 13, and we do not knowingly collect personal information from children. If you believe a child has sent us personal information, contact us and we will delete it.",
    ],
  },
  {
    heading: "9. External links",
    body: [
      "Our pages link to external sites (e.g. YouTube, LinkedIn, GitHub). We are not responsible for the privacy practices of those sites; please review their policies. Site fonts are self-hosted (loaded from our own files at build time), so reading a page sends no request to Google Fonts.",
    ],
  },
  {
    heading: "10. Changes to this policy",
    body: [
      "We may update this policy from time to time. The current version will always be published at astolixgen.com/privacy with the revision date below. Continued use of the site after a change means you accept the updated policy.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Legal</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Privacy <span className="text-gradient">Policy</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              How {company.name} collects, uses and protects your information — in plain language.
              Last updated: 3 November 2026.
            </p>
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/privacy.jpg" alt="A padlock with a chain" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Lacz02 (CC BY-SA 4.0)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="space-y-6">
          {SECTIONS.map((s, i) => (
            <Reveal key={s.heading} delay={Math.min(i * 60, 240)}>
              <div className="card-border rounded-2xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-white">{s.heading}</h2>
                <div className="mt-3 space-y-3 text-[0.95rem] leading-relaxed text-slate-400">
                  {s.body.map((p, j) => (
                    <p key={j} className={p.startsWith("•") ? "pl-1" : ""}>
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
