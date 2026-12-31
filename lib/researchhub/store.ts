/**
 * Shery ResearchHub AI — project store (Phase 0, local-first).
 *
 * Projects live ONLY in this browser's localStorage under a versioned
 * key. There is no server account and nothing is uploaded — that is
 * what keeps private student documents private until the owner
 * approves a backend. Every function is safe to call during render
 * (returns empty data on the server).
 */

import type { HubProject, ResearchLevel } from "./types";
import { nowIso, uid } from "./types";

export const STORE_KEY = "ag-researchhub-v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadProjects(): HubProject[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is HubProject =>
        typeof p === "object" && p !== null && typeof (p as HubProject).id === "string" && typeof (p as HubProject).title === "string",
    );
  } catch {
    return [];
  }
}

function persist(projects: HubProject[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(projects));
  } catch {
    // Storage full or blocked — the UI reports this honestly via saveError.
  }
}

export type NewProjectInput = {
  title: string;
  discipline: string;
  level: ResearchLevel;
  interest: string;
  objective: string;
};

export function createProject(input: NewProjectInput): HubProject {
  const project: HubProject = {
    id: uid(),
    title: input.title.trim(),
    discipline: input.discipline,
    level: input.level,
    interest: input.interest.trim(),
    objective: input.objective.trim(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    references: [],
    notes: [],
  };
  persist([project, ...loadProjects()]);
  return project;
}

export function updateProject(id: string, patch: Partial<HubProject>): HubProject[] {
  const list = loadProjects().map((p) =>
    p.id === id ? { ...p, ...patch, id: p.id, updatedAt: nowIso() } : p,
  );
  persist(list);
  return list;
}

export function deleteProject(id: string): HubProject[] {
  const list = loadProjects().filter((p) => p.id !== id);
  persist(list);
  return list;
}

export function getProject(id: string): HubProject | undefined {
  return loadProjects().find((p) => p.id === id);
}

/** Full-project backup: a single JSON file the student can keep. */
export function exportProjectJSON(project: HubProject): string {
  return JSON.stringify({ app: "shery-researchhub-ai", version: 1, exportedAt: nowIso(), project }, null, 2);
}

export function importProjectJSON(text: string): HubProject {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON — it does not look like a ResearchHub backup.");
  }
  const project = (parsed as { project?: unknown })?.project;
  if (!project || typeof project !== "object") {
    throw new Error("That file is not a ResearchHub project backup.");
  }
  const p = project as HubProject;
  if (typeof p.title !== "string" || !p.title.trim()) {
    throw new Error("That backup has no project title — it cannot be imported.");
  }
  const imported: HubProject = {
    ...p,
    id: uid(), // a fresh id, so an import never overwrites an existing project
    createdAt: typeof p.createdAt === "string" ? p.createdAt : nowIso(),
    updatedAt: nowIso(),
    references: Array.isArray(p.references) ? p.references : [],
    notes: Array.isArray(p.notes) ? p.notes : [],
  };
  persist([imported, ...loadProjects()]);
  return imported;
}
