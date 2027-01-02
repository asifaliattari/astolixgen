import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { NORMAL_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Normal Distribution Calculator — Probabilities, z-Scores & Quantiles" },
  description: "Find normal probabilities, z-scores and quantiles from your own mean and standard deviation, with the bell curve and shaded tails. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Normal Distribution Calculator — Probabilities, z-Scores & Quantiles | AstolixGen",
    description: "Find normal probabilities, z-scores and quantiles from your own mean and standard deviation, with the bell curve and shaded tails. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/normal-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/normal-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Normal Distribution Calculator"
      lede="Enter a mean and standard deviation, then find probabilities, z-scores and quantiles — with the bell curve drawn and the tail areas shaded."
      related={[{ href: "/tools/z-table", label: "Z Table" }, { href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/standard-deviation", label: "Standard Deviation" }]}
    >
      <ContinuousDistTool config={NORMAL_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the normal distribution is</h2>
          <p className="mt-2">The bell curve describes data that piles up around a centre and tapers away symmetrically — heights, test scores, measurement errors. It is fixed by two numbers: the mean μ, where the centre sits, and the standard deviation σ, how wide the bell is.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why z-scores matter</h2>
          <p className="mt-2">A z-score is a value measured in standard deviations from the mean: z = (x − μ) / σ. Once a value is a z-score, any normal distribution can be read from the same standard normal table — that is why one table serves every bell curve.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Real data is rarely exactly normal. Skewed data, hard limits (a score that cannot pass 100) or heavy tails will break the bell curve's predictions — always check the shape of your data first, for example with a histogram.</p>
        </div>
      </div>
      <ToolGuide slug="normal-distribution" name="Normal Distribution Calculator" />
    </ToolShell>
  );
}
