import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Combinations } from "@/components/career/stats-counting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Combinations Calculator — With & Without Repetition" },
  description: "Calculate combinations nCr, with or without repetition, with the cancelled working shown. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Combinations Calculator | With & Without Repetition",
    description: "Calculate combinations nCr, with or without repetition, with the cancelled working shown. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/combinations",
  },
  alternates: { canonical: "https://astolixgen.com/tools/combinations" },
};

export default function Page() {
  return (
    <ToolShell
      title="Combinations Calculator"
      lede="How many ways can you choose r items from n, when the order of choosing does not matter? Get the answer with the cancelled factorial working shown."
      related={[{ href: "/tools/permutations", label: "Permutations Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }]}
    >
      <Combinations />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Combinations or permutations?</h2>
          <p className="mt-2">Use combinations when order does not matter (a team, a hand of cards). Use permutations when order matters (a ranking, a password).</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">With repetition</h2>
          <p className="mt-2">With repetition the same item can be chosen more than once: C(n + r − 1, r). Without it, each item can be chosen at most once.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Factorials grow fast — the tool computes by the cancelled product instead, so it stays exact for the sizes students normally need.</p>
        </div>
      </div>
      <ToolGuide slug="combinations" name="Combinations Calculator" />
    </ToolShell>
  );
}
