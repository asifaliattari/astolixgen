import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { TTable } from "@/components/career/dist-tables";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "t Table — Critical t Values by Degrees of Freedom",
  description: "Interactive t table: critical t values for any degrees of freedom and alpha, computed live from the same quantile function as the calculator. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "t Table — Critical t Values by Degrees of Freedom | AstolixGen",
    description: "Interactive t table: critical t values for any degrees of freedom and alpha, computed live from the same quantile function as the calculator. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/t-table",
  },
  alternates: { canonical: "https://astolixgen.com/tools/t-table" },
};

export default function Page() {
  return (
    <ToolShell
      title="t Table"
      lede="Look up critical t values by degrees of freedom and alpha in an interactive table — every value computed live from the same quantile function as the calculator."
      related={[{ href: "/tools/t-distribution", label: "t Distribution" }, { href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/z-table", label: "Z Table" }]}
    >
      <TTable />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to read the table</h2>
          <p className="mt-2">Find your degrees of freedom down the side and your one-tailed α across the top. The cell is the critical t — the value with that much area to its right. The second header row shows the matching two-tailed α, since the same value serves both.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">The ∞ row</h2>
          <p className="mt-2">With infinite degrees of freedom the t distribution is the standard normal, so the bottom row is the z row: 1.645, 1.96 and 2.326 for one-tailed α of 0.05, 0.025 and 0.01. Watch the critical values shrink towards it as the degrees of freedom grow.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">One source of truth</h2>
          <p className="mt-2">Every cell is computed live from the same t-quantile function the t Distribution calculator uses — one implementation, not a copied table — so the table and the calculator can never disagree.</p>
        </div>
      </div>
      <ToolGuide slug="t-table" name="t Table" />
    </ToolShell>
  );
}
