import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Probability } from "@/components/career/stats-counting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Probability Calculator — Union, Intersection, Conditional, Bayes" },
  description: "Calculate unions, intersections, conditional probabilities and Bayes' theorem, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Probability Calculator | Union, Intersection, Conditional, Bayes",
    description: "Calculate unions, intersections, conditional probabilities and Bayes' theorem, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/probability",
  },
  alternates: { canonical: "https://astolixgen.com/tools/probability" },
};

export default function Page() {
  return (
    <ToolShell
      title="Probability Calculator"
      lede="Work out unions, intersections, conditional probabilities and Bayes' theorem from the probabilities you enter — each with its formula and substitution shown."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/correlation", label: "Correlation Calculator" }]}
    >
      <Probability />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Independent or not?</h2>
          <p className="mt-2">If A and B are independent, P(A ∩ B) = P(A) × P(B). If your entered P(A ∩ B) differs from that product, the events are not independent.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Bayes' theorem</h2>
          <p className="mt-2">Bayes turns P(B|A) into P(A|B): multiply by the prior P(A) and divide by P(B). It is how a test result updates what you believed before the test.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Every probability must be between 0 and 1, and P(A ∩ B) can never exceed the smaller of P(A) and P(B) — the tool flags values that break those rules.</p>
        </div>
      </div>
      <ToolGuide slug="probability" name="Probability Calculator" />
    </ToolShell>
  );
}
