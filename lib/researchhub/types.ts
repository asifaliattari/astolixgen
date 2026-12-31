/**
 * Shery ResearchHub AI — core data types.
 *
 * Phase 0 is LOCAL-FIRST: there is no server account or database on
 * astolixgen.com, so projects live only in the visitor's browser
 * (localStorage, see store.ts). The types are written so a future
 * server backend can replace the store without rewriting the UI.
 * Nothing here is ever uploaded.
 */

export type HubHypothesis = {
  id: string;
  nullHypothesis: string;
  alternativeHypothesis: string;
};

export type HubDataset = {
  id: string;
  name: string;
  url: string;
  source: string;
  description?: string;
};

export type HubMethodology = {
  approach?: string;
  design?: string;
  population?: string;
  sampling?: string;
  sampleSize?: number;
  instruments?: string[];
  analysisGoal?: string;
  analysisTests?: string[];
  ethics?: string[];
  savedAt?: string;
};
export type ResearchLevel =
  | "High school"
  | "Undergraduate"
  | "Masters"
  | "PhD"
  | "Independent researcher";

export type ReferenceStatus = "unverified" | "verified" | "mismatch" | "not-found";

export type HubReference = {
  id: string;
  authors: string;
  year: string;
  title: string;
  venue?: string;
  doi?: string;
  url?: string;
  /** Verification status — set by the Citation Checker (Phase 4). Until
   * then every hand-entered reference stays "unverified". */
  status: ReferenceStatus;
  note?: string;
};

export type HubNote = {
  id: string;
  title: string;
  body: string;
  updatedAt: string; // ISO date
};

export type HubThesis = {
  deadline?: string;
  milestones: { id: string; label: string; done: boolean; date?: string }[];
  chapterTargets: { section: string; target: number }[];
};

export type HubSimilarityReport = {
  id: string;
  /** Turnitin, iThenticate, or another provider — recorded from a report the student already has. */
  provider: string;
  percent: number;
  date: string;
  notes?: string;
};

export type HubJournal = {
  id: string;
  name: string;
  url: string;
  source: string;
  note?: string;
};

export type HubIntegrity = {
  /** How the student used AI, in their own words — a declaration, not a verdict. */
  aiUse?: string;
  checkedAt?: string;
  citedButMissing?: number;
  uncitedRefs?: number;
  overlapSentences?: number;
};

export type HubProject = {
  id: string;
  title: string;
  discipline: string;
  level: ResearchLevel;
  /** The research interest in the student's own words. */
  interest: string;
  /** What the student wants the research to achieve. */
  objective: string;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
  references: HubReference[];
  notes: HubNote[];
  /** Chosen topic, once the Topic Finder (Phase 1) has helped pick one. */
  topic?: string;
  /** Chosen research gap, once the Gap Finder (Phase 2) has suggested one. */
  researchGap?: string;
  researchQuestions?: string[];
  /** Hypotheses built in Phase 3 (null + alternative pairs). */
  hypotheses?: HubHypothesis[];
  /** Datasets saved from the Dataset Finder (Phase 3). */
  datasets?: HubDataset[];
  /** Methodology choices, once the Methodology Builder (Phase 3) is saved. */
  methodology?: HubMethodology;
  /** Section drafts written in the Writing Workspace (Phase 4). */
  writing?: Record<string, string>;
  /** Thesis plan: deadline, milestones, chapter word targets (Phase 4). */
  thesis?: HubThesis;
  /** Integrity check results + AI-use declaration (Phase 5). */
  integrity?: HubIntegrity;
  /** Similarity reports recorded from the student's own reports (Phase 5). */
  similarityReports?: HubSimilarityReport[];
  /** Journals saved from the Journal Finder (Phase 5). */
  journals?: HubJournal[];
};

export const RESEARCH_LEVELS: ResearchLevel[] = [
  "High school",
  "Undergraduate",
  "Masters",
  "PhD",
  "Independent researcher",
];

export const DISCIPLINES = [
  "Computer Science & AI",
  "Engineering",
  "Medicine & Health Sciences",
  "Education",
  "Business & Management",
  "Social Sciences",
  "Natural Sciences",
  "Environmental & Climate Studies",
  "Law",
  "Other",
];

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
