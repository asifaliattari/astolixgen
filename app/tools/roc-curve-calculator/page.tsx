import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { RocCurveCalculator } from "@/components/career/charts-sets";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free ROC Curve Calculator — AUC, Threshold & Youden's Index" },
  description: "Draw an ROC curve from your own scores and labels: AUC, optimal threshold, step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free ROC Curve Calculator — AUC, Threshold & Youden's Index | AstolixGen",
    description: "Draw an ROC curve from your own scores and labels: AUC, optimal threshold, step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/roc-curve-calculator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/roc-curve-calculator" },
};

export default function Page() {
  return (
    <ToolShell
      title="ROC Curve Calculator"
      lede="Paste classifier scores with true labels and get the ROC curve, the AUC by the trapezoidal rule, and the best threshold by Youden's index."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <RocCurveCalculator />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the curve is</h2>
          <p className="mt-2">Each point is one threshold: everything scoring at or above it is called positive. As the threshold drops, you catch more true positives — and more false alarms. The curve traces that trade-off.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">What AUC means</h2>
          <p className="mt-2">AUC is the chance that a random positive case scores higher than a random negative one. 1.0 is perfect, 0.5 is guessing, and below 0.5 means the scores run backwards.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">AUC summarises the whole curve into one number, so two very different curves can share an AUC. If false alarms cost more than misses (or the reverse), pick the threshold for your costs, not just the Youden point.</p>
        </div>
      </div>
      <ToolGuide slug="roc-curve-calculator" name="ROC Curve Calculator" />
    </ToolShell>
  );
}
