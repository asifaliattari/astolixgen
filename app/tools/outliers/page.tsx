import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Outliers } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Outliers Calculator — Tukey Fences & Z-Scores",
  description: "Find outliers with Tukey's fences (boxplot rule) and Z-scores, with every value's Z-score listed. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Outliers Calculator | Tukey Fences & Z-Scores",
    description: "Find outliers with Tukey's fences (boxplot rule) and Z-scores, with every value's Z-score listed. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/outliers",
  },
  alternates: { canonical: "https://astolixgen.com/tools/outliers" },
};

export default function Page() {
  return (
    <ToolShell
      title="Outliers Calculator"
      lede="Which values in your data do not belong? Tukey's fences and Z-scores flag them, and every value's Z-score is listed so you can judge for yourself."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/percentile", label: "Percentile Calculator" }]}
    >
      <Outliers />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Tukey's fences</h2>
          <p className="mt-2">Values below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR are flagged. The fences use quartiles, so a few wild values cannot move them much.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Z-scores</h2>
          <p className="mt-2">z = (x − x̄) / s measures distance from the mean in standard deviations. |z| ≥ 2 is unusual; |z| ≥ 3 is a strong outlier signal.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">An outlier is not automatically a mistake — it may carry real information. Investigate it before deleting it, and say in your assignment what you did with it.</p>
        </div>
      </div>
      <ToolGuide slug="outliers" name="Outliers Calculator" />
    </ToolShell>
  );
}
