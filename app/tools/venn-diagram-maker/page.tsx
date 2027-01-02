import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { VennDiagramMaker } from "@/components/career/charts-sets";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Venn Diagram Maker — 2 and 3 Sets with Counts",
  description: "Draw a 2-set or 3-set Venn diagram from your own counts, with counts and percentages on every region. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Venn Diagram Maker — 2 and 3 Sets with Counts | AstolixGen",
    description: "Draw a 2-set or 3-set Venn diagram from your own counts, with counts and percentages on every region. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/venn-diagram-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/venn-diagram-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Venn Diagram Maker"
      lede="Type the count for each region and get a clean Venn diagram with counts and percentages — for two or three sets."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <VennDiagramMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Count each item once</h2>
          <p className="mt-2">Every item belongs in exactly one region: the one that matches all the sets it belongs to. If you count someone in 'A only' and also in 'A and B', the totals will be wrong.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the overlap tells you</h2>
          <p className="mt-2">The middle region is the shared ground. A large overlap means the sets mostly agree; a tiny one means they are nearly separate groups.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Venn diagrams show counts, not which items. If you need the actual items in each region, use the Venn Diagram Calculator instead.</p>
        </div>
      </div>
      <ToolGuide slug="venn-diagram-maker" name="Venn Diagram Maker" />
    </ToolShell>
  );
}
