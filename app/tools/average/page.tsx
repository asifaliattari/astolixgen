import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Average } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Average Calculator — Mean, Sum, Count",
  description: "Find the average of any list of numbers, with the sum and count and step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Average Calculator | Mean, Sum, Count",
    description: "Find the average of any list of numbers, with the sum and count and step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/average",
  },
  alternates: { canonical: "https://astolixgen.com/tools/average" },
};

export default function Page() {
  return (
    <ToolShell
      title="Average Calculator"
      lede="Find the average of any list of numbers — the sum, the count and the mean, with each step shown."
      related={[{ href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <Average />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How the average works</h2>
          <p className="mt-2">Add all the values, then divide by how many there are. That is the whole formula — the tool shows the addition and the division so you can check it.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">When the average misleads</h2>
          <p className="mt-2">One very large or very small value pulls the average away from the typical value. When that happens, look at the median as well.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The average is only meaningful for numbers on a proper scale — averaging codes, ranks or categories gives a number with no meaning.</p>
        </div>
      </div>
      <ToolGuide slug="average" name="Average Calculator" />
    </ToolShell>
  );
}
