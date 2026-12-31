/** Shared shape for the written guide shown under every tool on /tools/**.
 *  Content lives in guides-stats.ts, guides-charts-dist.ts and
 *  guides-career.ts, keyed by the tool slug from lib/career-tools.ts.
 *  Every guide is written for its own tool: what it does, how to use it,
 *  a worked example with checked numbers, practical tips and a short FAQ. */
export interface ToolGuideContent {
  /** What the tool does and when to reach for it. */
  about: string;
  /** Step-by-step use, in order. */
  steps: string[];
  /** One worked example with real, checkable numbers. */
  example: string;
  /** Practical tips specific to this tool. */
  tips: string[];
  /** Short FAQ, 3 questions. */
  faq: { q: string; a: string }[];
}
