import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { company } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Terms of Service | AstolixGen",
    description: "Terms of Service of AstolixGen (astolixgen.com) — the rules for using our website, demos, learning library and services.",
    url: "https://astolixgen.com/terms",
  },
  twitter: {
    card: "summary",
    title: "Terms of Service | AstolixGen",
    description: "Terms of Service of AstolixGen (astolixgen.com) — the rules for using our website, demos, learning library and services.",
  },
  alternates: { canonical: "https://astolixgen.com/terms" },
  title: "Terms of Service",
  description:
    "Terms of Service of AstolixGen (astolixgen.com) — the rules for using our website, demos, learning library and services.",
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "1. Agreement",
    body: [
      `These Terms of Service ("Terms") govern your use of astolixgen.com and the services, demos and content provided by ${company.name} ("AstolixGen", "we", "us"), based in ${company.location}.`,
      "By using this website you agree to these Terms. If you do not agree, please do not use the site.",
    ],
  },
  {
    heading: "2. What we provide",
    body: [
      "AstolixGen provides: (a) information about our services in AI solutions, automation & agents, software & web development, data & analytics, IoT, creative studio work and training; (b) free interactive demos that run in your browser; (c) a free learning library of AI and technology books; and (d) paid client engagements under separate written agreements.",
      "Paid projects are always scoped, quoted and agreed in writing before work begins — a website enquiry or demo session is never a contract by itself.",
    ],
  },
  {
    heading: "3. Acceptable use",
    body: [
      "You agree not to: misuse the site or its demos; attempt to disrupt, overload or gain unauthorised access to the site or its hosting infrastructure; scrape or bulk-copy the learning library for redistribution; or use any content on the site in a way that infringes the rights of others or breaks the law.",
    ],
  },
  {
    heading: "4. Intellectual property",
    body: [
      "All text, design, code, demos and learning materials on this site are the property of AstolixGen or its licensors and are protected by copyright and other intellectual-property laws.",
      "You may read, share links to, and use the demos and learning library for personal, non-commercial learning. You may not republish, resell or redistribute substantial parts of the site's content without our written permission. Client work is delivered under the licence terms agreed in the project contract — typically, you own what you paid us to build.",
    ],
  },
  {
    heading: "5. Demos and learning content — no warranty",
    body: [
      "The interactive demos are simplified illustrations of our capabilities and run entirely in your browser; their outputs are approximate and must not be relied on for business, medical, legal or safety-critical decisions. Learning-library content is provided for education and may become outdated; always verify important facts from primary sources.",
      "The site and all its content are provided \"as is\", without warranties of any kind, express or implied.",
    ],
  },
  {
    heading: "6. Third-party services and advertising",
    body: [
      "The site may display advertising served by Google AdSense and may link to third-party sites and embeds (e.g. YouTube videos). We are not responsible for third-party content, products, or their privacy practices. Our advertising and cookie practices are described in our Privacy Policy.",
    ],
  },
  {
    heading: "7. Limitation of liability",
    body: [
      "To the maximum extent permitted by law, AstolixGen is not liable for any indirect, incidental, consequential or special damages arising from your use of the site, its demos or its content. Our total liability for any claim relating to the website itself is limited to the amount, if any, you paid us for use of the website (the demos and library are free).",
      "Nothing in these Terms limits liability that cannot be limited under applicable law.",
    ],
  },
  {
    heading: "8. Indemnity",
    body: [
      "You agree to indemnify and hold AstolixGen harmless from claims arising from your misuse of the site or your breach of these Terms.",
    ],
  },
  {
    heading: "9. Changes to the site and these Terms",
    body: [
      "We may modify or discontinue any part of the site at any time, and we may update these Terms. The current version is always published at astolixgen.com/terms with the revision date below; continued use of the site after a change constitutes acceptance.",
    ],
  },
  {
    heading: "10. Governing law and contact",
    body: [
      "These Terms are governed by the laws of Pakistan. Any dispute will first be addressed through good-faith discussion; failing that, the courts of Karachi, Pakistan have jurisdiction.",
      `Questions about these Terms: ${company.email} or ${company.phone}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Legal</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Terms of <span className="text-gradient">Service</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              The ground rules for using {company.name}&apos;s website, demos and learning library.
              Last updated: 12 October 2026.
            </p>
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/terms.jpg" alt="A legal contract being signed" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Wingtsungeeks (CC BY 2.0)</figcaption>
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
                    <p key={j}>{p}</p>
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
