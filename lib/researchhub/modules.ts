/**
 * Shery ResearchHub AI — the 23 approved modules and their phases.
 * A module's status is "available" only when its phase is built.
 * Everything else is honestly labelled with the phase it arrives in —
 * the dashboard never shows a fake button for unbuilt work.
 */

export type ModuleStatus = "available" | "coming";

export type ResearchModule = {
  id: string;
  n: number;
  name: string;
  phase: number;
  status: ModuleStatus;
  desc: string;
};

export const PHASES: { n: number; name: string; note: string }[] = [
  { n: 0, name: "Foundation & workspace", note: "Project management, notes and the workspace shell." },
  { n: 1, name: "Research discovery", note: "Topic Finder, literature search and author discovery." },
  { n: 2, name: "Literature intelligence", note: "Gap Finder, literature review help and paper comparison." },
  { n: 3, name: "Methods & data", note: "Questions, methodology, datasets and statistics." },
  { n: 4, name: "Writing & citations", note: "Writing workspace, LaTeX, citations and export." },
  { n: 5, name: "Integrity & readiness", note: "Integrity checks, journal finder and final review." },
  { n: 6, name: "Collaboration", note: "Shared projects and institutional features (needs an approved backend)." },
];

export const MODULES: ResearchModule[] = [
  { id: "topic-finder", n: 1, name: "AI Research Topic Finder", phase: 1, status: "available", desc: "Topic ideas grounded in real published literature, matched to level, discipline, interests and resources." },
  { id: "literature-search", n: 2, name: "Global Academic Literature Search", phase: 1, status: "available", desc: "Search real papers across OpenAlex and Crossref — title, authors, year, citations, open-access links." },
  { id: "author-discovery", n: 3, name: "Similar Research & Author Discovery", phase: 1, status: "available", desc: "Find similar studies and the authors working on the same questions." },
  { id: "gap-finder", n: 4, name: "Research Gap Finder", phase: 2, status: "available", desc: "Gaps from real publications, author-reported limitations and evidence matrices — never invented." },
  { id: "literature-review", n: 5, name: "Literature Review Assistant", phase: 2, status: "available", desc: "Organise what previous studies found, how they did it and what is still uncertain." },
  { id: "paper-comparison", n: 6, name: "Research Paper Comparison", phase: 2, status: "available", desc: "Compare papers side by side: method, sample, findings, limitations." },
  { id: "pdf-assistant", n: 7, name: "PDF Research Assistant", phase: 4, status: "available", desc: "Read a research PDF in the browser and work with its text — nothing uploaded." },
  { id: "question-builder", n: 8, name: "Research Question & Hypothesis Builder", phase: 3, status: "available", desc: "Turn a topic into clear research questions and testable hypotheses." },
  { id: "methodology-builder", n: 9, name: "Research Methodology Builder", phase: 3, status: "available", desc: "Design, sampling, instruments and analysis steps for the chosen method." },
  { id: "dataset-finder", n: 10, name: "Dataset Finder", phase: 3, status: "available", desc: "Find real public datasets for the research question." },
  { id: "statistics", n: 11, name: "Statistical & Data Analysis", phase: 3, status: "available", desc: "Descriptive statistics and charts from the student's own data — real numbers only." },
  { id: "writing-workspace", n: 12, name: "Academic Writing Workspace", phase: 4, status: "available", desc: "Draft the paper section by section, with the project's references at hand." },
  { id: "latex-studio", n: 13, name: "LaTeX Studio", phase: 4, status: "available", desc: "Write LaTeX with templates and checks; compile in Overleaf or TeXstudio." },
  { id: "citation-manager", n: 14, name: "Citation Manager", phase: 4, status: "available", desc: "Keep every reference in one list and export BibTeX or RIS." },
  { id: "citation-checker", n: 15, name: "Citation Checker", phase: 4, status: "available", desc: "Check each reference against Crossref and OpenAlex and flag dummy or wrong citations." },
  { id: "integrity-assistant", n: 16, name: "Academic Integrity Assistant", phase: 5, status: "available", desc: "Paraphrase, citation and authorship checks before submission." },
  { id: "similarity-check", n: 17, name: "Similarity Checking Integration", phase: 5, status: "available", desc: "Interface for a similarity report the student already has. No Turnitin claim without authorised access — no invented scores." },
  { id: "journal-finder", n: 18, name: "Journal & Conference Finder", phase: 5, status: "available", desc: "Match the finished paper to real journals by scope and field, from DOAJ and OpenAlex." },
  { id: "thesis-workspace", n: 19, name: "Thesis & Dissertation Workspace", phase: 4, status: "available", desc: "Chapter-by-chapter structure for a thesis or dissertation." },
  { id: "project-management", n: 20, name: "Research Project Management", phase: 0, status: "available", desc: "Create, open, back up and organise research projects." },
  { id: "collaboration", n: 21, name: "Research Collaboration", phase: 6, status: "coming", desc: "Shared projects and comments. Needs an approved server backend — not a browser-only feature." },
  { id: "readiness-review", n: 22, name: "Final Research Readiness Review", phase: 5, status: "available", desc: "A final checklist over topic, method, citations, integrity and formatting." },
  { id: "export", n: 23, name: "Export", phase: 4, status: "available", desc: "Export the research pack and references (Markdown, BibTeX, RIS)." },
];
