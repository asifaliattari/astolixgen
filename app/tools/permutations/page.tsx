import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Permutations } from "@/components/career/stats-counting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Permutations Calculator — With & Without Repetition" },
  description: "Calculate permutations nPr, with or without repetition, with the cancelled working shown. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Permutations Calculator | With & Without Repetition",
    description: "Calculate permutations nPr, with or without repetition, with the cancelled working shown. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/permutations",
  },
  alternates: { canonical: "https://astolixgen.com/tools/permutations" },
};

export default function Page() {
  return (
    <ToolShell
      title="Permutations Calculator"
      lede="How many ways can you arrange r items chosen from n, when different orders count as different? Get the answer with the cancelled factorial working shown."
      related={[{ href: "/tools/combinations", label: "Combinations Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }]}
    >
      <Permutations />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Permutations or combinations?</h2>
          <p className="mt-2">Use permutations when order matters (a ranking, a password, a race result). Use combinations when order does not matter (a team, a hand of cards).</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">With repetition</h2>
          <p className="mt-2">With repetition each of the r positions can be any of the n items: n^r. Without it, each item can be used at most once.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Factorials grow fast — the tool computes by the cancelled product instead, so it stays exact for the sizes students normally need.</p>
        </div>
      </div>
      <ToolGuide slug="permutations" name="Permutations Calculator" />
    </ToolShell>
  );
}
