import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { DistributionsHub } from "@/components/career/dist-pvalue";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Distributions Calculator — Normal, Binomial, t, Chi-Squared, F, Poisson & More" },
  description: "One hub for all eight distributions: normal, binomial, t, chi-squared, F, Poisson, Weibull and exponential — probabilities, quantiles and curves. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Distributions Calculator — Normal, Binomial, t, Chi-Squared, F, Poisson & More | AstolixGen",
    description: "One hub for all eight distributions: normal, binomial, t, chi-squared, F, Poisson, Weibull and exponential — probabilities, quantiles and curves. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/distributions",
  },
  alternates: { canonical: "https://astolixgen.com/tools/distributions" },
};

export default function Page() {
  return (
    <ToolShell
      title="Distributions Calculator"
      lede="Pick any distribution from the dropdown and compute probabilities and quantiles — with the curve, shaded tails and links to each dedicated calculator."
      related={[{ href: "/tools/normal-distribution", label: "Normal Distribution" }, { href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/distribution-fitting", label: "Distribution Fitting" }]}
    >
      <DistributionsHub />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">One hub, eight distributions</h2>
          <p className="mt-2">Choose a distribution from the dropdown and the same calculator interface computes its probabilities and quantiles. Each distribution also has its own dedicated page, linked below the dropdown, with a fuller explanation.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to choose</h2>
          <p className="mt-2">Counts of successes in fixed trials: binomial. Counts of events in an interval: Poisson. Waiting times: exponential, or Weibull when the rate changes with age. Sample means with a small sample: t. Variances and counts: chi-squared and F.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">A calculator cannot choose the distribution for you. Check the assumptions — independence, constant rates, roughly normal data where it matters — before trusting a probability, and use the Distribution Fitting tool to compare candidates against your own data.</p>
        </div>
      </div>
      <ToolGuide slug="distributions" name="Distributions Calculator" />
    </ToolShell>
  );
}
