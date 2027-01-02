import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { PValueCalculator } from "@/components/career/dist-pvalue";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "P-Value Calculator — z, t, Chi-Squared & F",
  description: "Convert a test statistic to a p-value for z, t, chi-squared or F, one- or two-tailed, with the shaded tail area. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "P-Value Calculator — z, t, Chi-Squared & F | AstolixGen",
    description: "Convert a test statistic to a p-value for z, t, chi-squared or F, one- or two-tailed, with the shaded tail area. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/p-value-calculator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/p-value-calculator" },
};

export default function Page() {
  return (
    <ToolShell
      title="P-Value Calculator"
      lede="Turn a test statistic into a p-value for the z, t, chi-squared or F distribution — one- or two-tailed, with the tail area shaded on the curve."
      related={[{ href: "/tools/z-table", label: "Z Table" }, { href: "/tools/t-table", label: "t Table" }, { href: "/tools/normal-distribution", label: "Normal Distribution" }]}
    >
      <PValueCalculator />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What a p-value is</h2>
          <p className="mt-2">The p-value is the probability of getting a test statistic at least this extreme if the null hypothesis were true. A small p-value says your data would be surprising under the null — it is not the probability that the null is true.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">One-tailed or two-tailed</h2>
          <p className="mt-2">Two-tailed tests ask whether the result differs in either direction and split the p-value across both tails. One-tailed tests ask about one direction only and give half the two-tailed value. Choose the direction before you look at the data, not after.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">A p-value of 0.04 is not meaningfully different from 0.06, and significance says nothing about the size of the effect. A tiny p-value from a huge sample can describe a trivial difference — always report the effect size alongside it.</p>
        </div>
      </div>
      <ToolGuide slug="p-value-calculator" name="P-Value Calculator" />
    </ToolShell>
  );
}
