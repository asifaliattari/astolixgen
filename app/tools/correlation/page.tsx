import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Correlation } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Correlation Calculator — Pearson & Spearman",
  description: "Calculate Pearson's r and Spearman's rho for paired data, with interpretation and step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Correlation Calculator | Pearson & Spearman",
    description: "Calculate Pearson's r and Spearman's rho for paired data, with interpretation and step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/correlation",
  },
  alternates: { canonical: "https://astolixgen.com/tools/correlation" },
};

export default function Page() {
  return (
    <ToolShell
      title="Correlation Calculator"
      lede="How strongly do two variables move together? Get Pearson's r and Spearman's rho for your paired data, with the interpretation and the working shown."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/outliers", label: "Outliers Calculator" }]}
    >
      <Correlation />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Pearson or Spearman?</h2>
          <p className="mt-2">Pearson measures a straight-line relationship. Spearman ranks the data first, so it catches any steady (monotonic) relationship and is safer with curves or outliers.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Reading the number</h2>
          <p className="mt-2">r runs from −1 to +1. Near ±1 is a strong line; near 0 is no straight-line relationship. r² tells you what fraction of the variation is explained.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Correlation never proves causation — two variables can move together because both depend on a third factor. And r only sees straight lines: a perfect curve can score near zero.</p>
        </div>
      </div>
      <ToolGuide slug="correlation" name="Correlation Calculator" />
    </ToolShell>
  );
}
