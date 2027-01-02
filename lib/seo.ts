import type { Metadata } from "next";

/** Default image for link previews (public/og-default.png, made from the site logo). */
export const OG_IMAGES = [
  { url: "/og-default.png", width: 1200, height: 630, alt: "AstolixGen: climate, oceans and AI" },
];

const BRAND_SUFFIX = " | AstolixGen";

/** Adds the brand only when the whole title still fits in a search result. */
export function pageTitle(title: string): NonNullable<Metadata["title"]> {
  return title.length + BRAND_SUFFIX.length <= 65 ? title : { absolute: title };
}

/** Shortens a description to whole sentences, or to a whole word when the first sentence is long. */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "));
  if (end >= 70) return head.slice(0, end + 1);
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "")}…`;
}
