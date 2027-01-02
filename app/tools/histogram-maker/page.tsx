import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import HistogramMaker from "@/components/career/HistogramMaker";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Histogram Maker — Upload CSV/Excel & Build Accurate Histograms" },
  description:
    "Upload a CSV or Excel file, pick a numeric column, and get an accurate histogram instantly — automatic or custom bins, hover values for every bar, full statistics and a frequency table, with Word-ready export. Free and private: everything runs in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Histogram Maker | AstolixGen",
    description: "Upload CSV or Excel, get an accurate histogram with hover values, statistics and a frequency table — assignment-ready and free.",
    url: "https://astolixgen.com/tools/histogram-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/histogram-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Histogram Maker"
      lede="Upload a CSV or Excel file — or paste data straight from Excel — pick a numeric column, and get an accurate histogram instantly. Hover any bar for its exact class interval, boundaries and frequencies, customise the chart, and copy an assignment-ready graph into Word."
      related={[
        { href: "/tools/ats-resume-checker", label: "ATS Resume Checker" },
        { href: "/tools/ai-resume-builder", label: "Resume Builder" },
        { href: "/daily-tools/math-equation-editor", label: "Math Equation Editor" },
        { href: "/daily-tools/pdf-editor", label: "PDF Editor" },
      ]}
    >
      <HistogramMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How a histogram is built</h2>
          <p className="mt-2">
            Your values are sorted into classes (bins) of equal width. Each bar&apos;s height is the number of values
            in that class. Class boundaries sit halfway between adjacent class limits, and the midpoint is the average
            of the boundaries. Frequencies always add up to the number of valid observations — blank, missing and
            invalid entries are counted and left out, never silently filled in.
          </p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Choosing the number of bins</h2>
          <p className="mt-2">
            Freedman–Diaconis (the default) sets the bin width from the interquartile range, which resists outliers;
            it falls back to Sturges when the IQR is zero. Sturges, Scott, square root and Rice are the classic
            textbook rules. Too few bins hide the shape; too many make noise look like pattern. When your assignment
            fixes the intervals, use Manual class intervals instead.
          </p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">
            A histogram shows the shape of <em>your</em> data — it cannot fix bad data. Values pasted with the wrong
            decimal separator, text stored as numbers, or a column of mixed units will produce a misleading chart, so
            check the preview and the invalid-entry counts first. Variance and standard deviation here are sample
            values (divided by n − 1), as in most statistics courses.
          </p>
        </div>
      </div>
      <ToolGuide slug="histogram-maker" name="Histogram Maker" />
    </ToolShell>
  );
}
