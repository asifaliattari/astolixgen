import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { BINOMIAL_CONFIG } from "@/components/career/dist-discrete";
import { DiscreteDistTool } from "@/components/career/dist-shared";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Binomial Distribution Calculator — Exact & Cumulative Probabilities" },
  description: "Compute binomial probabilities B(n, p) for exact and cumulative outcomes, with the mean, variance and PMF chart. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Binomial Distribution Calculator — Exact & Cumulative Probabilities | AstolixGen",
    description: "Compute binomial probabilities B(n, p) for exact and cumulative outcomes, with the mean, variance and PMF chart. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/binomial-distribution",
  },
  alternates: { canonical: "https://astolixgen.com/tools/binomial-distribution" },
};

export default function Page() {
  return (
    <ToolShell
      title="Binomial Distribution Calculator"
      lede="Find exact and cumulative probabilities for a fixed number of trials with the same success chance each time — with the probability mass chart."
      related={[{ href: "/tools/poisson-distribution", label: "Poisson Distribution" }, { href: "/tools/probability", label: "Probability Calculator" }, { href: "/tools/combinations", label: "Combinations Calculator" }]}
    >
      <DiscreteDistTool config={BINOMIAL_CONFIG} />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When the binomial applies</h2>
          <p className="mt-2">Use it when you repeat the same trial a fixed number of times, each trial has only two outcomes, the chance of success is the same every time, and the trials are independent — coin flips, pass/fail items, survey yes/no answers.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Mean and spread</h2>
          <p className="mt-2">The expected number of successes is n × p, and the variance is n × p × (1 − p). The distribution is symmetric only when p = 0.5; otherwise it leans towards the more likely outcome.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">If the chance of success changes between trials, or the trials are not independent, the binomial gives the wrong answer. For a very large n and a small p, the Poisson distribution is a good approximation; for a large n and a p near 0.5, the normal approximation works well.</p>
        </div>
      </div>
      <ToolGuide slug="binomial-distribution" name="Binomial Distribution Calculator" />
    </ToolShell>
  );
}
