import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { BubbleChartMaker } from "@/components/career/charts-xy";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Bubble Chart Maker — X, Y & Size in One Chart",
  description: "Draw a bubble chart from your own data: x, y and size, with area-proportional bubbles. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Bubble Chart Maker — X, Y & Size in One Chart | AstolixGen",
    description: "Draw a bubble chart from your own data: x, y and size, with area-proportional bubbles. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/bubble-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/bubble-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Bubble Chart Maker"
      lede="Paste x, y and size and get a bubble chart — three variables at once, with bubble area proportional to size."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <BubbleChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Three variables at once</h2>
          <p className="mt-2">Position left–right is x, position up–down is y, and bubble size is the third variable. One chart, three questions answered together.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Area, not diameter</h2>
          <p className="mt-2">Bubble area is proportional to the size value — a bubble twice the value has twice the area, not twice the diameter. Diameter scaling would exaggerate the difference.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Bubbles overlap, so keep the count modest and the sizes in a sane range. With hundreds of points, a plain scatter chart is clearer.</p>
        </div>
      </div>
      <ToolGuide slug="bubble-chart-maker" name="Bubble Chart Maker" />
    </ToolShell>
  );
}
