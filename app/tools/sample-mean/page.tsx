import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { SampleMean } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Sample Mean Calculator",
  description: "Calculate the mean of a sample, with the sum, count and standard error of the mean. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Sample Mean Calculator",
    description: "Calculate the mean of a sample, with the sum, count and standard error of the mean. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/sample-mean",
  },
  alternates: { canonical: "https://astolixgen.com/tools/sample-mean" },
};

export default function Page() {
  return (
    <ToolShell
      title="Sample Mean Calculator"
      lede="Calculate the mean of a sample — and the standard error, which tells you how far the sample mean typically sits from the true population mean."
      related={[{ href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <SampleMean />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Mean and standard error</h2>
          <p className="mt-2">The sample mean x̄ estimates the population mean μ. The standard error (SEM = s / √n) measures the precision of that estimate.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the SEM means</h2>
          <p className="mt-2">About 68% of samples land within one SEM of the true mean, and about 95% within two. Bigger samples give smaller standard errors.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The sample mean estimates μ only if the sample is representative. A biased sample gives a precisely wrong answer.</p>
        </div>
      </div>
      <ToolGuide slug="sample-mean" name="Sample Mean Calculator" />
    </ToolShell>
  );
}
