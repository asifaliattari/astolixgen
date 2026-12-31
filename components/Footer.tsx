import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import { company, services, team } from "@/lib/data";

/** Site footer: sitemap, services, contact and socials. */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#04060b]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-6">
        {/* Brand */}
        <div>
          <p className="font-display text-lg font-bold text-white">
            Astolix<span className="text-gradient">Gen</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{company.tagline}.</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
            Using technology, AI, research and innovation to understand environmental challenges and build practical solutions.
          </p>
          <div className="mt-5 flex gap-3">
            <SocialLink href={company.socials.linkedin} label="LinkedIn" icon={<LinkedInIcon />} />
            <SocialLink href={company.socials.github} label="GitHub" icon={<GitHubIcon />} />
            <SocialLink href={company.socials.youtube} label="YouTube" icon={<YouTubeIcon />} />
          </div>
        </div>

        {/* Company */}
        <FooterCol
          title="Company"
          links={[
            { href: "/about", label: "About" },
            { href: "/tools", label: "Career Tools" },
            { href: "/daily-tools", label: "Daily Tools" },
            { href: "/resume-builder", label: "Resume by Country" },
            { href: "/projects", label: "Projects" },
            { href: "/marine-pollution", label: "Maritime Sea — Marine Pollution" },
            { href: "/learn/maritime-climate-awareness", label: "Maritime Climate Awareness — Book" },
            { href: "/blog", label: "Blog" },
            { href: "/editorial-policy", label: "Editorial Policy" },
            { href: "/disclaimer", label: "Disclaimer" },
            { href: "/contact", label: "Contact" },
          ]}
        />

        {/* Climate & Environment */}
        <FooterCol
          title="Climate & Environment"
          links={[
            { href: "/climate", label: "Learning Centre" },
            { href: "/blueguard", label: "BlueGuard AI" },
            { href: "/research", label: "Student Research" },
            { href: "/solutions", label: "Solutions & Innovation" },
            { href: "/climate/pakistan", label: "Pakistan Challenges" },
            { href: "/marine-pollution", label: "Marine Pollution" },
            { href: "/maritime-daily", label: "Maritime Daily" },
          ]}
        />

        {/* Services */}
        <FooterCol
          title="Services"
          links={services.map((s) => ({
            href: `/services/${s.slug}`,
            label: s.name,
          }))}
        />

        {/* Team */}
        <FooterCol
          title="Team"
          links={team.map((m) => ({
            href: `/team/${m.slug}`,
            label: m.name,
          }))}
        />

        {/* Contact */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">Contact</p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>
              <a href="tel:+923492223336" className="transition-colors hover:text-accent">
                +92 349 2223336
              </a>
            </li>
            <li>
              <a href="tel:+12148968568" className="transition-colors hover:text-accent">
                +1 (214) 896-8568
              </a>
            </li>
            <li>
              <a href="tel:+18054242130" className="transition-colors hover:text-accent">
                +1 (805) 424-2130
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className="break-all transition-colors hover:text-accent">
                {company.email}
              </a>
            </li>
            <li className="text-slate-500">{company.location}</li>
            <li className="text-slate-500">
              US office: 26136 Veva Way, Calabasas, California 91302, USA
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-600 sm:flex-row sm:px-6">
          <p>© {year} {company.name}. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-accent">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-accent">
              Terms of Service
            </Link>
            <Link href="/editorial-policy" className="transition-colors hover:text-accent">
              Editorial Policy
            </Link>
            <Link href="/disclaimer" className="transition-colors hover:text-accent">
              Disclaimer
            </Link>
            <CookieSettingsLink />
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-slate-400 transition-colors hover:text-accent">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-all hover:border-accent/50 hover:text-accent"
    >
      {icon}
    </a>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}
