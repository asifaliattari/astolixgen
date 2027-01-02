import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { StatisticsCalculator } from "@/components/career/stats-descriptive";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Statistics Calculator — Summary Statistics by Group" },
  description: "Paste grouped data and get count, mean, median, standard deviation and range for every group, with the working shown. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Statistics Calculator | Summary Statistics by Group",
    description: "Paste grouped data and get count, mean, median, standard deviation and range for every group, with the working shown. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/statistics-calculator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/statistics-calculator" },
};

export default function Page() {
  return (
    <ToolShell
      title="Statistics Calculator — by Group"
      lede="Paste rows as “Group, value” and get count, mean, median, standard deviation and range for every group — the quick way to compare classes, treatments or survey groups."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/correlation", label: "Correlation Calculator" }]}
    >
      <StatisticsCalculator />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to enter data</h2>
          <p className="mt-2">One row per line: the group name, a comma, then the value — for example “Class A, 12”. Lines that do not follow that pattern are counted and skipped, never silently filled in.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">What each group shows</h2>
          <p className="mt-2">Count, mean, median, sample standard deviation and the min–max range, so you can compare groups at a glance and spot the one that behaves differently.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Group means hide the shape inside each group. If a group looks odd, run its values through the histogram maker or the descriptive statistics tool to see the distribution.</p>
        </div>
      </div>
      <ToolGuide slug="statistics-calculator" name="Statistics Calculator — by Group" />
    </ToolShell>
  );
}
