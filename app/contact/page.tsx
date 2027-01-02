import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { company } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Contact | AstolixGen",
    description: "Contact AstolixGen — tell us what you want to automate or build. Phone, email and socials for Asif Ali in Karachi, Pakistan.",
    url: "https://astolixgen.com/contact",
  },
  twitter: {
    card: "summary",
    title: "Contact | AstolixGen",
    description: "Contact AstolixGen — tell us what you want to automate or build. Phone, email and socials for Asif Ali in Karachi, Pakistan.",
  },
  alternates: { canonical: "https://astolixgen.com/contact" },
  title: "Contact",
  description:
    "Contact AstolixGen — tell us what you want to automate or build. Phone, email and socials for Asif Ali in Karachi, Pakistan.",
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Contact</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {company.primaryCta}<span className="text-gradient">.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              Describe your project, timeline and goals. We respond to every serious inquiry —
              honestly, and usually within one business day.
            </p>
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/contact.jpg" alt="Karachi skyline in 2025" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Ktownboy103 (CC0)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Direct contact details */}
          <Reveal className="lg:col-span-2">
            <SectionHeading align="left" eyebrow="Reach us directly" title="Contact details" />
            <div className="mt-6 space-y-4">
              <ContactRow
                label="Phone / WhatsApp"
                value={company.phone}
                href={`tel:${company.phone.replace(/\s/g, "")}`}
              />
              <ContactRow
                label="WhatsApp (Taha Ahmed)"
                value="+1 (214) 896-8568"
                href="https://wa.me/12148968568"
              />
              <ContactRow label="Email" value={company.email} href={`mailto:${company.email}`} />
              <ContactRow label="Location" value={company.location} />
              <ContactRow
                label="USA office — Abdul Latif, Director of International Operations"
                value="26136 Veva Way, Calabasas, California 91302, USA"
              />
              <ContactRow
                label="Phone (USA office)"
                value="+1 (805) 424-2130"
                href="tel:+18054242130"
              />
            </div>
            <h3 className="mt-8 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Follow along
            </h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {[
                { label: "LinkedIn", href: company.socials.linkedin },
                { label: "GitHub", href: company.socials.github },
                { label: "YouTube", href: company.socials.youtube },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-accent/60 hover:text-white"
                >
                  {s.label}
                </a>
              ))}
            </div>
            <div className="card-border mt-8 rounded-2xl p-5">
              <p className="text-sm font-semibold text-white">Prefer a quick call?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                Message us on WhatsApp at {company.phone} with a one-line description of what you
                need — we&apos;ll take it from there.
              </p>
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={120} className="lg:col-span-3">
            <ContactForm />
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Note: sending the form opens your email app to deliver your message. If no email app
              is set up on your device, please use WhatsApp or phone instead — the details are on
              the left.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <SectionHeading
          eyebrow="The process"
          title="What happens after you write to us"
          description="No sales scripts and no obligation. Most people who contact us are owners or managers of small and mid-size teams who know a process is eating their week but aren't sure whether automation, AI or plain software is the right fix — that uncertainty is normal, and it's exactly what the first conversation is for."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "1",
              title: "We reply within one business day",
              text: "Every serious inquiry gets a personal reply — usually from Asif directly. If your project is outside what we do, we'll say so plainly and, where we can, point you to a better fit instead of wasting your time.",
            },
            {
              step: "2",
              title: "A short discovery call",
              text: "We map your current workflow, where the hours go, and what a win would look like. You'll get honest first impressions on the call: what we'd automate first, what we'd leave alone, and roughly what it would cost.",
            },
            {
              step: "3",
              title: "A written plan before any commitment",
              text: "If there's a fit, you receive a clear proposal — scope, screens or workflow diagrams, timeline and price — before any code is written. You can take that plan to another developer if you prefer; our code and documentation are always yours.",
            },
          ].map((s) => (
            <Reveal key={s.step}>
              <div className="card-border h-full rounded-2xl p-6">
                <p className="font-display text-3xl font-bold text-accent">{s.step}</p>
                <h3 className="mt-3 font-display text-lg font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10">
          <p className="mx-auto max-w-3xl text-center leading-relaxed text-slate-400">
            We work with schools bringing IT and AI education to their students, retailers and
            service businesses drowning in WhatsApp and spreadsheets, and teams who need a
            dashboard, a workflow or a complete product built properly. If you&apos;re not sure
            your idea fits, ask anyway — the first answer is free and honest.
          </p>
        </Reveal>
      </section>
    </>
  );
}

function ContactRow({ label, value, href }: { label: string; value: string; href?: string }) {
  const content = href ? (
    <a href={href} className="text-white transition-colors hover:text-accent">
      {value}
    </a>
  ) : (
    <span className="text-white">{value}</span>
  );
  return (
    <div className="card-border rounded-xl p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 break-all text-sm font-medium">{content}</p>
    </div>
  );
}
