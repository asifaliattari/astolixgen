import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { MarkovChain } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Markov Chain Calculator — Nth Step & Steady State" },
  description: "Calculate the nth-step probability vector and the steady-state vector of a Markov chain, with every step shown. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Markov Chain Calculator | Nth Step & Steady State",
    description: "Calculate the nth-step probability vector and the steady-state vector of a Markov chain, with every step shown. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/markov-chain",
  },
  alternates: { canonical: "https://astolixgen.com/tools/markov-chain" },
};

export default function Page() {
  return (
    <ToolShell
      title="Markov Chain Calculator"
      lede="Follow a Markov chain step by step: enter the transition matrix and a starting vector, and get the nth-step probabilities and the steady state."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/correlation", label: "Correlation Calculator" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }]}
    >
      <MarkovChain />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What a Markov chain is</h2>
          <p className="mt-2">The next state depends only on the current state. The transition matrix P holds the probabilities of moving from each state to each other state; every row must add to 1.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Steady state</h2>
          <p className="mt-2">The steady-state vector π satisfies π·P = π: in the long run the chain spends that fraction of its time in each state, whatever state it started in.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The steady state is found by repeating v·P until it stops changing. Periodic chains (which cycle forever) have no single steady state, and the tool says so.</p>
        </div>
      </div>
      <ToolGuide slug="markov-chain" name="Markov Chain Calculator" />
    </ToolShell>
  );
}
