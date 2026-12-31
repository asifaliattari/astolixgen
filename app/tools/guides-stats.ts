import type { ToolGuideContent } from "./guide-types";

/** Guides for the statistics calculators (averages, spread, counting,
 *  relationships). Example numbers were checked by hand/calculation. */
export const STATS_GUIDES: Record<string, ToolGuideContent> = {
  "descriptive-statistics": {
    about:
      "This calculator summarises one list of numbers completely: centre (mean, median, mode), spread (range, quartiles, IQR, variance, standard deviation, coefficient of variation, standard error) and shape (skewness, kurtosis). Use it when an assignment or report asks for a full descriptive summary and you want every value, with working, from a single paste instead of running five separate tools.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines — pasting a column straight from Excel works.",
      "Check the count and the invalid-entry count first, so you know every value was read.",
      "Read centre, spread and shape together rather than copying one number in isolation.",
      "Use the copy-results button to take the summary into your assignment or report.",
    ],
    example:
      "For the marks 62, 71, 58, 84, 77 the count is 5 and the mean is (62+71+58+84+77)/5 = 352/5 = 70.4. Sorted as 58, 62, 71, 77, 84, the median is the middle value, 71, and the range is 84 − 58 = 26. Mean and median sitting close together suggests the marks are roughly symmetric, with no single mark dragging the average away.",
    tips: [
      "Report the median and IQR alongside the mean whenever the data are skewed.",
      "Variance and SD here are sample values (divided by n − 1); use the dedicated tools for population versions.",
      "One extreme value moves the mean and SD a long way — check outliers before reporting.",
    ],
    faq: [
      { q: "Sample or population standard deviation?", a: "This page shows the sample version (n − 1 in the denominator), which is what most courses and reports expect when your data are a sample from something larger." },
      { q: "What if there is no mode?", a: "If no value repeats, there is no mode and the tool says so. That is normal for measured data such as heights or times." },
      { q: "How many numbers can I paste?", a: "A whole spreadsheet column is fine. Blank or invalid entries are counted and left out, never silently replaced, so check that count before trusting the summary." },
    ],
  },
  "statistics-calculator": {
    about:
      "This calculator gives summary statistics separately for each group in your data — count, mean, median, sample standard deviation and range per group. It is built for comparisons: classes, treatments, survey groups, branches or months, where one overall average would hide exactly the difference you are looking for.",
    steps: [
      "Enter one row per line as “Group, value” — for example “Class A, 12”.",
      "Keep group names spelled identically for the same group, or they become separate groups.",
      "Compare the group means and medians, then check each group's SD and range for spread.",
      "If one group looks odd, run its values through the histogram or descriptive statistics tool.",
    ],
    example:
      "With rows Class A, 12 / Class A, 15 / Class A, 18 / Class B, 20 / Class B, 22, Class A has count 3, mean 15 and median 15, while Class B has count 2, mean 21 and median 21. The six-point gap between the means is the headline, but Class B's small count is the caution: two values cannot support a strong conclusion on their own.",
    tips: [
      "Always read the count next to a group mean — small groups give unstable averages.",
      "A group with a much larger SD than the others deserves a closer look at its raw values.",
      "Lines that do not follow the “Group, value” pattern are counted and skipped, never filled in.",
    ],
    faq: [
      { q: "Can group names contain spaces?", a: "Yes — “Class A, 12” works because only the last comma separates the name from the value. Just spell the name the same way on every row." },
      { q: "Is the standard deviation sample or population?", a: "Sample (divided by n − 1), matching how grouped course and survey data are usually reported." },
      { q: "What does this tool not show?", a: "The shape inside each group. Group means hide skew and outliers, so plot a group that matters before drawing conclusions." },
    ],
  },
  "mean-median-mode": {
    about:
      "This calculator finds the three averages — mean, median and mode — plus quartiles, IQR and range, and helps you judge which average honestly describes your data. The three can disagree sharply on skewed data, and choosing the wrong one is one of the most common ways a summary misleads.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Compare mean and median: close together suggests symmetry, far apart suggests skew or outliers.",
      "Check the mode, and note if the tool reports none — that happens when nothing repeats.",
      "Use Q1, Q3 and the IQR to describe the middle half of the data in your write-up.",
    ],
    example:
      "For 4, 4, 6, 8, 8, 8, 10 the sum is 48, so the mean is 48/7 ≈ 6.86. The middle (4th) value is 8, so the median is 8, and 8 is also the mode because it appears three times. Here the two small 4s pull the mean below both the median and the mode — a mild left skew you would miss if you reported the mean alone.",
    tips: [
      "For skewed data such as incomes or waiting times, lead with the median and IQR.",
      "The mode is the only average that works for categories, such as the most common shoe size.",
      "Quartiles here use linear interpolation, the same method as Excel's PERCENTILE.INC.",
    ],
    faq: [
      { q: "Can data have two modes?", a: "Yes — if two values tie for most frequent, the data are bimodal, which often means two groups are mixed together and worth separating." },
      { q: "Why is my mean not a value in the data?", a: "The mean is a balance point, not an observed value. The median and mode always come from the data itself; the mean usually does not." },
      { q: "Which average should I report?", a: "Mean for roughly symmetric data, median for skewed data or data with outliers, and mode for categories. Reporting mean and median together is safest." },
    ],
  },
  "measures-of-dispersion": {
    about:
      "This calculator measures how spread out your data are, several ways at once: range, IQR, variance, standard deviation, coefficient of variation and mean absolute deviation, sample and population where both exist. Two data sets can share a mean and behave completely differently — dispersion is what tells them apart.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Start with the range for a quick feel, then the IQR for the spread of the middle half.",
      "Read variance and SD (sample and population) and pick the version your course or report expects.",
      "Use the coefficient of variation when comparing spread across different units or scales.",
    ],
    example:
      "Class X scores 48, 50, 52 (mean 50, range 4) while Class Y scores 20, 50, 80 (mean 50, range 60). The means are identical, but the second class is far more spread out — its sample SD is 30 against about 2 for the first. Any plan based only on “both classes average 50” would treat two very different classes as the same.",
    tips: [
      "Range uses only two values, so one outlier can make it meaningless — prefer the IQR.",
      "SD is in the data's own units; variance is in squared units, which is why SD is reported more.",
      "Spread says nothing about shape — pair this with a histogram when shape matters.",
    ],
    faq: [
      { q: "Which measure of spread should I use?", a: "IQR with the median for skewed data, SD with the mean for roughly symmetric data, and CV when comparing different scales." },
      { q: "Sample or population variance?", a: "Sample divides by n − 1 and suits data drawn from a larger group; population divides by n and suits data that are the complete group." },
      { q: "Can spread be zero?", a: "Only if every value is identical. A zero IQR with a non-zero range means the middle half are equal but the extremes differ." },
    ],
  },
  "standard-deviation": {
    about:
      "This calculator finds the standard deviation of your data — sample (s) and population (σ) — with every step shown and an APA-style reporting line you can paste into a report. Standard deviation is the typical distance of values from the mean, in the data's own units, which is why it is the most reported measure of spread.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Decide sample or population: sample (n − 1) for a sample, population (n) only for the whole group.",
      "Check the mean shown alongside — SD is meaningless without knowing what it spreads around.",
      "Copy the APA-style line (M and SD) into your report if your course uses that format.",
    ],
    example:
      "For 2, 4, 4, 4, 5, 5, 7, 9 the mean is 5. The squared deviations sum to 32, so the population variance is 32/8 = 4 and the population SD is exactly 2. The sample variance divides by 7 instead, giving about 4.57, so the sample SD is about 2.14. Same data, two answers — which one you report depends on whether these eight values are everyone or a sample.",
    tips: [
      "Report mean and SD to the same number of decimal places, as in “M = 32.40, SD = 14.25”.",
      "Only compare SDs measured in the same units; use coefficient of variation across scales.",
      "Squaring makes SD sensitive to outliers — one wild value can double it.",
    ],
    faq: [
      { q: "Why divide by n − 1 for a sample?", a: "A sample's values sit closer to their own mean than to the true population mean, so dividing by n would underestimate spread. The n − 1 correction (Bessel's correction) fixes that bias." },
      { q: "What does an SD of 2 actually mean?", a: "Values typically sit about 2 units from the mean. For roughly normal data, about 68% of values fall within one SD of the mean." },
      { q: "Can SD be larger than the mean?", a: "Yes, with very spread or skewed data such as incomes. That is a signal to check the shape and consider reporting the median and IQR too." },
    ],
  },
  variance: {
    about:
      "This calculator finds the variance of your data — sample and population — with the mean, standard error and mean absolute deviation alongside and the working shown. Variance is the average squared distance from the mean: the quantity that standard deviation, ANOVA and most of inferential statistics are built on.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Choose sample variance (n − 1) for sampled data or population variance (n) for a complete group.",
      "Read the standard deviation too if you need spread in the original units.",
      "Check the mean absolute deviation for a spread measure that squaring has not inflated.",
    ],
    example:
      "For 2, 4, 4, 4, 5, 5, 7, 9 the mean is 5 and the deviations are −3, −1, −1, −1, 0, 0, 2, 4. Squaring and adding gives 9+1+1+1+0+0+4+16 = 32. Population variance is 32/8 = 4; sample variance is 32/7 ≈ 4.57. The units are squared (marks², cm²), which is why reports usually quote the square root, the SD.",
    tips: [
      "Most coursework wants sample variance unless the data are stated to be the whole population.",
      "One extreme value inflates variance heavily because its deviation is squared.",
      "Variance of a sum of independent variables adds up — that property is why it matters so much in theory.",
    ],
    faq: [
      { q: "Variance or standard deviation in my report?", a: "Usually SD, because it is in the original units. Variance is what you use inside further calculations such as ANOVA." },
      { q: "Why square the deviations at all?", a: "Squaring makes every deviation positive and penalises large ones more, and it gives variance its useful adding-up property for independent variables." },
      { q: "Can variance be negative?", a: "No. It is an average of squares, so it is zero only when all values are equal and positive otherwise." },
    ],
  },
  "coefficient-of-variation": {
    about:
      "This calculator finds the coefficient of variation (CV): the standard deviation divided by the mean, as a percentage. Because the units cancel, the CV compares relative spread between data sets measured on completely different scales — heights against weights, or the same measure in two countries using different units.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Read the mean and SD first, then the CV as their ratio in percent.",
      "Compare CVs across data sets to judge which is relatively more variable.",
      "Check the mean is not near zero before trusting the percentage.",
    ],
    example:
      "A filling machine with mean 500 ml and SD 5 ml has CV = 5/500 × 100 = 1% — very consistent. A hand-poured process with mean 50 ml and the same SD of 5 ml has CV = 10%. The absolute spread is identical, but relative to what is being filled, the hand process varies ten times as much — exactly the comparison raw SDs cannot make.",
    tips: [
      "Under about 10% is usually low variability and above 30% high, but judge against your field's norms.",
      "CV makes no sense on interval scales like temperature in °C, where zero is arbitrary.",
      "Two data sets can share a CV with completely different shapes — check a histogram too.",
    ],
    faq: [
      { q: "Why does CV break down near a zero mean?", a: "Dividing by a tiny mean makes the percentage explode, so small changes in the mean swing the CV wildly. Use SD or IQR instead." },
      { q: "Does CV use sample or population SD?", a: "It follows the SD you are reporting; for sampled data the sample SD is the usual choice, and the tool shows its working so you can see which." },
      { q: "Can CV be negative?", a: "Only if the mean is negative, which usually means CV is the wrong tool for that data. For positive measurements it is always positive." },
    ],
  },
  average: {
    about:
      "This calculator finds the average (arithmetic mean) of any list of numbers, showing the sum, the count and the division step by step. It is the right tool for marks, prices, measurements and any quantity where values add up — and the working is shown so you can check it against your own calculation.",
    steps: [
      "Type or paste your numbers separated by commas, spaces or new lines.",
      "Check the count matches how many values you meant to enter.",
      "Read the sum, then the mean as sum divided by count.",
      "If one value is far from the rest, compare with the median before quoting the average.",
    ],
    example:
      "For 4, 8, 15, 16, 23, 42 the sum is 108 and the count is 6, so the average is 108/6 = 18. Notice that five of the six values are below 18 — the single 42 pulls the average up. That is the average working correctly and still describing the “typical” value poorly, which is when the median (15.5 here) tells the better story.",
    tips: [
      "Averaging codes, ranks or categories gives a number with no meaning — average only real quantities.",
      "To combine two averages, weight them by their counts; never average the averages directly.",
      "Keep full precision until the final step, then round once for reporting.",
    ],
    faq: [
      { q: "Average and mean — same thing?", a: "In everyday use, yes: “average” almost always means the arithmetic mean. Median and mode are also averages in the statistical sense." },
      { q: "How do I average percentages?", a: "Only directly if each percentage is based on the same total. Otherwise convert back to counts, add, and divide by the combined total." },
      { q: "What if my numbers include decimals or negatives?", a: "Both work — the formula is unchanged. Just make sure negative values are real measurements, not codes for missing data." },
    ],
  },
  "sample-mean": {
    about:
      "This calculator finds the mean of a sample together with its standard error (SEM), which measures how far the sample mean typically sits from the true population mean. It is the pair you need whenever a sample is being used to estimate something about a larger group, as in surveys and experiments.",
    steps: [
      "Paste your sample values separated by commas, spaces or new lines.",
      "Read the sample mean x̄ as your estimate of the population mean μ.",
      "Read the SEM = s/√n as the typical size of the estimation error.",
      "Use mean ± about 2 SEM as a rough 95% range for the population mean.",
    ],
    example:
      "For the sample 12, 15, 14, 16, 13 the mean is 70/5 = 14 and the sample SD is about 1.58, so the SEM is 1.58/√5 ≈ 0.71. That says repeated samples of five would typically give means within about 0.71 of the true mean, and roughly 95% of them within about 1.42. Quadrupling the sample to 20 would halve the SEM — precision grows with √n, not n.",
    tips: [
      "SEM describes the mean's precision; SD describes the data's spread. Do not swap them in reports.",
      "A biased sample gives a precisely wrong answer — SEM cannot fix unrepresentative sampling.",
      "To halve the standard error you must quadruple the sample size.",
    ],
    faq: [
      { q: "What is the difference between SD and SEM?", a: "SD is how much individual values vary; SEM is how much the sample mean would vary across repeated samples. SEM is always smaller and shrinks as n grows." },
      { q: "When is the ±2 SEM range valid?", a: "As an approximation when the sample is reasonably large or the data roughly normal. For small samples use the t distribution for an exact interval." },
      { q: "Does a bigger sample change the mean?", a: "It changes the estimate slightly each time, but its main effect is shrinking the SEM, so the estimate sits closer to the true mean." },
    ],
  },
  "geometric-mean": {
    about:
      "This calculator finds the geometric mean — the n-th root of the product of your values — the correct average for growth rates, ratios, percentages and index numbers, anywhere quantities multiply rather than add. Using the arithmetic mean on growth rates systematically overstates the result.",
    steps: [
      "Enter positive values only; zero or negative values have no geometric mean.",
      "For growth rates, enter growth factors (10% growth is 1.10, a 10% fall is 0.90), not percentages.",
      "Read the geometric mean, then subtract 1 and multiply by 100 to get average growth in percent.",
      "Compare with the arithmetic mean — a big gap means very spread-out values.",
    ],
    example:
      "An investment grows 10% one year (×1.10), falls 10% the next (×0.90) and grows 20% the third (×1.20). The product is 1.10 × 0.90 × 1.20 = 1.188, and the cube root is about 1.059, so average growth is about 5.9% a year. The arithmetic mean of +10, −10, +20 is 6.7%, which overstates it — compounding 6.7% three times gives more than the actual 18.8% total.",
    tips: [
      "Always convert percentages to factors before averaging growth.",
      "Geometric mean is always less than or equal to the arithmetic mean for positive data.",
      "For ordinary measurements that add together, the arithmetic mean is still the right choice.",
    ],
    faq: [
      { q: "Why can't values be zero or negative?", a: "The product and its root stop behaving as an average — a single zero forces the geometric mean to zero whatever the other values are." },
      { q: "Where else is geometric mean used?", a: "Average ratios, index numbers, sound levels and any scale where equal ratios should count equally rather than equal differences." },
      { q: "How is it calculated for many values?", a: "Equivalently, average the logarithms of the values and exponentiate — the tool's working shows the product-and-root form." },
    ],
  },
  "harmonic-mean": {
    about:
      "This calculator finds the harmonic mean — n divided by the sum of the reciprocals — the correct average for rates with a fixed numerator, such as average speed over equal distances or average price per unit when spending equal amounts. It is the smallest of the three classical means and the one most often forgotten.",
    steps: [
      "Enter positive rates only; zero or negative values have no harmonic mean.",
      "Check the setup: harmonic mean fits equal distances (or equal amounts spent), not equal times.",
      "Read the result and compare it with the arithmetic mean of the same values.",
      "If the result looks surprisingly small, look for one small value dominating it.",
    ],
    example:
      "You drive 60 km at 40 km/h (1.5 hours) and return 60 km at 60 km/h (1 hour). Total distance 120 km over 2.5 hours gives an average speed of 48 km/h — exactly the harmonic mean, 2/(1/40 + 1/60) = 48. The arithmetic mean, 50 km/h, is wrong because you spent longer travelling at the slower speed.",
    tips: [
      "Equal distances: harmonic mean. Equal times: arithmetic mean. The setup decides.",
      "Harmonic ≤ geometric ≤ arithmetic mean, always, for positive data.",
      "Average price per unit when spending a fixed amount each time is also a harmonic mean.",
    ],
    faq: [
      { q: "Why is the harmonic mean so small?", a: "Reciprocals make small values count heavily — 1/40 is much bigger than 1/60 — which matches reality: slow stretches take more of your time." },
      { q: "Where is it used besides speed?", a: "Fuel economy averaged over equal distances, electrical resistors in parallel, and the F1 score in machine learning all use harmonic means." },
      { q: "Can I include a zero rate?", a: "No — division by zero. A zero speed over a fixed distance means never arriving, so no finite average exists." },
    ],
  },
  percentile: {
    about:
      "This calculator works in both directions: the value at any percentile of your data, and the percentile rank of any value. Percentiles are how exam results, growth charts and performance benchmarks are reported — “75th percentile” says where a value stands in the group, which a raw score alone cannot.",
    steps: [
      "Paste your data separated by commas, spaces or new lines.",
      "Enter a percentile p (0–100) to get the value at that percentile, with interpolation shown.",
      "Or enter a value to get its percentile rank within the data.",
      "Note the method if reporting: linear interpolation, as in Excel's PERCENTILE.INC.",
    ],
    example:
      "For the ten scores 10, 20, 30, …, 100, the 75th percentile position is (10 − 1) × 0.75 = 6.75 in zero-based sorted order — three-quarters of the way from the 7th value (70) to the 8th (80) — giving 77.5. So about 75% of scores fall at or below 77.5, even though nobody scored exactly that. Percentiles interpolate; they need not be observed values.",
    tips: [
      "Percentile rank is not a percentage score: 75th percentile means you beat about 75% of the group.",
      "Different textbooks define percentiles slightly differently, so small differences between tools are normal.",
      "Quartiles are just percentiles: Q1 is the 25th, the median the 50th, Q3 the 75th.",
    ],
    faq: [
      { q: "What does the 90th percentile mean?", a: "About 90% of values fall at or below it and about 10% above it. It is a position in the group, not 90% of the maximum." },
      { q: "Why does the tool interpolate?", a: "With n values there are only n observed positions, but percentiles can fall between them. Linear interpolation, Excel's PERCENTILE.INC method, fills the gap proportionally." },
      { q: "How is percentile rank counted?", a: "With the standard (values below + 0.5 × values equal) / n rule, so ties share the middle of their tied positions." },
    ],
  },
  probability: {
    about:
      "This calculator works out unions, intersections, conditional probabilities and Bayes' theorem from the probabilities you enter, each with its formula and substitution shown. It is built for the standard two-event problems in probability courses, where the hard part is choosing the right rule rather than the arithmetic.",
    steps: [
      "Enter P(A) and P(B), each between 0 and 1.",
      "Enter P(A ∩ B) if known, or P(B | A) for Bayes' theorem, as the fields direct.",
      "Read each result with its formula, and check the independence note.",
      "Fix any flagged values — for example P(A ∩ B) can never exceed the smaller of P(A) and P(B).",
    ],
    example:
      "If P(A) = 0.3, P(B) = 0.4 and P(A ∩ B) = 0.12, then P(A ∪ B) = 0.3 + 0.4 − 0.12 = 0.58, and P(A | B) = 0.12/0.4 = 0.3. Because P(A ∩ B) equals P(A) × P(B) = 0.12 exactly, these events are independent — knowing B happened does not change A's probability, as P(A | B) = P(A) confirms.",
    tips: [
      "Add probabilities for “or” only after subtracting the overlap counted twice.",
      "Bayes' theorem turns P(B | A) into P(A | B) using the prior P(A) — base rates matter.",
      "A positive test for a rare condition can still be more likely false than true; Bayes shows why.",
    ],
    faq: [
      { q: "What does Bayes' theorem actually do?", a: "It updates a prior belief with evidence: P(A | B) = P(B | A) × P(A) / P(B). A test result means little without knowing how common the condition was to start with." },
      { q: "How do I know if events are independent?", a: "Check whether P(A ∩ B) equals P(A) × P(B). If it differs, the events are not independent and the product rule does not apply." },
      { q: "Why did the tool flag my inputs?", a: "Probabilities must lie between 0 and 1 and satisfy rules such as P(A ∩ B) ≤ min(P(A), P(B)). A flag means the entered numbers cannot describe any real pair of events." },
    ],
  },
  combinations: {
    about:
      "This calculator finds nCr — how many ways to choose r items from n when order does not matter — with and without repetition, showing the cancelled factorial working. Teams, committees, hands of cards and lottery tickets are combinations; rankings and passwords are not.",
    steps: [
      "Enter n, the total items available, and r, how many you choose.",
      "Choose “without repetition” if each item can be used once, “with repetition” if it can repeat.",
      "Read the count and follow the cancelled product in the working.",
      "If order should matter, switch to the permutations calculator instead.",
    ],
    example:
      "Choosing a 3-person committee from 10 people: order does not matter, so the count is C(10, 3) = (10 × 9 × 8)/(3 × 2 × 1) = 720/6 = 120 committees. With repetition allowed — say 3 scoops from 5 flavours, repeats allowed — the count is C(5 + 3 − 1, 3) = C(7, 3) = 35 combinations of flavours.",
    tips: [
      "Ask “does order matter?” first — it is the whole difference between combinations and permutations.",
      "C(n, r) equals C(n, n − r): choosing 3 to include is choosing 7 to leave out.",
      "The tool multiplies the cancelled product, so results stay exact where raw factorials would overflow.",
    ],
    faq: [
      { q: "Combinations or permutations for a password?", a: "Permutations with repetition — order matters and digits repeat. A 3-digit code from 10 digits has 10³ = 1,000 possibilities, not C(10, 3)." },
      { q: "What does “with repetition” mean here?", a: "The same item can be chosen more than once, as with ice-cream scoops. The formula becomes C(n + r − 1, r)." },
      { q: "Why is C(10, 0) equal to 1?", a: "There is exactly one way to choose nothing. The same logic gives C(n, n) = 1: one way to choose everything." },
    ],
  },
  permutations: {
    about:
      "This calculator finds nPr — how many ways to arrange r items chosen from n when different orders count as different — with and without repetition, showing the cancelled factorial working. Rankings, race results, codes and seating plans are permutations.",
    steps: [
      "Enter n, the total items available, and r, how many positions you fill.",
      "Choose “without repetition” if each item is used once, “with repetition” if items can repeat.",
      "Read the count and follow the falling product in the working.",
      "If order should not matter, switch to the combinations calculator instead.",
    ],
    example:
      "Gold, silver and bronze medals among 10 runners: order matters, so the count is P(10, 3) = 10 × 9 × 8 = 720 possible podiums — six times the 120 unordered triples, because each set of three runners can stand on the podium in 3! = 6 orders. With repetition, a 3-digit code from 5 symbols has 5³ = 125 possibilities.",
    tips: [
      "P(n, r) = C(n, r) × r! — choose the items, then arrange them.",
      "With repetition each of the r positions has n choices, giving n^r.",
      "Factorials grow extremely fast; the cancelled product keeps results exact for student-sized problems.",
    ],
    faq: [
      { q: "Permutations or combinations for a team?", a: "Combinations — a team of Ali, Sara and Omar is the same team in any order. Use permutations only when the order itself creates a different outcome." },
      { q: "What is 0! and why is it 1?", a: "There is exactly one way to arrange zero items — the empty arrangement — and defining 0! = 1 keeps formulas like P(n, n) = n! working." },
      { q: "How fast do permutations grow?", a: "Very fast: arranging just 10 distinct items gives 10! = 3,628,800 orders, and 20 items gives about 2.4 × 10¹⁸." },
    ],
  },
  correlation: {
    about:
      "This calculator finds Pearson's r and Spearman's rho for paired data, with interpretation and working shown. Correlation measures how strongly two variables move together on a −1 to +1 scale — the first question in most investigations of relationships between measurements.",
    steps: [
      "Enter variable X values and variable Y values in matching order, one pair per position.",
      "Check both lists have the same count, or pairs will not line up.",
      "Read Pearson's r for straight-line strength and Spearman's rho for ranked, monotonic strength.",
      "Look at a scatter chart of the same data before interpreting either number.",
    ],
    example:
      "For X = 1, 2, 3, 4 and Y = 2, 4, 5, 8, Pearson's r is about 0.98 — a very strong upward line — and r² ≈ 0.96, so about 96% of Y's variation is accounted for by its straight-line relationship with X. That still does not prove X causes Y; a third factor could drive both, which is why the scatter plot and the context matter as much as r.",
    tips: [
      "Spearman ranks the data first, so it handles curves and resists outliers better than Pearson.",
      "r near 0 means no straight-line relationship — a perfect U-shape can still score near zero.",
      "One outlier pair can create or destroy a Pearson correlation; always plot the data.",
    ],
    faq: [
      { q: "What counts as a strong correlation?", a: "As a rough guide |r| above 0.7 is strong, 0.4–0.7 moderate and below 0.4 weak, but fields differ — in some sciences 0.3 is important." },
      { q: "Does correlation prove causation?", a: "Never on its own. Both variables may follow a third factor, or the causation may run the other way. Experiments or careful design are needed for causal claims." },
      { q: "Pearson or Spearman for my data?", a: "Pearson for roughly straight-line relationships between measurements; Spearman for ranks, curved-but-steady relationships, or data with outliers." },
    ],
  },
  outliers: {
    about:
      "This calculator flags values that do not belong with the rest of your data, using Tukey's fences and Z-scores, and lists every value's Z-score so you can judge for yourself. Finding outliers is a data-cleaning step, not a deletion licence — flagged values need investigation first.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Read Q1, Q3 and the IQR, then the Tukey fences Q1 − 1.5×IQR and Q3 + 1.5×IQR.",
      "Check which values fall outside the fences and how large their Z-scores are.",
      "Investigate each flagged value — typo, different group, or genuine extreme — before deciding.",
    ],
    example:
      "For 10, 11, 12, 13, 14, 15, 100 the quartiles are Q1 = 11.5 and Q3 = 14.5, so the IQR is 3 and the upper fence is 14.5 + 1.5 × 3 = 19. The value 100 sits far beyond it and is flagged, while 10–15 all pass. Deleting 100 changes the mean from about 25 to 12.5 — which is exactly why the decision must be reported, not made silently.",
    tips: [
      "An outlier may be the most interesting value in the data, not a mistake.",
      "Tukey fences resist outliers because quartiles barely move; Z-scores use the mean and SD, which outliers inflate.",
      "State in your assignment what you did with flagged values and why.",
    ],
    faq: [
      { q: "Should I delete outliers?", a: "Only with a reason: a recording error, or a value from a different population. Genuine extremes should usually stay, with median-based summaries reported alongside." },
      { q: "What Z-score counts as an outlier?", a: "|z| ≥ 2 is unusual and |z| ≥ 3 is a strong signal for roughly normal data, but with skewed data many genuine values exceed 2." },
      { q: "Why do the two methods disagree sometimes?", a: "They measure different things: fences use quartiles, Z-scores use mean and SD. On skewed data the fence method is usually the more trustworthy of the two." },
    ],
  },
  "mean-absolute-deviation": {
    about:
      "This calculator finds the mean absolute deviation (MAD): the average distance of each value from the mean, in the data's own units and without squaring. It is the most intuitive measure of spread — literally “on average, values sit this far from the mean” — which makes it ideal for teaching and plain-language reports.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Read the mean, then each value's absolute distance from it in the working.",
      "The MAD is those distances added and divided by n.",
      "Compare with the standard deviation if your course expects both.",
    ],
    example:
      "For 2, 4, 6, 8 the mean is 5. The absolute deviations are |2−5| = 3, |4−5| = 1, |6−5| = 1 and |8−5| = 3, summing to 8, so the MAD is 8/4 = 2. In words: values sit on average 2 units from the mean. The sample SD of the same data is about 2.58 — larger, because squaring gives the far values extra weight.",
    tips: [
      "MAD and SD answer slightly different questions and are not interchangeable in formulas.",
      "Because nothing is squared, MAD is less inflated by one extreme value than SD.",
      "Do not confuse this MAD (about the mean) with the median absolute deviation — a different tool here.",
    ],
    faq: [
      { q: "MAD or standard deviation for my assignment?", a: "Whichever your course specifies. SD is more common in further statistics; MAD is clearer to explain to non-statisticians." },
      { q: "Why take absolute values?", a: "Deviations above and below the mean would otherwise cancel to zero. Absolute values (or squaring, for variance) make every distance count positively." },
      { q: "Can MAD be zero?", a: "Only when every value equals the mean — that is, all values are identical." },
    ],
  },
  "median-absolute-deviation": {
    about:
      "This calculator finds the median absolute deviation: the median distance from the median, the robust measure of spread that wild values barely move. It also shows the scaled MAD (× 1.4826), which estimates the standard deviation for roughly normal data without letting outliers inflate it.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines.",
      "Read the median, then the absolute deviation of each value from that median.",
      "The MAD is the median of those deviations.",
      "Use the scaled MAD when you need an SD-like figure that outliers cannot distort.",
    ],
    example:
      "For 1, 2, 3, 4, 100 the median is 3 and the absolute deviations are 2, 1, 0, 1, 97, whose median is 1 — so the MAD is 1, describing the tight cluster 1–4 and ignoring the 100. The sample SD of the same data is about 43, dominated entirely by that one value. Which number describes “the spread” depends on whether 100 is real or an error.",
    tips: [
      "Both ingredients — median and median-of-deviations — resist outliers, so MAD is doubly robust.",
      "Scaled MAD × 1.4826 estimates SD only for roughly normal data; do not apply it blindly to skewed data.",
      "MAD is zero when more than half the values equal the median — correct, but useless as spread then.",
    ],
    faq: [
      { q: "Mean MAD or median MAD?", a: "Mean absolute deviation averages distances from the mean; median absolute deviation takes the median distance from the median. The median version is the robust one used in outlier detection." },
      { q: "Where is median MAD used?", a: "Robust statistics and modified Z-scores for outlier flagging, especially with skewed measurements where mean and SD mislead." },
      { q: "Why 1.4826?", a: "For normal data the population MAD equals about 0.6745σ, and 1/0.6745 ≈ 1.4826, so multiplying converts MAD to an SD estimate." },
    ],
  },
  "skewness-kurtosis": {
    about:
      "This calculator measures the shape of your distribution: skewness (asymmetry) and excess kurtosis (tail weight), sample and population, with interpretation. Shape decides which summaries and tests are safe — strongly skewed data need medians, transformations or non-parametric methods instead of mean-based ones.",
    steps: [
      "Paste your numbers separated by commas, spaces or new lines — more data gives steadier shape measures.",
      "Read skewness: near 0 symmetric, positive a long right tail, negative a long left tail.",
      "Read excess kurtosis: 0 matches the normal distribution, positive means heavier tails.",
      "Confirm the shape with a histogram before acting on either number.",
    ],
    example:
      "For 1, 1, 1, 2, 3, 10 the mean is 3 but the median is only 1.5 — the single 10 drags the mean right, the classic sign of positive skew, and the calculator's skewness is strongly positive. Reporting “average 3” for this data would misdescribe five of the six values; median 1.5 with the range tells the honest story.",
    tips: [
      "Beyond about ±0.5 skewness is clearly visible; beyond ±1 it is substantial.",
      "Both measures are very sensitive to outliers — one wild value can dominate them.",
      "Skewness needs at least 3 values and kurtosis at least 4, and both need far more to be stable.",
    ],
    faq: [
      { q: "What does excess kurtosis mean?", a: "Kurtosis minus 3, so the normal distribution scores 0. Positive excess means heavier tails and more outliers than normal; negative means lighter tails." },
      { q: "My data are skewed — now what?", a: "Report median and IQR, consider a log transformation for positive skewed data, and prefer tests that do not assume normality." },
      { q: "Sample or population values?", a: "Sample versions correct for small samples and are what most software reports by default; population versions describe the data as the complete group." },
    ],
  },
  odds: {
    about:
      "This calculator converts between odds and probability in both directions, with the working shown. Odds compare wins to losses while probability compares wins to all outcomes — confusing the two is a classic error in betting, medicine and risk communication.",
    steps: [
      "Enter odds as “a to b” (a wins for every b losses) to get the probability a/(a+b).",
      "Or enter a probability between 0 and 1 to get odds p/(1−p).",
      "Read the decimal-odds form if you are comparing with bookmaker-style quotes.",
      "Check which direction you need before quoting the result.",
    ],
    example:
      "Odds of 3 to 2 mean 3 wins for every 2 losses, so the probability is 3/(3+2) = 0.6, or 60%. Going the other way, a probability of 0.6 gives decimal odds of 0.6/(1 − 0.6) = 1.5. Note how “3 to 2” sounds stronger than 60% — that framing effect is why odds and probabilities must never be swapped in a report.",
    tips: [
      "Odds of 1 to 1 mean probability 0.5 — an even chance, not certainty.",
      "In medicine, odds ratios are not risk ratios; converting properly matters when outcomes are common.",
      "A certain event (p = 1) has no finite odds, and an impossible one (p = 0) has odds of zero.",
    ],
    faq: [
      { q: "Odds for versus odds against?", a: "“3 to 2 for” means 3 wins per 2 losses (p = 0.6). “3 to 2 against” reverses it (p = 0.4). The tool labels which you entered — check before quoting." },
      { q: "What are decimal odds?", a: "The ratio p/(1−p) written as one number: 1.5 for p = 0.6. It is the form many bookmakers quote, though their prices include a margin." },
      { q: "Why do statisticians use odds at all?", a: "Odds behave multiplicatively in logistic regression and Bayes' theorem, which makes modelling easier than working with probabilities directly." },
    ],
  },
  "markov-chain": {
    about:
      "This calculator follows a Markov chain: enter the transition matrix and a starting vector to get the probability distribution after n steps and the long-run steady state. Markov chains model systems where the next state depends only on the current one — weather, brand switching, queues and page-rank style processes.",
    steps: [
      "Enter the transition matrix P, one row per current state; every row must add to 1.",
      "Enter the starting vector v₀ — probabilities that also add to 1.",
      "Set the number of steps n and read the nth-step probability vector.",
      "Read the steady-state vector π, the long-run fraction of time in each state.",
    ],
    example:
      "With P = [[0.7, 0.3], [0.4, 0.6]] — from state 1 you stay with probability 0.7, from state 2 you move to state 1 with probability 0.4 — the steady state solves π·P = π and gives π ≈ (0.571, 0.429). In the long run the chain spends about 57% of steps in state 1 and 43% in state 2, whatever state it started in.",
    tips: [
      "Rows are “from”, columns are “to” — transposing the matrix is the most common input error.",
      "Check each row sums to 1 before running; the tool flags rows that do not.",
      "Periodic chains that cycle forever have no single steady state, and the tool says so.",
    ],
    faq: [
      { q: "What does the steady state mean in practice?", a: "The long-run proportions: if the chain ran for a very long time, about π₁ of steps would be in state 1, π₂ in state 2, and so on." },
      { q: "Does the starting state matter?", a: "For the first steps, yes. For an aperiodic, irreducible chain the steady state is the same from any start — that is its power." },
      { q: "How is the steady state found here?", a: "By repeatedly applying v·P until the vector stops changing, which converges for well-behaved chains and reveals periodic ones when it does not settle." },
    ],
  },
};
