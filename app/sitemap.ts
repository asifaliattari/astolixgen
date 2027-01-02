import type { MetadataRoute } from "next";
import { SITE_URL, services, projects, posts, team } from "@/lib/data";
import { TOOLS } from "@/lib/career-tools";
import { DAILY_TOOLS } from "@/lib/daily-tools";
import { COUNTRIES, ROLE_PAGES, SHORT_RESUME_GUIDES } from "@/lib/career";
import books from "@/lib/books.json";
import { allClimateTopics } from "@/lib/climate-topics";

/** Static sitemap: all routes are statically generated. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/about", "/services", "/projects", "/impact", "/marine-pollution", "/maritime-daily", "/learn", "/blog", "/contact", "/privacy", "/terms", "/tools", "/resume-builder", "/daily-tools", "/editorial-policy", "/disclaimer", "/researchhub", "/climate", "/blueguard", "/research", "/solutions", "/hbchs-water"];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${SITE_URL}/services/${s.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const postRoutes = posts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.updated ?? p.date),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // NOTE (2026-11-15, T-05): these routes carry NO lastModified. The
  // previous hard-coded stamps (2026-11-01 / 2026-10-24) were bulk
  // audit dates, not real change dates — no per-item date exists in the
  // source data (lib/data.ts, lib/books.json, lib/career-tools.ts,
  // lib/daily-tools.ts, lib/career.ts have no date fields), so inventing
  // one would be fabrication. Only blog posts carry a real date
  // (p.updated ?? p.date) and keep lastModified.
  const teamRoutes = team.map((m) => ({
    url: `${SITE_URL}/team/${m.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  const bookRoutes = books.map((b) => ({
    url: `${SITE_URL}/learn/${b.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  const climateRoutes = allClimateTopics.map((t) => ({
    url: `${SITE_URL}/climate/${t.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const demoRoutes = [
    "ai-solutions",
    "ai-automation-agents",
    "software-web-development",
    "data-analytics",
    "iot-solutions",
    "ai-creative-studio",
    "ai-education-training",
  ].map((slug) => ({
    url: `${SITE_URL}/demos/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const dailyToolRoutes = DAILY_TOOLS.map((t) => ({
    url: `${SITE_URL}/daily-tools/${t.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const toolRoutes = TOOLS.map((t) => ({
    url: `${SITE_URL}/tools/${t.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const careerRoutes = [...COUNTRIES, ...ROLE_PAGES].filter((c) => !SHORT_RESUME_GUIDES.has(c.slug)).map((c) => ({
    url: `${SITE_URL}/resume-builder/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...entries, ...climateRoutes, ...serviceRoutes, ...projectRoutes, ...postRoutes, ...teamRoutes, ...bookRoutes, ...demoRoutes, ...toolRoutes, ...dailyToolRoutes, ...careerRoutes];
}
