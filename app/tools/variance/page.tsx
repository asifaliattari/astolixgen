import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Variance } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Variance Calculator — Sample & Population Variance" },
  description: "Calculate sample and population variance, with mean, standard error and mean absolute deviation, step by step. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Variance Calculator | Sample & Population Variance",
    description: "Calculate sample and population variance, with mean, standard error and mean absolute deviation, step by step. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/variance",
  },
  alternates: { canonical: "https://astolixgen.com/tools/variance" },
};

export default function Page() {
  return (
    <ToolShell
      title="Variance Calculator"
      lede="Calculate the variance of your data — sample and population — with the mean, standard error and mean absolute deviation alongside, and the working shown."
      related={[{ href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/outliers", label: "Outliers Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <Variance />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What variance means</h2>
          <p className="mt-2">Variance is the average squared distance from the mean. Its units are squared, so it is hard to picture directly — take the square root to get the standard deviation.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Sample or population?</h2>
          <p className="mt-2">Sample variance divides by n − 1; population variance divides by n. Most coursework wants the sample version.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Because deviations are squared, one extreme value inflates variance a lot. Check the outliers tool if your variance looks surprisingly large.</p>
        </div>
      </div>
      <ToolGuide slug="variance" name="Variance Calculator" />
    </ToolShell>
  );
}
