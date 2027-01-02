import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { ScatterChartMaker } from "@/components/career/charts-xy";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Scatter Chart Maker — Trend Line & Correlation",
  description: "Draw a scatter chart from your own data: least-squares trend line, equation and Pearson r, step by step. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Scatter Chart Maker — Trend Line & Correlation | AstolixGen",
    description: "Draw a scatter chart from your own data: least-squares trend line, equation and Pearson r, step by step. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/scatter-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/scatter-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Scatter Chart Maker"
      lede="Paste x, y pairs and get a scatter chart with an optional least-squares trend line, its equation and the correlation."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }]}
    >
      <ScatterChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the cloud says</h2>
          <p className="mt-2">A cloud rising left to right means the two variables grow together; falling means one grows as the other shrinks; a formless blob means no straight-line link.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">The trend line</h2>
          <p className="mt-2">The least-squares line is the straight line closest to all the points at once. Its slope is the change in Y per unit of X, and r says how tightly the points hug the line.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Correlation is not causation. Two things can rise together because both follow a third factor — the chart shows the pattern, it never proves the cause.</p>
        </div>
      </div>
      <ToolGuide slug="scatter-chart-maker" name="Scatter Chart Maker" />
    </ToolShell>
  );
}
