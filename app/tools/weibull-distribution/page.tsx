import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { WEIBULL_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Weibull Distribution Calculator — Probabilities & Quantiles" },
  description: "Compute Weibull probabilities and quantiles for any shape and scale, with the curve and shaded tails. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Weibull Distribution Calculator — Probabilities & Quantiles | AstolixGen",
    description: "Compute Weibull probabilities and quantiles for any shape and scale, with the curve and shaded tails. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/weibull-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/weibull-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Weibull Distribution Calculator"
      lede="Find probabilities and quantiles for the Weibull distribution by shape and scale — with the curve drawn and tail areas shaded."
      related={[{ href: "/tools/exponential-distribution", label: "Exponential Distribution" }, { href: "/tools/normal-distribution", label: "Normal Distribution" }, { href: "/tools/distribution-fitting", label: "Distribution Fitting" }]}
    >
      <ContinuousDistTool config={WEIBULL_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the shape parameter does</h2>
          <p className="mt-2">The Weibull is the workhorse of reliability analysis. A shape below 1 means failures slow down with time (early failures), a shape of 1 is the exponential — a constant failure rate — and a shape above 1 means failures speed up as things wear out.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Scale and the 63.2% rule</h2>
          <p className="mt-2">At x equal to the scale parameter, the CDF is 1 − 1/e ≈ 0.6321 — about 63.2% of items have failed by then, whatever the shape. That makes the scale easy to interpret as a characteristic lifetime.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The Weibull assumes a single failure mode with a smooth hazard. A product with two different failure mechanisms — early defects plus late wear-out — needs a mixture or a different model, not one Weibull.</p>
        </div>
      </div>
      <ToolGuide slug="weibull-distribution" name="Weibull Distribution Calculator" />
    </ToolShell>
  );
}
