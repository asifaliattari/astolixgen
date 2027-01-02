import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { EXP_CONFIG } from "@/components/career/dist-continuous";
import { ContinuousDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Exponential Distribution Calculator — Probabilities & Quantiles" },
  description: "Compute exponential probabilities and quantiles for any rate, with the curve and the memoryless property. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Exponential Distribution Calculator — Probabilities & Quantiles | AstolixGen",
    description: "Compute exponential probabilities and quantiles for any rate, with the curve and the memoryless property. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/exponential-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/exponential-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Exponential Distribution Calculator"
      lede="Find probabilities and quantiles for waiting times with a constant rate — with the curve drawn, tail areas shaded, and the memoryless property explained."
      related={[{ href: "/tools/weibull-distribution", label: "Weibull Distribution" }, { href: "/tools/poisson-distribution", label: "Poisson Distribution" }, { href: "/tools/distribution-fitting", label: "Distribution Fitting" }]}
    >
      <ContinuousDistTool config={EXP_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Waiting times with a constant rate</h2>
          <p className="mt-2">The exponential models the time until the next event when events happen at a steady rate — the time between phone calls, or the lifetime of a component that does not age. Its mean is 1 / rate, and the median is ln(2) / rate.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">The memoryless property</h2>
          <p className="mt-2">An exponential waiting time does not remember how long you have already waited: the chance of waiting another 10 minutes is the same whether you have waited 1 minute or 1 hour. It is the only continuous distribution with this property.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Real things usually age — a battery, a bearing, a person. When the failure rate rises or falls with age, the exponential is wrong and the Weibull (with shape ≠ 1) is the usual next step.</p>
        </div>
      </div>
      <ToolGuide slug="exponential-distribution" name="Exponential Distribution Calculator" />
    </ToolShell>
  );
}
