"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavLink = { href: string; label: string; children?: { href: string; label: string }[] };

const links: NavLink[] = [
  { href: "/", label: "Home" },
  {
    href: "/climate",
    label: "Climate & Environment",
    children: [
      { href: "/climate", label: "Learning Centre" },
      { href: "/climate/science", label: "Climate Science" },
      { href: "/climate/oceans", label: "Oceans & Marine Environment" },
      { href: "/climate/land", label: "Land, Forests & Biodiversity" },
      { href: "/climate/water", label: "Water & Freshwater" },
      { href: "/climate/energy", label: "Energy & Sustainability" },
      { href: "/climate/adaptation", label: "Adaptation & Resilience" },
      { href: "/climate/pakistan", label: "Pakistan & Local Challenges" },
    ],
  },
  { href: "/blueguard", label: "BlueGuard AI" },
  {
    href: "/research",
    label: "Student Research",
    children: [
      { href: "/research", label: "Research Ideas & Areas" },
      { href: "/researchhub", label: "Shery ResearchHub AI" },
    ],
  },
  { href: "/solutions", label: "Solutions & Innovation" },
  { href: "/blog", label: "Climate Updates" },
  { href: "/about", label: "About" },
  {
    href: "/services",
    label: "More",
    children: [
      { href: "/services", label: "Services" },
      { href: "/projects", label: "Projects" },
      { href: "/impact", label: "Impact" },
      { href: "/tools", label: "Career Tools" },
      { href: "/daily-tools", label: "Daily Tools" },
      { href: "/hbchs-water", label: "HBCHS Water Schedule" },
      { href: "/learn", label: "Learning Library" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    href: "/marine-pollution",
    label: "Maritime Sea",
    children: [
      { href: "/marine-pollution", label: "Marine Pollution" },
      { href: "/maritime-daily", label: "Maritime Daily" },
      { href: "/learn/maritime-climate-awareness", label: "Maritime Climate Awareness — Book" },
      { href: "/blog/watching-the-sea-marine-pollution-monitoring", label: "Watching the Sea — Blog" },
    ],
  },
  {
    href: "/demos/software-web-development",
    label: "Demos",
    children: [
      { href: "/demos/ai-solutions", label: "AI Solutions" },
      { href: "/demos/ai-automation-agents", label: "AI Automation Agents" },
      { href: "/demos/software-web-development", label: "Software & Web Development" },
      { href: "/demos/data-analytics", label: "Data Analytics" },
      { href: "/demos/iot-solutions", label: "IoT Solutions" },
      { href: "/demos/ai-creative-studio", label: "AI Creative Studio" },
      { href: "/demos/ai-education-training", label: "AI Education & Training" },
    ],
  },
  {
    href: "/karachi-homes",
    label: "Misc",
    children: [{ href: "/karachi-homes", label: "Karachi Homes Map (demo)" }],
  },
];

/** Sticky navbar with blur backdrop and a mobile slide-down menu. */
export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  // Which dropdown group is open in the mobile menu (one at a time).
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const isGroupActive = (l: NavLink) =>
    isActive(l.href) || (l.children ?? []).some((c) => isActive(c.href));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-ink/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 xl:max-w-[1440px]">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/logo-128.png"
            alt="AstolixGen logo"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg"
            priority
          />
          <span className="whitespace-nowrap font-display text-lg font-bold tracking-tight text-white">
            Astolix<span className="text-gradient">Gen</span>
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-2 xl:flex xl:text-[13px] 2xl:text-sm">
          {links.filter((l) => l.href !== "/learn" && l.href !== "/contact").map((l) =>
            l.children ? (
              <li key={l.href} className="group relative [&:nth-last-child(-n+4)>ul]:left-auto [&:nth-last-child(-n+4)>ul]:right-0">
                <Link
                  href={l.href}
                  aria-haspopup="true"
                  className={`flex items-center gap-1 whitespace-nowrap transition-colors ${
                    isGroupActive(l)
                      ? "text-white"
                      : "text-slate-400 hover:text-accent"
                  }`}
                >
                  {l.label}
                  <span aria-hidden="true" className="text-xs">▾</span>
                </Link>
                <ul className="invisible absolute left-0 top-full z-50 w-72 translate-y-1 rounded-xl border border-white/10 bg-[#0a0f1e] p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  {l.children.map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                          isActive(c.href)
                            ? "bg-white/5 text-white"
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`whitespace-nowrap transition-colors ${
                    isActive(l.href)
                      ? "text-white"
                      : "text-slate-400 hover:text-accent"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            )
          )}
          <li className="shrink-0">
            <Link
              href="/contact"
              className="whitespace-nowrap rounded-lg bg-gradient-to-r from-accent to-viol px-3 py-2 font-semibold text-ink transition-opacity hover:opacity-90"
            >
              Get in touch
            </Link>
          </li>
        </ul>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/5 xl:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 bg-ink/95 backdrop-blur-md xl:hidden">
          <ul className="space-y-1 px-4 py-4">
            {links.map((l) =>
              l.children ? (
                <li key={l.href}>
                  <button
                    type="button"
                    onClick={() => setOpenGroup((g) => (g === l.label ? null : l.label))}
                    aria-expanded={openGroup === l.label}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isGroupActive(l)
                        ? "bg-white/5 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {l.label}
                    <span aria-hidden="true" className="text-xs">{openGroup === l.label ? "▴" : "▾"}</span>
                  </button>
                  {openGroup === l.label && (
                    <ul className="ml-3 mt-1 space-y-1 border-l border-white/10 pl-3">
                      {l.children.map((c) => (
                        <li key={c.href}>
                          <Link
                            href={c.href}
                            className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                              isActive(c.href)
                                ? "bg-white/5 text-white"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isActive(l.href)
                        ? "bg-white/5 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
