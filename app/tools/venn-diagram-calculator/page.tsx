import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { VennDiagramCalculator } from "@/components/career/charts-sets";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Venn Diagram Calculator — Union, Intersection, Difference" },
  description: "Compare two lists with set operations: union, intersection, difference and symmetric difference, with every item listed. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Venn Diagram Calculator — Union, Intersection, Difference | AstolixGen",
    description: "Compare two lists with set operations: union, intersection, difference and symmetric difference, with every item listed. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/venn-diagram-calculator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/venn-diagram-calculator" },
};

export default function Page() {
  return (
    <ToolShell
      title="Venn Diagram Calculator"
      lede="Paste two lists and get every set operation — union, intersection, both differences and the symmetric difference — with the items listed and a diagram drawn."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <VennDiagramCalculator />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Sets have no repeats</h2>
          <p className="mt-2">If an item appears twice in your list, it is counted once. That is what makes a set a set — membership is yes or no, never 'twice'.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">The five operations</h2>
          <p className="mt-2">Union is everything in either list. Intersection is only what is in both. Each difference is what one list has that the other does not. The symmetric difference is everything in exactly one list.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Matching is exact text: 'Ali' and 'ali' are different items, and an extra space counts too. Tidy your lists first if the counts look wrong.</p>
        </div>
      </div>
      <ToolGuide slug="venn-diagram-calculator" name="Venn Diagram Calculator" />
    </ToolShell>
  );
}
