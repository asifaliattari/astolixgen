import type { ToolGuideContent } from "./guide-types";

/** Guides for chart makers and distribution calculators.
 *  Example numbers were checked by hand/calculation. */
export const CHARTS_DIST_GUIDES: Record<string, ToolGuideContent> = {
  "histogram-maker": {
    about:
      "This maker builds a histogram from your own data: upload a CSV or Excel file, or paste values straight from a spreadsheet, pick a numeric column, and get bars with exact class intervals, boundaries and frequencies on hover. It also reports summary statistics and a frequency table, and exports a graph you can copy into Word for an assignment.",
    steps: [
      "Upload a CSV/Excel file or paste your numbers, then pick the numeric column to plot.",
      "Choose a bin rule — Freedman–Diaconis is the default — or set manual class intervals if your assignment fixes them.",
      "Hover any bar to read its class interval, boundaries, midpoint and frequency.",
      "Check the invalid-entry count, then copy the graph for Word or download PNG, SVG or PDF.",
    ],
    example:
      "Marks 42, 47, 51, 55, 58, 61, 63, 67, 72, 78 in classes of width 10 from 40 give frequencies 2 (40–50), 3 (50–60), 3 (60–70) and 2 (70–80), totalling all 10 marks. The shape is roughly symmetric and mound-like, so mean and median should sit close together — the histogram lets you see that before quoting either.",
    tips: [
      "Too few bins hide the shape; too many make noise look like pattern — try two rules and compare.",
      "Frequencies must add up to the number of valid observations; check the count the tool reports.",
      "Bars touch in a histogram because classes are continuous — gaps belong to bar charts of categories.",
    ],
    faq: [
      { q: "Histogram or bar chart?", a: "Histogram for numeric data grouped into classes, with touching bars. Bar chart for separate categories such as subjects or months, with gaps between bars." },
      { q: "Which bin rule should I choose?", a: "Freedman–Diaconis resists outliers and is a sound default. Sturges suits small textbook samples; manual intervals are for when your assignment specifies the classes." },
      { q: "What happens to blanks and text in my column?", a: "They are counted as invalid entries and left out, never silently filled in — so you can reconcile the frequency total with your data." },
    ],
  },
  "box-plot-maker": {
    about:
      "This maker draws box plots from your data, one group per box, with the five-number summary, Tukey fences and outliers shown step by step. Box plots are the fastest honest way to compare groups — which is higher, which is more spread, which is skewed — on one shared scale.",
    steps: [
      "Paste each group's values, one group per box, following the input format shown.",
      "Read each box: median line, box edges at Q1 and Q3, whiskers to the furthest non-outliers.",
      "Note points beyond the fences — they are plotted separately as outliers.",
      "Compare medians and box lengths across groups, then export the chart for your report.",
    ],
    example:
      "For 10, 11, 12, 13, 14, 15, 100 the five-number summary is min 10, Q1 11.5, median 13, Q3 14.5, max 100, with IQR 3. The upper fence is 14.5 + 1.5 × 3 = 19, so the whisker stops at 15 and 100 is drawn as a separate outlier point. The box itself stays compact — that resistance to the wild value is the point of the plot.",
    tips: [
      "A median sitting off-centre inside its box is the first sign of skew.",
      "Two very different distributions can make the same box — pair with a violin plot or histogram for shape.",
      "Always plot compared groups on the same scale, as this maker does.",
    ],
    faq: [
      { q: "What do the whiskers reach?", a: "The most extreme values that are not outliers by Tukey's fences (Q1 − 1.5×IQR and Q3 + 1.5×IQR), not necessarily the minimum and maximum." },
      { q: "Box plot or histogram?", a: "Box plots compare groups compactly; histograms show one group's shape in detail. Serious reports often use both." },
      { q: "How much data does a box plot need?", a: "Quartiles from fewer than about 8–10 values are unstable. With very small samples, plot the raw points instead." },
    ],
  },
  "violin-plot-maker": {
    about:
      "This maker draws violin plots: a smoothed density curve with a box plot inside, so you see the shape of each group's distribution and its summary together. Where a box plot can hide two clusters, a violin shows both bulges — which is often the most important thing about the data.",
    steps: [
      "Paste each group's values following the input format shown.",
      "Read width as density: wide where values cluster, narrow where they are sparse.",
      "Read the inner box for median, quartiles and IQR as in a box plot.",
      "Compare shapes across groups, remembering each violin is scaled to the same maximum width.",
    ],
    example:
      "Exam marks clustered near 45 and again near 80, with few in between, produce a violin with two bulges and a pinched waist near 60. A box plot of the same marks would show one wide box and a median near 60 — a “typical” mark almost nobody achieved. The violin reveals two groups of students; the box alone hides them.",
    tips: [
      "Compare shapes, not widths — every violin is scaled to the same maximum width.",
      "With fewer than about ten values the curve is a rough sketch, not a reliable density.",
      "Bandwidth controls smoothness: too small wiggles, too large flattens real bumps.",
    ],
    faq: [
      { q: "How is the curve built?", a: "Each value contributes a small bell curve (kernel density estimation) and the outline is their average, mirrored around the centre line." },
      { q: "Violin or box plot?", a: "Violin when shape and clusters matter, box when you need a compact comparison of many groups or have little data." },
      { q: "Why is there a box inside?", a: "It anchors the smooth shape to exact numbers — median, quartiles and IQR — so the plot is both visual and precise." },
    ],
  },
  "venn-diagram-maker": {
    about:
      "This maker draws two-set and three-set Venn diagrams from region counts you type, labelling every region with its count and percentage. It suits survey and set-theory problems where you already know how many items fall in each overlap and need a clean diagram for an assignment or presentation.",
    steps: [
      "Choose two or three sets and label each set clearly.",
      "Enter the count for each region exactly once — “A only”, “A and B”, and so on.",
      "Check the totals: each set's total is the sum of the regions inside its circle.",
      "Export the diagram as PNG, SVG or PDF for your document.",
    ],
    example:
      "In a class survey, 12 students like only tea, 8 like only coffee, 5 like both and 3 like neither. The tea circle totals 12 + 5 = 17 and the coffee circle 8 + 5 = 13, out of 28 students. The overlap region, 5, is about 18% of the class — the shared ground the diagram makes visible at a glance.",
    tips: [
      "Every item belongs in exactly one region; double-counting the overlap is the classic error.",
      "Percentages are of the grand total including “neither”, so check what your question asks.",
      "If you have item lists rather than counts, use the Venn Diagram Calculator instead.",
    ],
    faq: [
      { q: "Maker or calculator?", a: "Maker when you know region counts and want the diagram. Calculator when you have two lists and need the items in each region worked out." },
      { q: "Why don't my set totals match?", a: "A set total includes its overlap regions. “Tea” is tea-only plus both; entering the total in the “only” region double-counts." },
      { q: "Are circle sizes proportional to counts?", a: "No — regions are labelled with counts and percentages, but the drawing is schematic. Do not read areas as quantities." },
    ],
  },
  "venn-diagram-calculator": {
    about:
      "This calculator takes two lists and works out every set operation — union, intersection, both differences and symmetric difference — listing the actual items in each and drawing the diagram. It is the practical version of set theory: comparing class lists, skill lists, product ranges or survey answers.",
    steps: [
      "Paste set A items, one per line or comma separated, and label the set.",
      "Paste set B the same way.",
      "Read each operation's items and count, and check the diagram regions.",
      "Tidy spelling and spacing first if counts look wrong — matching is exact text.",
    ],
    example:
      "With A = {Ali, Sara, Omar} and B = {Sara, Omar, Zara}, the intersection is {Sara, Omar} (2 items), A only is {Ali}, B only is {Zara}, the union is all four names, and the symmetric difference — in exactly one list — is {Ali, Zara}. Every count follows from membership alone; duplicates inside a list are counted once, because a set has no repeats.",
    tips: [
      "“Ali” and “ali” are different items here, and an extra space counts too — clean lists first.",
      "Union size = |A| + |B| − |intersection|; use it to sanity-check the result.",
      "For three sets or known region counts, the Venn Diagram Maker is the right tool.",
    ],
    faq: [
      { q: "What is symmetric difference?", a: "Everything in exactly one of the two sets — the union minus the intersection. It answers “where do these lists disagree?”" },
      { q: "Why did duplicates disappear?", a: "Sets record membership, not frequency. If counts of repeats matter, you need a frequency table, not a set operation." },
      { q: "Can items be numbers?", a: "Yes — items are compared as text, so numbers work as long as they are written identically in both lists (7 and 7.0 differ)." },
    ],
  },
  "stem-and-leaf-plot": {
    about:
      "This tool builds a stem-and-leaf plot from your numbers: every value kept, sorted, with a key explaining how to read it. It is a histogram that loses nothing — you see the shape of the data and can still read each individual value, which is why textbooks teach it before histograms.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Read each row: the stem is all but the last digit, each leaf is a last digit.",
      "Use the key on the plot (for example 4 | 5 means 45) when presenting it.",
      "Look at row lengths for shape: clusters, gaps and outliers stand out immediately.",
    ],
    example:
      "For marks 42, 45, 47, 51, 55, 58, 63 the plot has stem 4 with leaves 2, 5, 7; stem 5 with leaves 1, 5, 8; and stem 6 with leaf 3. Row lengths 3, 3, 1 show most marks in the 40s and 50s with one higher mark — and unlike a histogram, every original mark is still readable from the plot.",
    tips: [
      "Best for two-digit numbers and modest samples; hundreds of values belong in a histogram.",
      "Always include the key — without it a reader cannot know the scale.",
      "Sorted leaves make the median easy to find by counting in from both ends.",
    ],
    faq: [
      { q: "Stem-and-leaf or histogram?", a: "Stem-and-leaf when the sample is small and exact values matter; histogram for large samples or values with many decimals." },
      { q: "What about decimal data?", a: "The last digit becomes the leaf, so the key must state the scale clearly. Rounding to whole numbers first is often cleaner." },
      { q: "Can I compare two groups?", a: "A back-to-back stem-and-leaf shares stems between two groups. This tool plots one group; run it twice on the same stems to compare." },
    ],
  },
  "roc-curve-calculator": {
    about:
      "This calculator builds an ROC curve from classifier scores with true labels, computes the AUC by the trapezoidal rule, and finds the best threshold by Youden's index. It answers the two questions every classifier evaluation needs: how well do the scores separate the classes overall, and where should the decision threshold sit?",
    steps: [
      "Paste one row per case as “score, label” with label 1 for positive and 0 for negative.",
      "Read the curve: each point is a threshold, trading true positives caught against false alarms.",
      "Read the AUC as overall separation quality, independent of any single threshold.",
      "Check the Youden threshold, then adjust for your own costs of misses versus false alarms.",
    ],
    example:
      "A spam filter scoring most spam near 0.9 and most genuine mail near 0.1 produces a curve hugging the top-left corner and an AUC near 0.95: a randomly chosen spam message outscores a randomly chosen genuine one about 95% of the time. An AUC of 0.5 is guessing, and below 0.5 means the scores run backwards — flipping them would do better.",
    tips: [
      "AUC summarises the whole curve; two very different curves can share one AUC.",
      "If false alarms cost more than misses, choose a higher threshold than Youden's point.",
      "Evaluate on data the classifier was not trained on, or the AUC flatters it.",
    ],
    faq: [
      { q: "What does AUC mean in plain words?", a: "The probability that a random positive case scores higher than a random negative one. 1.0 is perfect separation, 0.5 is no better than chance." },
      { q: "What is Youden's index?", a: "Sensitivity + specificity − 1, maximised at the threshold furthest above the diagonal. It weights misses and false alarms equally, which your problem may not." },
      { q: "Why does the curve move in steps?", a: "Each distinct score is a possible threshold. Between observed scores nothing changes, so the curve is naturally step-shaped and the trapezoid rule handles it exactly." },
    ],
  },
  "bar-chart-maker": {
    about:
      "This maker draws bar charts from categories and values — vertical or horizontal, one series or several grouped side by side, with exact values on hover and exports for documents. Bars are the honest chart for comparing categories: subjects, months, groups, products.",
    steps: [
      "Paste categories with their values, one per line, adding extra series columns for grouped bars.",
      "Choose vertical bars for short labels or horizontal for long category names.",
      "Add a chart title and axis titles so the chart stands alone in a report.",
      "Hover bars to verify exact values, then download PNG, SVG or PDF.",
    ],
    example:
      "Subject marks Maths 82, English 74, Science 90 become three bars whose heights are directly comparable: Science highest, English lowest, a 16-mark gap visible at a glance. Adding a second series — last term's marks beside this term's — groups two bars per subject, so improvement within each subject reads first and ranking across subjects second.",
    tips: [
      "Bars suit categories; lines suit continuous scales like time. Match the chart to the axis.",
      "Keep grouped series to a few, or the chart turns to noise.",
      "This maker always starts bars at zero — a cut axis makes small differences look huge.",
    ],
    faq: [
      { q: "Bar chart or histogram?", a: "Bar chart for categories with gaps between bars; histogram for numeric classes with touching bars. They look similar and mean different things." },
      { q: "When should bars be horizontal?", a: "When category names are long, or when ranking many categories — labels stay readable and ordering is easy to scan." },
      { q: "Can values be negative?", a: "Yes — bars extend below zero, which suits profit/loss or change-from-baseline data. The zero line stays visible." },
    ],
  },
  "pie-chart-maker": {
    about:
      "This maker draws pie charts from categories and values, with percentages on every slice, angles and a legend. A pie answers one question well — how big is each part of one whole — such as budget splits, market shares or survey answers that sum to 100%.",
    steps: [
      "Paste categories with their values, one per line.",
      "Check the values really are parts of one whole before using a pie at all.",
      "Read each slice's percentage of the total; small slices may need grouping as “Other”.",
      "Export the chart with its legend for your document or slides.",
    ],
    example:
      "A budget split of Rent 50, Food 30 and Transport 20 (thousand rupees) totals 100, so slices are 50%, 30% and 20%, with angles 180°, 108° and 72° — each percentage times 3.6 degrees. Rent taking exactly half the circle is instantly visible, which is the one comparison pies do brilliantly.",
    tips: [
      "More than six or seven slices blur together — use a bar chart instead.",
      "Percentages must sum to 100; if yours do not, the categories overlap or miss something.",
      "Never compare two pies slice-by-slice; grouped bars do that job honestly.",
    ],
    faq: [
      { q: "When is a pie the wrong chart?", a: "When values are not parts of a whole, when there are many categories, or when precise comparison matters — angles are hard to judge accurately." },
      { q: "How are slice angles calculated?", a: "Each value divided by the total, times 360 degrees. A 25% slice is exactly a quarter circle, 90 degrees." },
      { q: "What about negative values?", a: "They cannot be slices of a whole. Data with negatives need a bar chart instead." },
    ],
  },
  "line-chart-maker": {
    about:
      "This maker draws line charts from ordered x labels and y values — one line or several on shared axes, exact values on hover and on the points. Lines show change: trends over months, measurements over time, growth, decline and turning points.",
    steps: [
      "Paste x labels with y values, one point per line, adding columns for extra series.",
      "Keep x in its natural order — time or measurement order, never shuffled.",
      "Compare slopes for rate of change and levels for size, across series on the shared scale.",
      "Title the chart and axes, then export PNG, SVG or PDF.",
    ],
    example:
      "Monthly sales 20, 24, 23, 30, 36 (thousand) rise overall with one small dip in month three. The slope between months four and five (+6) is steeper than between months one and two (+4), so growth is accelerating — a fact the line's changing steepness shows before any calculation. A second line for last year on the same axes would show whether this year is truly ahead.",
    tips: [
      "A line joins measured points; it says nothing about what happened between them.",
      "Series on wildly different scales flatten the smaller one — split into two charts.",
      "With only two points the “trend” is a guess about the middle; say so.",
    ],
    faq: [
      { q: "Line or bar chart for monthly data?", a: "Line for trend and rate of change across many months; bars for comparing individual months. Both are defensible — the question decides." },
      { q: "Should the y-axis start at zero?", a: "For lines, not always — starting near the data shows change clearly, but it can exaggerate. Label the axis honestly either way." },
      { q: "Can x be numeric?", a: "Yes — labels are plotted in order. For true numeric spacing between uneven x values, a scatter chart is more accurate." },
    ],
  },
  "scatter-chart-maker": {
    about:
      "This maker plots x, y pairs as a scatter chart with an optional least-squares trend line, its equation and the correlation. Scatter charts are how relationships between two measurements are first seen — direction, strength, curve, clusters and outliers in one picture.",
    steps: [
      "Paste x, y pairs, one point per line.",
      "Read the cloud: rising, falling, curved, clustered or formless.",
      "Turn on the trend line to get the least-squares equation and correlation r.",
      "Check for outlier points before trusting the line or r.",
    ],
    example:
      "Study hours against marks — (1, 40), (2, 52), (3, 61), (4, 73), (5, 82) — form a rising cloud with a steep, tight trend line: each extra hour is associated with roughly 10 more marks. The association is strong, but the chart alone cannot prove hours cause marks; motivated students may both study more and score more.",
    tips: [
      "Slope is the change in Y per unit of X — quote it with units.",
      "A curved cloud needs a curve, not a straight trend line forced through it.",
      "Correlation is not causation; the chart shows pattern, never proof of cause.",
    ],
    faq: [
      { q: "What does the trend line minimise?", a: "Least squares chooses the line minimising the sum of squared vertical distances from points to line — the standard “best fit” straight line." },
      { q: "Scatter or line chart?", a: "Scatter when both variables are measurements and points are observations; line chart when x is an ordered sequence such as time." },
      { q: "Why is r shown with the line?", a: "r says how tightly points hug the line, from −1 to +1. A steep slope with low r is a weak relationship; both numbers are needed." },
    ],
  },
  "area-chart-maker": {
    about:
      "This maker draws area charts from x labels and y values — filled, stacked or plain — for totals that build over time. The filled space makes volume visible: not just whether sales rose, but how much accumulated under the curve across the period.",
    steps: [
      "Paste x labels with y values, one point per line, adding columns for extra series.",
      "Choose stacked to show how a total splits between series, plain to show each series alone.",
      "Check the axis starts at zero so filled volume stays honest.",
      "Title the chart and export PNG, SVG or PDF.",
    ],
    example:
      "Website visits by month — 10, 14, 13, 18, 24 thousand — fill an area whose size represents total traffic across the five months, growing visibly as months improve. Stacking mobile and desktop visits shows both the rising total (top edge) and mobile's growing share (lower band thickening) in one picture.",
    tips: [
      "Stacked hides the lower series' shape; unstacked hides the total — pick your question.",
      "Area charts start at zero like bars; cutting the axis makes the volume lie.",
      "With many overlapping plain series, a line chart is clearer.",
    ],
    faq: [
      { q: "Area or line chart?", a: "Area when the accumulated total or volume matters; line when only the trend and comparisons matter. Area adds emphasis, not information." },
      { q: "What does the top edge of a stacked area show?", a: "The combined total of all series at each x. Bands between edges show each series' contribution." },
      { q: "Can series be negative?", a: "Stacking breaks down with negatives. Use plain areas or bars for data that cross zero." },
    ],
  },
  "radar-chart-maker": {
    about:
      "This maker draws radar (spider) charts: categories as spokes, each series as a shape, so strengths and weaknesses across shared criteria show at a glance. It suits profiles — skills assessments, product comparisons, student report cards — where the pattern matters more than any single number.",
    steps: [
      "Paste categories with values, one category per line, adding columns for extra series.",
      "Make sure all categories share one scale, or normalise them first.",
      "Read shape, not just size: a dented corner is a weak category.",
      "Keep to three to eight categories and export the chart.",
    ],
    example:
      "A student scoring Maths 90, English 70, Science 85, Art 60 and Sport 75 makes a large, uneven pentagon: strong towards Maths and Science, dented at Art. A second student's shape overlaid on the same spokes shows immediately who is stronger where — a comparison a table of ten numbers makes you work for.",
    tips: [
      "All series share one scale set by the largest value; mixed units make shapes meaningless.",
      "Category order changes the shape's look — keep order consistent when comparing charts.",
      "Beyond eight spokes the chart crowds; use grouped bars for many categories.",
    ],
    faq: [
      { q: "Radar or grouped bars?", a: "Radar for profile shape across a handful of criteria; bars for precise values or many categories. Radar trades precision for pattern." },
      { q: "Why does area mislead on radar charts?", a: "Shape area grows with the square of values and depends on category order, so compare spoke lengths, not filled area." },
      { q: "Can values start above zero?", a: "The centre is zero. Starting elsewhere would distort every spoke, so keep the full scale." },
    ],
  },
  "bubble-chart-maker": {
    about:
      "This maker draws bubble charts — x position, y position and bubble size encoding three variables at once, with bubble area proportional to size. It suits comparisons like countries (income, life expectancy, population) or products (price, rating, sales) where the third variable would otherwise need a second chart.",
    steps: [
      "Paste rows of x, y and size values, one bubble per line.",
      "Check size values are positive and in a sane range relative to each other.",
      "Read position for x and y, area for size — never diameter.",
      "Keep the bubble count modest so overlaps stay readable, then export.",
    ],
    example:
      "Products plotted by price (x) and rating (y) with bubble size as units sold: a cheap, high-rated product with a huge bubble is the volume winner in the top-left; an expensive, low-rated small bubble in the bottom-right is the problem line. A bubble with twice the sales has twice the area — about 1.41 times the diameter — because area, not width, carries the value.",
    tips: [
      "Area-proportional sizing is the honest rule; diameter scaling exaggerates differences.",
      "Hundreds of bubbles overlap into mush — use a plain scatter chart instead.",
      "Label what size means in the title or subtitle; unlabelled bubbles invite guessing.",
    ],
    faq: [
      { q: "Why area and not diameter?", a: "Readers judge bubble size by area. Scaling diameter with value would make a doubled value look four times as big." },
      { q: "Bubble or scatter chart?", a: "Bubble when a meaningful third variable exists; scatter when it does not. Size must earn its place." },
      { q: "What if sizes vary enormously?", a: "One giant bubble swamps the rest. Consider a log scale for size, or split the data — and say which you did." },
    ],
  },
  distributions: {
    about:
      "This hub puts eight probability distributions behind one interface: pick a distribution from the dropdown and compute probabilities and quantiles with the curve drawn and tails shaded, then follow the link to its dedicated calculator for a fuller explanation. It is the fastest way to compare which distribution a problem needs.",
    steps: [
      "Choose the distribution that matches your problem's story — counts, waiting times, means, variances.",
      "Enter its parameters (for example mean and SD, or n and p).",
      "Ask for a probability (area) or a quantile (the value cutting off a given area).",
      "Open the dedicated page for that distribution to check assumptions before reporting.",
    ],
    example:
      "“Exactly 7 successes in 10 trials at p = 0.5” is binomial: P(X = 7) ≈ 0.117. “Events per hour averaging 3” is Poisson: P(X = 2) ≈ 0.224. “A score above 130 when the mean is 100 and SD 15” is normal: z = 2, probability about 0.023. Same interface, three different stories — choosing the distribution is the statistical decision.",
    tips: [
      "Counts of successes in fixed trials: binomial. Counts in an interval: Poisson. Waiting times: exponential or Weibull.",
      "Small-sample means: t. Variances and count tables: chi-squared and F.",
      "A calculator cannot choose for you — check independence and constant-rate assumptions first.",
    ],
    faq: [
      { q: "Probability or quantile — which do I need?", a: "Probability answers “how likely is a value this extreme?” Quantile answers “what value cuts off the top 5%?” They are inverse questions." },
      { q: "Why use the hub instead of dedicated pages?", a: "Speed and comparison. Dedicated pages explain each distribution's assumptions and limits in depth." },
      { q: "How do I know which distribution fits my data?", a: "Use the Distribution Fitting tool: it fits candidates to your data by maximum likelihood and ranks them by AIC and BIC." },
    ],
  },
  "normal-distribution": {
    about:
      "This calculator finds normal probabilities, z-scores and quantiles from your own mean and standard deviation, with the bell curve drawn and tail areas shaded. The normal distribution models data piling symmetrically around a centre — heights, test scores, measurement errors — and underpins z-tables, confidence intervals and much of inference.",
    steps: [
      "Enter the mean μ and standard deviation σ of your distribution.",
      "Enter a value x to get its z-score and tail probabilities, or a probability to get the quantile.",
      "Read the shaded area: it is the probability, drawn to scale.",
      "Check your data are roughly bell-shaped before trusting the answers.",
    ],
    example:
      "IQ-style scores with mean 100 and SD 15: a score of 130 has z = (130 − 100)/15 = 2, two standard deviations above the mean. The area beyond z = 2 is about 0.0228, so roughly 2.3% of scores exceed 130. Conversely, the 95th percentile is z ≈ 1.645, a score of about 100 + 1.645 × 15 ≈ 124.7.",
    tips: [
      "About 68% of values lie within one SD of the mean, 95% within two, 99.7% within three.",
      "z = (x − μ)/σ converts any normal distribution to the standard one — why one table serves all.",
      "Hard limits (scores capped at 100) and skew break normal predictions; plot first.",
    ],
    faq: [
      { q: "What is a z-score?", a: "Distance from the mean measured in standard deviations. z = 2 means two SDs above the mean, whatever the original units were." },
      { q: "Why is the total area 1?", a: "Area is probability, and some value must occur, so the whole curve encloses probability 1 (100%)." },
      { q: "My data are not normal — now what?", a: "For sample means, the central limit theorem often rescues normality. For raw skewed data, transform or use a distribution that matches the shape." },
    ],
  },
  "binomial-distribution": {
    about:
      "This calculator finds exact and cumulative binomial probabilities B(n, p) — a fixed number of independent trials, each with the same success probability — with mean, variance and the probability mass chart. Coin flips, pass/fail items and yes/no survey answers are its home ground.",
    steps: [
      "Enter n, the fixed number of trials, and p, the success probability each trial.",
      "Ask for P(X = k) exactly, or cumulative P(X ≤ k) / P(X ≥ k) as your question needs.",
      "Read the mean n×p and variance n×p×(1−p) alongside the chart.",
      "Verify trials are independent with constant p before reporting.",
    ],
    example:
      "In 10 fair coin flips (n = 10, p = 0.5), exactly 7 heads has probability C(10,7) × 0.5¹⁰ = 120/1024 ≈ 0.117. Seven or more heads is about 0.172. The mean is 5 heads with variance 2.5 (SD about 1.58), so 7 heads is unremarkable — well within ordinary variation, as the cumulative probability shows.",
    tips: [
      "“At least” and “at most” questions need cumulative probabilities, not exact ones.",
      "The distribution is symmetric only at p = 0.5; otherwise it leans towards the likelier outcome.",
      "Large n with small p: Poisson approximates well. Large n with p near 0.5: normal does.",
    ],
    faq: [
      { q: "When does the binomial not apply?", a: "When p changes between trials or trials influence each other — sampling without replacement from a small population is the classic violation." },
      { q: "Exact or cumulative probability?", a: "Exact for “precisely k”, cumulative for “k or fewer/more”. Exam questions hinge on this wording; read it twice." },
      { q: "What do mean and variance tell me?", a: "Mean np is the expected successes; variance np(1−p) is the spread around it. Both come from n and p alone." },
    ],
  },
  "t-distribution": {
    about:
      "This calculator finds probabilities and quantiles for Student's t distribution by degrees of freedom, drawn against the normal curve. The t distribution is what small-sample means follow when the population SD must be estimated from the sample itself — wider and heavier-tailed than the normal, exactly as that extra uncertainty demands.",
    steps: [
      "Enter the degrees of freedom — usually n − 1 for a one-sample mean.",
      "Enter a t value for its tail probability, or a probability for the critical t.",
      "Compare the curve with the standard normal drawn beside it.",
      "Use the critical value for confidence intervals and t-tests at your chosen level.",
    ],
    example:
      "With df = 10, the two-tailed 95% critical value is t ≈ 2.228, noticeably larger than the normal 1.96 — the price of estimating σ from only 11 observations. By df = 30 it falls to about 2.04, and as df grows it approaches 1.96. That shrinking gap is the whole story of the t distribution in one number.",
    tips: [
      "Degrees of freedom, not sample size directly, set the curve: df = n − 1 for one mean.",
      "Heavier tails mean extreme t values are more plausible than normal theory suggests.",
      "t methods assume roughly normal data; strong skew or outliers in small samples mislead.",
    ],
    faq: [
      { q: "Why not just use the normal distribution?", a: "Because σ is unknown and estimated by s. That estimation adds uncertainty the normal ignores, understating tail probabilities for small samples." },
      { q: "When is t close enough to normal?", a: "Around df = 30 the difference is small for most purposes, but exact t values cost nothing — use them." },
      { q: "One-tailed or two-tailed critical value?", a: "Two-tailed for “differs either way” (most tests and intervals), one-tailed only for a direction fixed before seeing data." },
    ],
  },
  "chi-squared-distribution": {
    about:
      "This calculator finds chi-squared probabilities and quantiles by degrees of freedom, with the skewed curve and shaded tails. Chi-squared is the distribution of sums of squared standard normals, which is why it governs tests about variances and about counts in tables — goodness-of-fit and independence.",
    steps: [
      "Enter the degrees of freedom from your test — for a table, (rows − 1)(columns − 1).",
      "Enter a chi-squared value for its upper-tail probability, or a probability for the critical value.",
      "Read the shaded right tail: large values are the surprising ones in chi-squared tests.",
      "Check expected counts before trusting a table test's p-value.",
    ],
    example:
      "A goodness-of-fit test with df = 5 giving χ² = 11.07 has an upper-tail probability of about 0.05 — exactly the usual 5% critical value. The distribution's mean equals its df (5 here) and its variance is 2×df (10), so a value of 11 is more than double the mean: unusual enough, at the 5% level, to doubt the fitted model.",
    tips: [
      "Chi-squared lives only on positive numbers and skews right, strongly at low df.",
      "Goodness-of-fit and independence tests need expected counts of at least about 5 in most cells.",
      "As df grows the curve becomes more symmetric and approaches a normal shape.",
    ],
    faq: [
      { q: "Where do degrees of freedom come from?", a: "The number of independent squared terms, adjusted for estimated parameters. A 2×3 independence table has (2−1)(3−1) = 2." },
      { q: "Why are chi-squared tests one-sided?", a: "Discrepancy is measured by squared differences, so only large values signal misfit. Small values mean suspiciously good fit, a different question." },
      { q: "Mean and variance of chi-squared?", a: "Mean = df, variance = 2×df. Knowing both helps you judge whether a test statistic is extreme before computing its p-value." },
    ],
  },
  "f-distribution": {
    about:
      "This calculator finds F probabilities and quantiles by numerator and denominator degrees of freedom, with the curve and shaded tails. F is the ratio of two independent chi-squared values each divided by its df — in practice the ratio of two sample variances — which puts it behind ANOVA and variance-comparison tests.",
    steps: [
      "Enter numerator df (between-groups in ANOVA) and denominator df (within-groups).",
      "Enter an F value for its upper-tail probability, or a probability for the critical F.",
      "Remember swapping the two df gives a different distribution.",
      "Check normality and comparable variances before trusting an F test.",
    ],
    example:
      "In a one-way ANOVA with 3 groups and 27 total observations, df are 2 and 24, and the 5% critical F is about 3.40. An observed F of 4.1 exceeds it, so group means differ somewhere at the 5% level — but F alone does not say which groups differ; that needs follow-up comparisons. F near 1 means between-group and within-group variation are comparable: no signal.",
    tips: [
      "F tests are sensitive to outliers and unequal group sizes with unequal variances.",
      "A significant ANOVA F is the start of the analysis, not the conclusion.",
      "The curve lives on positive values, skews right, and flattens as both df grow.",
    ],
    faq: [
      { q: "Why two degrees of freedom?", a: "F is a ratio of two variance estimates, each with its own df. Both the numerator's and denominator's precision shape the distribution." },
      { q: "What does F = 1 mean?", a: "The two variance estimates agree exactly — precisely what the null hypothesis of equal variances (or equal group means) predicts on average." },
      { q: "F test or Levene's test for variances?", a: "The classic F test assumes normality strictly; Levene's test is more robust. For ANOVA itself, F remains standard with roughly normal residuals." },
    ],
  },
  "poisson-distribution": {
    about:
      "This calculator finds exact and cumulative Poisson probabilities for counts of events in a fixed interval — calls per hour, typos per page, accidents per week — with mean λ and the probability mass chart. One parameter does everything: λ is both the mean and the variance.",
    steps: [
      "Enter λ, the average number of events in your interval.",
      "Ask for P(X = k) exactly, or cumulative probabilities for “at most/at least”.",
      "Scale λ when the interval changes: double the time, double λ.",
      "Check events are independent at a steady rate before reporting.",
    ],
    example:
      "A help desk averaging λ = 3 calls per hour: exactly 2 calls next hour has probability e⁻³ × 3²/2! ≈ 0.224, and the variance is also 3 (SD about 1.73 calls). For a two-hour window λ doubles to 6 — probabilities must be recomputed at the new λ, never doubled themselves.",
    tips: [
      "If count variance far exceeds the mean, data are overdispersed and Poisson understates variability.",
      "Clustering (rush hours, faulty batches) violates independence and the constant rate.",
      "Poisson also approximates binomial with large n and small p, λ = np.",
    ],
    faq: [
      { q: "How do I estimate λ from data?", a: "The sample mean of counts per interval is the maximum-likelihood estimate — and comparing sample variance with it checks the Poisson assumption." },
      { q: "Exact or cumulative?", a: "Exact for “precisely k events”, cumulative for capacity questions like “more than 5 calls”, which is 1 − P(X ≤ 5)." },
      { q: "What if the rate changes over time?", a: "Split into intervals with roughly constant rates, or use a model that lets λ vary. One average λ over a changing rate misleads." },
    ],
  },
  "weibull-distribution": {
    about:
      "This calculator finds Weibull probabilities and quantiles by shape and scale, with the curve and shaded tails. Weibull is reliability engineering's workhorse: its shape parameter captures whether failures slow down, stay constant, or speed up as things age — the bathtub curve in one family.",
    steps: [
      "Enter the shape parameter: below 1 early failures, 1 constant rate, above 1 wear-out.",
      "Enter the scale parameter, the characteristic lifetime in your time units.",
      "Ask for P(X ≤ x) (failed by time x) or the quantile for a target failure percentage.",
      "Match shape to the failure story before quoting lifetimes.",
    ],
    example:
      "Whatever the shape, by x equal to the scale parameter the failure probability is 1 − 1/e ≈ 0.632 — about 63.2% of items have failed by their characteristic life. So a component with scale 1,000 hours has roughly 63% failed by 1,000 hours; shape then decides whether those failures came early (shape < 1) or bunched near wear-out (shape > 1).",
    tips: [
      "Shape 1 is exactly the exponential distribution — constant failure rate, no ageing.",
      "Two failure mechanisms (early defects plus wear-out) need a mixture, not one Weibull.",
      "Quote the time unit with scale; 1,000 hours and 1,000 days are different products.",
    ],
    faq: [
      { q: "What does shape above 1 look like?", a: "Failures accelerate with age — wear-out. The density rises to a peak then falls, like a skewed bell, instead of decaying from the start." },
      { q: "How are shape and scale estimated?", a: "From failure-time data by maximum likelihood, as in the Distribution Fitting tool, or from Weibull probability plots in reliability practice." },
      { q: "Weibull or exponential for lifetimes?", a: "Exponential only if the failure rate is truly constant. If things age — most real products do — Weibull's shape captures it." },
    ],
  },
  "exponential-distribution": {
    about:
      "This calculator finds exponential probabilities and quantiles for waiting times at a constant rate, with the curve, shaded tails and the memoryless property explained. It models time until the next event — between calls, between arrivals, or the lifetime of a component that does not age.",
    steps: [
      "Enter the rate λ (events per unit time) in consistent units.",
      "Ask for P(T ≤ t) or P(T > t), or a quantile such as the median waiting time.",
      "Remember the mean wait is 1/λ and the median is ln(2)/λ.",
      "Question the constant-rate assumption for anything that ages.",
    ],
    example:
      "Calls arriving at rate λ = 0.5 per minute have a mean gap of 1/0.5 = 2 minutes and a median gap of ln(2)/0.5 ≈ 1.39 minutes — half of gaps are shorter than that. The probability of waiting more than 3 minutes is e^(−0.5×3) ≈ 0.223. And having already waited 2 minutes changes nothing: the chance of 3 more is still 0.223. That is memorylessness.",
    tips: [
      "Mean exceeds median for exponential waits — long gaps pull the mean up.",
      "Memorylessness is unique to the exponential among continuous distributions.",
      "Ageing failures need Weibull with shape ≠ 1, not exponential.",
    ],
    faq: [
      { q: "Rate or mean — which do I enter?", a: "The rate λ, events per unit time. If you know the mean wait instead, λ is its reciprocal: mean 2 minutes means λ = 0.5 per minute." },
      { q: "What does memoryless mean practically?", a: "Elapsed waiting gives no information about remaining waiting. True for random arrivals; false for buses on a timetable or ageing parts." },
      { q: "How does exponential relate to Poisson?", a: "Poisson counts events in an interval; exponential measures gaps between them. Same process, two questions, same λ." },
    ],
  },
  "p-value-calculator": {
    about:
      "This calculator turns a test statistic into a p-value for the z, t, chi-squared or F distribution, one- or two-tailed, with the tail area shaded on the curve. It covers the final step of most hypothesis tests once your statistic and degrees of freedom are known.",
    steps: [
      "Choose the distribution your test uses: z, t, chi-squared or F.",
      "Enter the test statistic and degrees of freedom where required.",
      "Choose one- or two-tailed to match the alternative hypothesis fixed in advance.",
      "Read the p-value as the shaded tail area, and report the effect size beside it.",
    ],
    example:
      "A z statistic of 1.96 gives a two-tailed p-value of 0.05 — results at least this extreme in either direction occur 5% of the time if the null is true. The one-tailed value is half that, 0.025. Note what p is not: it is not the probability the null is true, and p = 0.04 is barely different evidence from p = 0.06.",
    tips: [
      "Choose the tail before looking at data; switching afterwards doubles your real error rate.",
      "Significance says nothing about effect size — huge samples make trivial effects “significant”.",
      "Report exact p-values (p = 0.032), not just “p < 0.05”, where your style allows.",
    ],
    faq: [
      { q: "What does a p-value actually mean?", a: "The probability of a statistic at least this extreme if the null hypothesis were true. Small p means the data would surprise under the null — nothing more." },
      { q: "One-tailed or two-tailed?", a: "Two-tailed unless a direction was specified before data collection. Most published tests are two-tailed." },
      { q: "p = 0.06 — no effect?", a: "No — it is weak-to-moderate evidence that missed an arbitrary line. Report the estimate and confidence interval, not just the verdict." },
    ],
  },
  "z-table": {
    about:
      "This interactive z table looks up Φ(z) — the standard normal area below z — and critical z values for confidence levels, every cell computed live from the same CDF as the Normal Distribution calculator. It replaces the printed table in the back of the textbook, without transcription errors.",
    steps: [
      "Find your z: the row is its first decimal, the column its second.",
      "Read Φ(z), the probability below z; subtract from 1 for the area above.",
      "Click any cell to see its value explained in words.",
      "Use the critical-value lookup for confidence levels such as 90%, 95% and 99%.",
    ],
    example:
      "For z = 1.96, row 1.9 and column 0.06 give Φ(1.96) = 0.9750: 97.5% of the standard normal lies below 1.96 and 2.5% above. That is why ±1.96 traps the middle 95% and anchors 95% confidence intervals. The other workhorses are 1.645 for 90% and 2.576 for 99% confidence.",
    tips: [
      "Φ(−z) = 1 − Φ(z) by symmetry — one table serves both tails.",
      "Between two z values, subtract their Φ values.",
      "Values are computed, not copied, so table and calculator can never disagree.",
    ],
    faq: [
      { q: "What is Φ(z)?", a: "The cumulative probability below z for the standard normal (mean 0, SD 1) — the area under the bell curve to the left of z." },
      { q: "Why 1.96 and not 2?", a: "Exactly 95% in the middle needs 2.5% in each tail, which falls at z = 1.96. Using 2 gives about 95.45% — close, but 1.96 is exact." },
      { q: "My z has more decimals — what then?", a: "Use the Normal Distribution calculator with mean 0 and SD 1 for full precision; the table rounds z to two decimals as printed tables do." },
    ],
  },
  "t-table": {
    about:
      "This interactive t table gives critical t values by degrees of freedom and alpha, computed live from the same quantile function as the t Distribution calculator. It is the table behind small-sample confidence intervals and t-tests, with one- and two-tailed alphas shown together.",
    steps: [
      "Find your degrees of freedom down the side — n − 1 for a one-sample test.",
      "Find your alpha across the top, checking the one-tailed and two-tailed header rows.",
      "Read the critical t: values beyond it are significant at that level.",
      "Watch the bottom ∞ row — it is the standard normal z row.",
    ],
    example:
      "With df = 10 and two-tailed α = 0.05, the critical t is 2.228: a t statistic beyond ±2.228 rejects the null at the 5% level. The ∞ row shows 1.96 for the same alpha, and critical values shrink towards it as df grows — 12.71 at df = 1 down to 1.96 — the t distribution becoming the normal.",
    tips: [
      "The same cell serves one-tailed α and two-tailed 2α; the double header makes this explicit.",
      "Small df means large critical values — small samples must clear a higher bar.",
      "For exact p-values rather than critical-value comparisons, use the P-Value Calculator.",
    ],
    faq: [
      { q: "Which alpha column do I use?", a: "Match your test: two-tailed α = 0.05 for a standard 5% test or 95% interval, read from the two-tailed header row." },
      { q: "Why is there an ∞ row?", a: "Infinite degrees of freedom make t exactly standard normal, so the row repeats z critical values 1.645, 1.96, 2.326 as a limit and a check." },
      { q: "My df is not in the table?", a: "Use the t Distribution calculator for any df, or the nearest lower df row for a slightly conservative critical value." },
    ],
  },
  "distribution-fitting": {
    about:
      "This tool fits your data to normal, exponential, Poisson and lognormal distributions by maximum likelihood, ranks them by AIC and BIC, and reports a Kolmogorov–Smirnov goodness-of-fit result with a chart. It answers “which distribution should I model this with?” from evidence instead of habit.",
    steps: [
      "Paste your data values separated by commas, spaces or new lines.",
      "Read the ranking: lowest AIC wins, with BIC penalising extra parameters more heavily.",
      "Check the fitted parameters and the KS result for the leading candidate.",
      "Look at the chart — the best of four candidates can still be a poor fit.",
    ],
    example:
      "Waiting-time data with mean near its SD and a long right tail typically fit exponential or lognormal far better than normal, whose symmetric curve would assign probability to negative waits. If the top two AIC values differ by less than about 2, the candidates fit almost equally well — choose by subject-matter sense (counts suggest Poisson, lifetimes Weibull-style reasoning) rather than by the second decimal.",
    tips: [
      "AIC differences under about 2 mean a near-tie; over 10 means the loser is essentially ruled out.",
      "KS p-values here are rough because parameters were estimated from the same data.",
      "A good fit describes your data; it does not prove where the data came from.",
    ],
    faq: [
      { q: "AIC or BIC — which ranking?", a: "AIC favours predictive accuracy, BIC favours simpler models more strongly. When they disagree, the simpler model is usually the safer report." },
      { q: "What does the KS D statistic mean?", a: "The largest vertical gap between your data's cumulative proportions and the fitted curve. Small D with a large p-value means the fit is plausible, not proven." },
      { q: "Why only four candidates?", a: "They cover the common textbook shapes. If all four fit poorly — visible in the chart — your data may be a mixture or need a specialist distribution." },
    ],
  },
};
