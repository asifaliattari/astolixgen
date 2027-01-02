import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { ZTable } from "@/components/career/dist-tables";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Z Table — Standard Normal Table & Critical Values",
  description: "Interactive standard normal table: look up Φ(z) and critical z values for any confidence level, computed live, not copied. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Z Table — Standard Normal Table & Critical Values | AstolixGen",
    description: "Interactive standard normal table: look up Φ(z) and critical z values for any confidence level, computed live, not copied. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/z-table",
  },
  alternates: { canonical: "https://astolixgen.com/tools/z-table" },
};

export default function Page() {
  return (
    <ToolShell
      title="Z Table"
      lede="Look up Φ(z) in an interactive standard normal table, or get the critical z for any confidence level — every value computed live from the same CDF as the calculator."
      related={[{ href: "/tools/normal-distribution", label: "Normal Distribution" }, { href: "/tools/p-value-calculator", label: "P-Value Calculator" }, { href: "/tools/t-table", label: "t Table" }]}
    >
      <ZTable />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to read the table</h2>
          <p className="mt-2">The row is the first decimal of z and the column is the second decimal: for z = 1.96, read row 1.9, column 0.06, and you get Φ(1.96) = 0.9750. Click any cell to see its value in words.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why the same numbers keep appearing</h2>
          <p className="mt-2">A few z values do most of the work: 1.645 for 90% confidence, 1.96 for 95%, and 2.576 for 99%. They are the critical values you meet in confidence intervals and hypothesis tests.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">One source of truth</h2>
          <p className="mt-2">Unlike a printed table, these values are not copied from anywhere — each cell is computed live from the same normal CDF function the Normal Distribution calculator uses, so the table and the calculator can never disagree.</p>
        </div>
      </div>
      <ToolGuide slug="z-table" name="Z Table" />
    </ToolShell>
  );
}
