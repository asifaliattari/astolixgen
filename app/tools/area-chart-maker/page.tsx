import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { AreaChartMaker } from "@/components/career/charts-xy";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Area Chart Maker — Stacked & Unstacked Areas",
  description: "Draw an area chart from your own data: stacked or unstacked areas, with exact values on hover. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Area Chart Maker — Stacked & Unstacked Areas | AstolixGen",
    description: "Draw an area chart from your own data: stacked or unstacked areas, with exact values on hover. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/area-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/area-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Area Chart Maker"
      lede="Paste x labels with y values and get an area chart — filled, stacked or plain — for totals that build over time."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <AreaChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When area beats line</h2>
          <p className="mt-2">Area charts suit totals that accumulate — sales over months, rainfall over a season. The filled space makes the volume visible, not just the direction.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Stacked or not</h2>
          <p className="mt-2">Stacked areas show how the total splits between series; unstacked areas show each series on its own. Stacked hides the lower series' shape, unstacked hides the total — pick the question you are answering.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Area charts start at zero, like bars. Cutting the axis makes the filled volume lie about how much there is.</p>
        </div>
      </div>
      <ToolGuide slug="area-chart-maker" name="Area Chart Maker" />
    </ToolShell>
  );
}
