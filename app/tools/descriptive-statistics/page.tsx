import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { DescriptiveStatistics } from "@/components/career/stats-descriptive";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Descriptive Statistics Calculator — Mean, Median, SD, Quartiles" },
  description: "Paste your data and get the full descriptive summary: count, mean, median, mode, quartiles, range, variance, standard deviation, CV, SEM, skewness and kurtosis — with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Descriptive Statistics Calculator | Mean, Median, SD, Quartiles",
    description: "Paste your data and get the full descriptive summary: count, mean, median, mode, quartiles, range, variance, standard deviation, CV, SEM, skewness and kurtosis — with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/descriptive-statistics",
  },
  alternates: { canonical: "https://astolixgen.com/tools/descriptive-statistics" },
};

export default function Page() {
  return (
    <ToolShell
      title="Descriptive Statistics Calculator"
      lede="Paste your numbers and get the whole descriptive summary in one place — centre, spread, shape and quartiles, each with its working shown so you can follow it for your assignment."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/outliers", label: "Outliers Calculator" }]}
    >
      <DescriptiveStatistics />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What it measures</h2>
          <p className="mt-2">Centre (mean, median, mode), spread (range, IQR, variance, standard deviation), and shape (skewness, kurtosis) — the three things every descriptive summary needs.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Sample or population?</h2>
          <p className="mt-2">Variance and standard deviation here are sample values (divided by n − 1), as in most statistics courses. If your data are the whole population, the variance and SD tools show the population versions too.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">A summary cannot fix bad data. Check the invalid-entry count first, and remember that one extreme value can move the mean and standard deviation a long way — the median and IQR resist it.</p>
        </div>
      </div>
      <ToolGuide slug="descriptive-statistics" name="Descriptive Statistics Calculator" />
    </ToolShell>
  );
}
