import { team } from "./data";
import type { BlogPost } from "./posts";

/**
 * Author assignment for blog posts (AdSense quality pass, 16 Dec 2026).
 * Kept in this separate file so the post data files stay under the
 * 98,304-byte deploy cap.
 *
 * Assignment logic (by topic, using each member's real role):
 * - Marine pollution, maritime, Karachi coast, climate policy: Asif Ali
 *   (Founder & CEO; 22+ years IT/technical operations incl. Pakistan Navy;
 *   leads the marine/climate work).
 * - Climate-science explainers and research news: Sharmeen Asif
 *   (co-founder; MS Artificial Intelligence, Bahria University Karachi).
 * - AI / software / security news: Taha Ahmed (co-founder, AI creative tech).
 * - Scam awareness / people & work topics: Ishtiaq Khan (co-founder, HR Manager).
 * - Gulf/UAE and international-operations angles: Abdul Latif
 *   (Co-Founder & Director of International Operations).
 * - Youth / everyday AI-use topics: Muhammad Arib (GenZ Leader, tool promoter).
 * Anything unmapped falls back to Asif Ali.
 */
export const POST_AUTHORS: Record<string, string> = {
  "california-oil-spill-sensitivity-maps-karachi": "asif-ali",
  "tasman-spirit-oil-spill-karachi-2003": "asif-ali",
  "indus-delta-mangroves-living-sea-wall": "asif-ali",
  "pakistan-first-astronaut-zeeshan-ali-tiangong": "sharmeen-asif",
  "climate-change-pakistan-heat-floods": "asif-ali",
  "cop31-collapse-no-deal-antalya-2026": "asif-ali",
  "2026-climate-warning-ocean-heat-rising-seas-adaptation": "sharmeen-asif",
  "why-satellite-maps-often-show-potential-oil-slicks-german-bight": "asif-ali",
  "foreign-job-trap-scam-compounds": "ishtiaq-khan",
  "scam-call-centres-vs-real-call-centres": "ishtiaq-khan",
  "maritime-daily-2026-11-01-ocean-acidification-planetary-boundary": "asif-ali",
  "maritime-daily-2026-10-31-antarctic-freshwater-engine": "sharmeen-asif",
  "uae-oil-slick-gem-no-2-satellite-cleanup": "asif-ali",
  "maritime-daily-2026-10-30-shipping-co2-fell": "asif-ali",
  "colombia-garbage-flood-river-to-sea": "asif-ali",
  "how-to-reduce-oil-slick-pollution-cleanup-methods": "asif-ali",
  "maritime-daily-2026-10-29-cop31-blue-cop-ocean": "asif-ali",
  "chatgpt-wrong-math-verify-ai-answers": "muhammad-arib",
  "maritime-daily-2026-10-28-arctic-sea-ice-minimum": "sharmeen-asif",
  "maritime-daily-2026-10-27-marine-heatwaves-ocean-heat-records": "asif-ali",
  "uae-tanker-oil-spill-beaches-closed": "abdul-latif",
  "maritime-daily-2026-10-26-who-is-working-maritime-climate-action": "asif-ali",
  "openai-frontier-models-offline-training-agent-safety": "taha-siddiqui",
  "uae-oil-slick-sea-monitoring-satellites": "abdul-latif",
  "ai-found-flaw-most-of-web-php-patch-race": "taha-siddiqui",
  "ai-giving-teachers-time-back": "sharmeen-asif",
  "ai-iot-monitoring-physical-world": "asif-ali",
  "automate-first-ai-second": "taha-siddiqui",
  "building-lingualens-floating-translator": "taha-siddiqui",
  "pakistan-ai-moment-seoul-summit": "asif-ali",
  "spreadsheets-to-dashboards": "asif-ali",
  "watching-the-sea-marine-pollution-monitoring": "asif-ali",
};

/** Short expertise line per author, drawn from their real team-page bio. */
export const AUTHOR_EXPERTISE: Record<string, string> = {
  "asif-ali":
    "Writes on marine pollution, satellite monitoring and Pakistan's coast, drawing on 22+ years in IT and technical operations including Pakistan Navy service.",
  "taha-siddiqui":
    "Writes on AI tools and creative technology, and leads how AstolixGen documents and explains its work.",
  "sharmeen-asif":
    "Writes research-led explainers on climate science and AI, grounded in her MS Artificial Intelligence studies at Bahria University, Karachi.",
  "ishtiaq-khan":
    "Writes on people, work and scam awareness, and looks after the team behind AstolixGen's technology.",
  "abdul-latif":
    "Writes on international operations and Gulf-region developments, with about 30 years of business and BPO experience.",
  "muhammad-arib":
    "Writes practical, youth-focused guides to using AI tools well — and checking their answers.",
};

export interface Author {
  slug: string;
  name: string;
  role: string;
  initials: string;
  photo?: string;
  expertise: string;
  profileUrl: string;
}

export function authorBySlug(slug: string): Author {
  const member = team.find((m) => m.slug === slug) ?? team[0];
  return {
    slug: member.slug,
    name: member.name,
    role: member.role,
    initials: member.initials,
    photo: "photo" in member ? member.photo : undefined,
    expertise: AUTHOR_EXPERTISE[member.slug] ?? "",
    profileUrl: `/team/${member.slug}`,
  };
}

export function authorForPost(post: Pick<BlogPost, "slug">): Author {
  return authorBySlug(POST_AUTHORS[post.slug] ?? "asif-ali");
}

export function postsByAuthor<T extends Pick<BlogPost, "slug">>(
  allPosts: T[],
  authorSlug: string
): T[] {
  return allPosts.filter((p) => (POST_AUTHORS[p.slug] ?? "asif-ali") === authorSlug);
}
