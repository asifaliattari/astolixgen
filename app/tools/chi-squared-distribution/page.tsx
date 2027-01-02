import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { CHISQ_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Chi-Squared Distribution Calculator — Probabilities & Quantiles" },
  description: "Compute chi-squared probabilities and critical values for any degrees of freedom, with the curve and shaded tails. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Chi-Squared Distribution Calculator — Probabilities & Quantiles | AstolixGen",
    description: "Compute chi-squared probabilities and critical values for any degrees of freedom, with the curve and shaded tails. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/chi-squared-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/chi-squared-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Chi-Squared Distribution Calculator"
      lede="Find probabilities and quantiles for the chi-squared distribution by degrees of freedom — with the skewed curve drawn and tail areas shaded."
      related={[{ href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/t-distribution", label: "t Distribution" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }]}
    >
      <ContinuousDistTool config={CHISQ_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Where chi-squared comes from</h2>
          <p className="mt-2">Add up the squares of several independent standard normal values and the total follows a chi-squared distribution. Its degrees of freedom are the number of values you squared — which is why it shows up in tests about variances and counts.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Its shape</h2>
          <p className="mt-2">Chi-squared lives only on positive numbers and is skewed to the right. With few degrees of freedom the skew is strong; as the degrees of freedom grow, the curve becomes more symmetric and starts to look normal.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Chi-squared tests are usually one-sided — large values are the surprising ones. The classic goodness-of-fit and independence tests need expected counts of at least 5 in most cells, or the p-value is unreliable.</p>
        </div>
      </div>
      <ToolGuide slug="chi-squared-distribution" name="Chi-Squared Distribution Calculator" />
    </ToolShell>
  );
}
