import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { ViolinPlotMaker } from "@/components/career/charts-distribution";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Violin Plot Maker — KDE Density with Box Plot",
  description: "Draw a violin plot from your own data — Gaussian KDE density with a box plot inside, Silverman bandwidth, step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Violin Plot Maker — KDE Density with Box Plot | AstolixGen",
    description: "Draw a violin plot from your own data — Gaussian KDE density with a box plot inside, Silverman bandwidth, step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/violin-plot-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/violin-plot-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Violin Plot Maker"
      lede="Paste your data and get a violin plot: a smoothed density curve with a box plot inside, so you see the shape and the summary together."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <ViolinPlotMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the width means</h2>
          <p className="mt-2">Wide parts of a violin are where values cluster; narrow parts are where they are sparse. A violin with two bulges has two clusters — something a box plot would hide completely.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How the curve is built</h2>
          <p className="mt-2">Each value contributes a small bell curve, and the density at any point is the average of those bells. The bandwidth controls how smooth the result is: too small and it wiggles, too large and it flattens real bumps.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Each violin is scaled to the same maximum width, so compare shapes, not widths. With fewer than ten values the curve is a rough sketch, not a reliable density.</p>
        </div>
      </div>
      <ToolGuide slug="violin-plot-maker" name="Violin Plot Maker" />
    </ToolShell>
  );
}
