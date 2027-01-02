import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { T_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "t Distribution Calculator — Probabilities & Quantiles by Degrees of Freedom" },
  description: "Compute t-distribution probabilities and critical values for any degrees of freedom, with the curve compared against the standard normal. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "t Distribution Calculator — Probabilities & Quantiles by Degrees of Freedom | AstolixGen",
    description: "Compute t-distribution probabilities and critical values for any degrees of freedom, with the curve compared against the standard normal. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/t-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/t-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="t Distribution Calculator"
      lede="Find probabilities and quantiles for Student's t distribution by degrees of freedom — with the curve drawn next to the standard normal for comparison."
      related={[{ href: "/tools/t-table", label: "t Table" }, { href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/normal-distribution", label: "Normal Distribution" }]}
    >
      <ContinuousDistTool config={T_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why the t distribution exists</h2>
          <p className="mt-2">When you estimate a population mean from a small sample, you also have to estimate the standard deviation — and that extra uncertainty makes the curve wider and heavier-tailed than the normal. The t distribution accounts for it, and the degrees of freedom say how much.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Degrees of freedom</h2>
          <p className="mt-2">With 1 degree of freedom the curve is extremely heavy-tailed; by 30 it is close to the normal, and as the degrees of freedom grow it becomes the normal. That is why the 95% critical value falls from 12.71 at df = 1 to 1.96 as df grows large.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The t distribution assumes your data comes from a roughly normal population. With strongly skewed data or outliers, a small-sample t result can mislead — check the shape first, and remember the t here is for a mean, not for every test.</p>
        </div>
      </div>
      <ToolGuide slug="t-distribution" name="t Distribution Calculator" />
    </ToolShell>
  );
}
