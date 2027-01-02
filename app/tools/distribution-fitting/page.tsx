import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { DistributionFitting } from "@/components/career/dist-fitting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Distribution Fitting — Fit Data to Normal, Exponential, Poisson & Lognormal" },
  description: "Fit your data to normal, exponential, Poisson and lognormal distributions by maximum likelihood, ranked by AIC and BIC with a KS goodness-of-fit test. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Distribution Fitting — Fit Data to Normal, Exponential, Poisson & Lognormal | AstolixGen",
    description: "Fit your data to normal, exponential, Poisson and lognormal distributions by maximum likelihood, ranked by AIC and BIC with a KS goodness-of-fit test. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/distribution-fitting",
  },
  alternates: { canonical: "https://astolixgen.com/tools/distribution-fitting" },
};

export default function Page() {
  return (
    <ToolShell
      title="Distribution Fitting"
      lede="Paste your data and see which distribution fits it best — maximum likelihood fits ranked by AIC and BIC, with a Kolmogorov–Smirnov goodness-of-fit result."
      related={[{ href: "/tools/distributions", label: "Distributions Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }]}
    >
      <DistributionFitting />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What fitting does</h2>
          <p className="mt-2">For each candidate distribution, maximum likelihood finds the parameters that make your data most probable — the sample mean and standard deviation for the normal, the sample mean for the Poisson, and so on. AIC and BIC then rank the candidates, penalising extra parameters.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to read the result</h2>
          <p className="mt-2">The lowest AIC wins, but a difference under about 2 means two candidates fit almost equally well. The Kolmogorov–Smirnov D is the largest gap between your data's cumulative proportions and the fitted curve — a large p-value means the fit is plausible, not that it is proven.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Only four candidates are tried, so the best of four can still be a bad fit — always look at the chart. And because the parameters are estimated from the same data, the KS p-value is a rough guide, not an exact test. A good fit describes your data; it does not prove where the data came from.</p>
        </div>
      </div>
      <ToolGuide slug="distribution-fitting" name="Distribution Fitting" />
    </ToolShell>
  );
}
