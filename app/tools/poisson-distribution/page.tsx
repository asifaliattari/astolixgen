import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { POISSON_CONFIG } from "@/components/career/dist-discrete";
import { DiscreteDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Poisson Distribution Calculator — Probabilities for Rare Events" },
  description: "Compute Poisson probabilities P(X = k) and cumulative probabilities for any rate λ, with the PMF chart. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Poisson Distribution Calculator — Probabilities for Rare Events | AstolixGen",
    description: "Compute Poisson probabilities P(X = k) and cumulative probabilities for any rate λ, with the PMF chart. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/poisson-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/poisson-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Poisson Distribution Calculator"
      lede="Find exact and cumulative probabilities for the number of events in a fixed interval — with the probability mass chart and the mean λ."
      related={[{ href: "/tools/binomial-distribution", label: "Binomial Distribution" }, { href: "/tools/exponential-distribution", label: "Exponential Distribution" }, { href: "/tools/probability", label: "Probability Calculator" }]}
    >
      <DiscreteDistTool config={POISSON_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When the Poisson applies</h2>
          <p className="mt-2">Use it to count events in a fixed interval of time, space or volume when events happen one at a time, independently, at a steady average rate — calls per hour, typos per page, accidents per week.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">One number does everything</h2>
          <p className="mt-2">The Poisson has a single parameter, λ, which is both the mean and the variance. That makes it simple — and easy to check: if your counts vary much more than their mean, the Poisson is the wrong model and the data is overdispersed.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The Poisson assumes a constant rate and independence. If events cluster (a rush hour, a faulty batch) or the rate drifts, the model underestimates how variable the counts really are.</p>
        </div>
      </div>
      <ToolGuide slug="poisson-distribution" name="Poisson Distribution Calculator" />
    </ToolShell>
  );
}
