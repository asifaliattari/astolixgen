import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { F_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "F Distribution Calculator — Probabilities & Quantiles" },
  description: "Compute F-distribution probabilities and critical values for any degrees of freedom, with the curve and shaded tails. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "F Distribution Calculator — Probabilities & Quantiles | AstolixGen",
    description: "Compute F-distribution probabilities and critical values for any degrees of freedom, with the curve and shaded tails. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/f-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/f-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="F Distribution Calculator"
      lede="Find probabilities and quantiles for the F distribution by numerator and denominator degrees of freedom — with the curve drawn and tail areas shaded."
      related={[{ href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/chi-squared-distribution", label: "Chi-Squared Distribution" }, { href: "/tools/t-distribution", label: "t Distribution" }]}
    >
      <ContinuousDistTool config={F_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Where the F distribution comes from</h2>
          <p className="mt-2">The F distribution is the ratio of two independent chi-squared values, each divided by its degrees of freedom. That is exactly the ratio of two sample variances — which is why it is the distribution behind ANOVA and tests comparing variances.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Two degrees of freedom</h2>
          <p className="mt-2">An F value needs a numerator df and a denominator df, and swapping them changes the distribution. The curve lives on positive numbers, is skewed right, and flattens out as both degrees of freedom grow.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">F tests assume the data in each group is roughly normal and the variances are comparable. They are sensitive to outliers and to unequal group sizes, and a significant F in ANOVA only says the groups differ somewhere — not which ones.</p>
        </div>
      </div>
      <ToolGuide slug="f-distribution" name="F Distribution Calculator" />
    </ToolShell>
  );
}
