"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, Field, btnPrimary, btnGhost, inputCls, downloadFile } from "@/components/career/ui";
import { LiteratureSearch, TopicFinder } from "./Phase1";
import { GapFinder, LiteratureReview, PaperComparison } from "./Phase2";
import { QuestionBuilder, HypothesisBuilder, MethodologyBuilder, DatasetFinder, StatisticsAnalyzer } from "./Phase3";
import { CitationChecker, CitationManager, WritingWorkspace, LatexStudio, PdfAssistant, ThesisWorkspace, ExportCenter } from "./Phase4";
import { IntegrityAssistant, SimilarityInterface, JournalFinder, ReadinessReview } from "./Phase5";
import { MODULES, PHASES } from "@/lib/researchhub/modules";
import { createProject, deleteProject, exportProjectJSON, getProject, importProjectJSON, loadProjects, updateProject } from "@/lib/researchhub/store";
import type { HubNote, HubProject, ResearchLevel } from "@/lib/researchhub/types";
import { DISCIPLINES, RESEARCH_LEVELS, nowIso, uid } from "@/lib/researchhub/types";

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso.slice(0, 10);
  }
}

export function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-16 w-16" : "h-11 w-11";
  return (
    <span className={`inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-viol ${box}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className={size === "lg" ? "h-9 w-9" : "h-6 w-6"} fill="none" stroke="#05070d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
        <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
      </svg>
    </span>
  );
}

/* ---------------- Dashboard ---------------- */

export function ResearchDashboard() {
  const [projects, setProjects] = useState<HubProject[] | null>(null);
  const [title, setTitle] = useState("");
  const [discipline, setDiscipline] = useState(DISCIPLINES[0]);
  const [level, setLevel] = useState<ResearchLevel>("Masters");
  const [interest, setInterest] = useState("");
  const [objective, setObjective] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setProjects(loadProjects());
  }, []);

  const create = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !interest.trim()) {
      setFormError("Give the project a title and write your research interest — both are needed to start.");
      return;
    }
    const p = createProject({ title, discipline, level, interest, objective });
    setProjects(loadProjects());
    setTitle("");
    setInterest("");
    setObjective("");
    setFormError("");
    setNotice(`Project “${p.title}” created. Open it to start working.`);
  };

  const remove = (id: string, name: string) => {
    if (!window.confirm(`Delete the project “${name}”? This removes it from this browser. Export a backup first if you need it.`)) return;
    setProjects(deleteProject(id));
  };

  const importFile = async (file: File) => {
    try {
      const text = await file.text();
      const imported = importProjectJSON(text);
      setProjects(loadProjects());
      setNotice(`Imported project “${imported.title}”.`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "That file could not be imported.");
    }
  };

  const modulesByPhase = useMemo(() => {
    return PHASES.map((ph) => ({ ...ph, modules: MODULES.filter((m) => m.phase === ph.n) }));
  }, []);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
          <div className="flex items-start gap-4">
            <BrandMark size="lg" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">AstolixGen ResearchHub</p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Shery ResearchHub AI</h1>
              <p className="mt-2 text-lg text-slate-300">From Research Idea to Research Publication.</p>
            </div>
          </div>
          <p className="mt-5 max-w-2xl leading-relaxed text-slate-400">
            A workspace for students and researchers: pick a topic from real literature, find the gaps,
            build the method, write the paper and check the citations — with real academic data, never
            invented references. Projects are saved only in this browser.
          </p>
          <p className="mt-3 inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-semibold text-slate-300">
            Phases 0–5 live — foundation, discovery, review, methods, writing &amp; readiness · Phase 6 in development
          </p>
        </div>
      </section>

      {notice && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-slate-200">{notice}</p>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Card title="Start a new research project">
          <form onSubmit={create} className="grid gap-4 md:grid-cols-2">
            <Field label="Project title">
              <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. At-risk students in blended learning" />
            </Field>
            <Field label="Discipline">
              <select className={inputCls} value={discipline} onChange={(e) => setDiscipline(e.target.value)}>
                {DISCIPLINES.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Your level">
              <select className={inputCls} value={level} onChange={(e) => setLevel(e.target.value as ResearchLevel)}>
                {RESEARCH_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
            <Field label="Research objective (optional)">
              <input className={inputCls} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="e.g. Find early-warning signs for low-performing students" />
            </Field>
            <div className="md:col-span-2">
              <Field label="Research interest — in your own words">
                <textarea className={inputCls} rows={3} value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="What question do you want to answer? What have you read or noticed so far?" />
              </Field>
            </div>
            {formError && <p className="text-sm text-rose-300 md:col-span-2">{formError}</p>}
            <div className="md:col-span-2">
              <button type="submit" className={btnPrimary}>Create project</button>
            </div>
          </form>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-lg font-semibold text-white">Your projects</h2>
        {projects === null ? (
          <p className="mt-3 text-sm text-slate-400">Loading your projects…</p>
        ) : projects.length === 0 ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            No projects yet. Create your first one above — it is stored only in this browser, on this
            device. Export a JSON backup from inside the project to keep a copy.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <article key={p.id} className="card-border rounded-2xl p-5">
                <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{p.discipline} · {p.level} · started {fmtDate(p.createdAt)}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-400">{p.interest}</p>
                <p className="mt-3 text-xs text-slate-500">{p.references.length} references · {p.notes.length} notes</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/researchhub/projects/${p.id}`} className={btnPrimary}>Open workspace</Link>
                  <button type="button" className={btnGhost} onClick={() => downloadFile(`${p.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-researchhub.json`, exportProjectJSON(p), "application/json")}>Export</button>
                  <button type="button" className={btnGhost} onClick={() => remove(p.id, p.title)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="mt-6">
          <label className={btnGhost + " cursor-pointer"}>
            Import a project backup (.json)
            <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
          </label>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="font-display text-lg font-semibold text-white">All 23 modules — by phase</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          Only Phase 0 is built so far. Every other module is labelled with the phase it arrives in —
          nothing here pretends to work before it is built.
        </p>
        <div className="mt-5 space-y-6">
          {modulesByPhase.map((ph) => (
            <div key={ph.n}>
              <h3 className="text-sm font-semibold text-white">Phase {ph.n} — {ph.name}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{ph.note}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ph.modules.map((m) => (
                  <div key={m.id} className="card-border rounded-2xl p-4">
                    <p className="flex items-center justify-between gap-2 text-sm font-semibold text-white">
                      <span>{m.n}. {m.name}</span>
                      {m.status === "available" ? (
                        <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">Available</span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-slate-400">Phase {m.phase}</span>
                      )}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-slate-500">
          Privacy: projects, references and notes are stored only in this browser (localStorage). Nothing
          is uploaded, no account is created, and clearing browser data erases them — export a backup
          from inside each project. Literature lookups in later phases use free public databases
          (OpenAlex, Crossref) and send only the search text.
        </p>
      </section>
    </div>
  );
}

/* ---------------- Project workspace ---------------- */

type Tab = "overview" | "discover" | "review" | "methods" | "write" | "readiness" | "references" | "notes" | "data";

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [project, setProject] = useState<HubProject | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState("");

  // Overview edit state
  const [editTitle, setEditTitle] = useState("");
  const [editDiscipline, setEditDiscipline] = useState(DISCIPLINES[0]);
  const [editLevel, setEditLevel] = useState<ResearchLevel>("Masters");
  const [editInterest, setEditInterest] = useState("");
  const [editObjective, setEditObjective] = useState("");

  // Reference form state
  const [refAuthors, setRefAuthors] = useState("");
  const [refYear, setRefYear] = useState("");
  const [refTitle, setRefTitle] = useState("");
  const [refVenue, setRefVenue] = useState("");
  const [refDoi, setRefDoi] = useState("");
  const [refUrl, setRefUrl] = useState("");

  // Note form state
  const [noteId, setNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  useEffect(() => {
    const p = getProject(projectId);
    setProject(p ?? null);
    if (p) {
      setEditTitle(p.title);
      setEditDiscipline(p.discipline);
      setEditLevel(p.level);
      setEditInterest(p.interest);
      setEditObjective(p.objective);
    }
    setLoaded(true);
  }, [projectId]);

  const refresh = () => setProject(getProject(projectId) ?? null);

  const saveOverview = (e: FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editInterest.trim()) {
      setNotice("Title and research interest are both needed.");
      return;
    }
    updateProject(projectId, { title: editTitle.trim(), discipline: editDiscipline, level: editLevel, interest: editInterest.trim(), objective: editObjective.trim() });
    refresh();
    setNotice("Project details saved.");
  };

  const addReference = (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!refAuthors.trim() || !refTitle.trim() || !refYear.trim()) {
      setNotice("A reference needs at least authors, year and title.");
      return;
    }
    updateProject(projectId, {
      references: [...project.references, { id: uid(), authors: refAuthors.trim(), year: refYear.trim(), title: refTitle.trim(), venue: refVenue.trim() || undefined, doi: refDoi.trim() || undefined, url: refUrl.trim() || undefined, status: "unverified" }],
    });
    setRefAuthors(""); setRefYear(""); setRefTitle(""); setRefVenue(""); setRefDoi(""); setRefUrl("");
    refresh();
    setNotice("Reference added as unverified — verification arrives with the Citation Checker in Phase 4.");
  };

  const removeReference = (id: string) => {
    if (!project) return;
    updateProject(projectId, { references: project.references.filter((r) => r.id !== id) });
    refresh();
  };

  const saveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!noteTitle.trim() && !noteBody.trim()) {
      setNotice("Write something in the note first.");
      return;
    }
    const notes: HubNote[] = noteId
      ? project.notes.map((n) => (n.id === noteId ? { ...n, title: noteTitle.trim() || "Untitled note", body: noteBody, updatedAt: nowIso() } : n))
      : [...project.notes, { id: uid(), title: noteTitle.trim() || "Untitled note", body: noteBody, updatedAt: nowIso() }];
    updateProject(projectId, { notes });
    setNoteId(null); setNoteTitle(""); setNoteBody("");
    refresh();
    setNotice(noteId ? "Note updated." : "Note added.");
  };

  const removeNote = (id: string) => {
    if (!project) return;
    updateProject(projectId, { notes: project.notes.filter((n) => n.id !== id) });
    refresh();
  };

  const deleteWholeProject = () => {
    if (!project) return;
    if (!window.confirm(`Delete the project “${project.title}”? Export a backup first if you need it.`)) return;
    deleteProject(projectId);
    router.push("/researchhub");
  };

  const importFile = async (file: File) => {
    try {
      const text = await file.text();
      const imported = importProjectJSON(text);
      setNotice(`Imported project “${imported.title}”.`);
      refresh();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "That file could not be imported.");
    }
  };

  if (!loaded) return <p className="mx-auto max-w-6xl px-4 py-16 text-sm text-slate-400 sm:px-6">Loading workspace…</p>;

  if (!project) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-2xl font-bold text-white">Project not found</h1>
        <p className="mt-3 text-sm text-slate-400">This project is not in this browser — projects are stored only on the device where they were created.</p>
        <Link href="/researchhub" className={btnPrimary + " mt-6"}>Back to ResearchHub</Link>
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "discover", label: "Discover" },
    { id: "review", label: "Review" },
    { id: "methods", label: "Methods & Data" },
    { id: "write", label: "Write & Cite" },
    { id: "readiness", label: "Integrity & Readiness" },
    { id: "references", label: `References (${project.references.length})` },
    { id: "notes", label: `Notes (${project.notes.length})` },
    { id: "data", label: "Data & backup" },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6">
          <Link href="/researchhub" className="text-xs text-slate-500 hover:text-accent">← All projects</Link>
          <div className="mt-4 flex items-start gap-3">
            <BrandMark />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Shery ResearchHub AI</p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{project.title}</h1>
              <p className="mt-1 text-sm text-slate-400">{project.discipline} · {project.level} · started {fmtDate(project.createdAt)}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)} className={tab === t.id ? btnPrimary : btnGhost}>{t.label}</button>
            ))}
          </div>
        </div>
      </section>

      {notice && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-slate-200">{notice}</p>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card title="Project details">
                <form onSubmit={saveOverview} className="grid gap-4">
                  <Field label="Project title">
                    <input className={inputCls} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Discipline">
                      <select className={inputCls} value={editDiscipline} onChange={(e) => setEditDiscipline(e.target.value)}>
                        {DISCIPLINES.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </Field>
                    <Field label="Your level">
                      <select className={inputCls} value={editLevel} onChange={(e) => setEditLevel(e.target.value as ResearchLevel)}>
                        {RESEARCH_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="Research interest">
                    <textarea className={inputCls} rows={3} value={editInterest} onChange={(e) => setEditInterest(e.target.value)} />
                  </Field>
                  <Field label="Research objective">
                    <input className={inputCls} value={editObjective} onChange={(e) => setEditObjective(e.target.value)} />
                  </Field>
                  <div><button type="submit" className={btnPrimary}>Save details</button></div>
                </form>
              </Card>
            </div>
            <div>
              <Card title="Where this project stands">
                <ul className="space-y-2 text-sm text-slate-300">
                  <li>✓ Phase 0 — workspace ready</li>
                  <li>✓ Phase 1 — Topic Finder &amp; literature search (Discover tab)</li>
                  <li>✓ Phase 2 — gap analysis, literature review &amp; paper comparison (Review tab)</li>
                  <li>✓ Phase 3 — questions, methodology, datasets &amp; statistics (Methods &amp; Data tab)</li>
                  <li>✓ Phase 4 — writing, LaTeX, citations &amp; export (Write &amp; Cite tab)</li>
                  <li>✓ Phase 5 — integrity, journal finder &amp; final review (Integrity &amp; Readiness tab)</li>
                  <li>→ Phase 6 — collaboration (needs an approved backend)</li>
                </ul>
                <p className="mt-4 text-sm text-slate-400">{project.references.length} references · {project.notes.length} notes</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Next step: use the Topic Finder (Phase 1) to turn your interest into a research
                  topic grounded in real published literature.
                </p>
              </Card>
            </div>
          </div>
        )}

        {tab === "discover" && (
          <div className="space-y-6">
            <TopicFinder project={project} onProjectChange={refresh} />
            <LiteratureSearch project={project} onProjectChange={refresh} />
          </div>
        )}

        {tab === "review" && (
          <div className="space-y-6">
            <GapFinder project={project} onProjectChange={refresh} />
            <LiteratureReview project={project} />
            <PaperComparison project={project} />
          </div>
        )}

        {tab === "methods" && (
          <div className="space-y-6">
            <QuestionBuilder project={project} onProjectChange={refresh} />
            <HypothesisBuilder project={project} onProjectChange={refresh} />
            <MethodologyBuilder project={project} onProjectChange={refresh} />
            <DatasetFinder project={project} onProjectChange={refresh} />
            <StatisticsAnalyzer />
          </div>
        )}

        {tab === "write" && (
          <div className="space-y-6">
            <CitationChecker project={project} onProjectChange={refresh} />
            <CitationManager project={project} />
            <WritingWorkspace project={project} onProjectChange={refresh} />
            <LatexStudio project={project} />
            <PdfAssistant project={project} onProjectChange={refresh} />
            <ThesisWorkspace project={project} onProjectChange={refresh} />
            <ExportCenter project={project} />
          </div>
        )}

        {tab === "readiness" && (
          <div className="space-y-6">
            <IntegrityAssistant project={project} onProjectChange={refresh} />
            <SimilarityInterface project={project} onProjectChange={refresh} />
            <JournalFinder project={project} onProjectChange={refresh} />
            <ReadinessReview project={project} />
          </div>
        )}

        {tab === "references" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card title="References">
                {project.references.length === 0 ? (
                  <p className="text-sm leading-relaxed text-slate-400">No references yet. Add the papers you have already read below — the Citation Checker (Phase 4) will verify each one against Crossref and OpenAlex.</p>
                ) : (
                  <ul className="space-y-4">
                    {project.references.map((r) => (
                      <li key={r.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="text-sm font-semibold text-white">{r.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{r.authors} ({r.year}){r.venue ? ` · ${r.venue}` : ""}</p>
                        {r.doi && <p className="mt-1 text-xs text-slate-500">DOI: {r.doi}</p>}
                        {r.url && <p className="mt-1 text-xs"><a className="text-accent hover:underline" href={r.url} target="_blank" rel="noreferrer">Open link</a></p>}
                        <p className="mt-2 flex items-center gap-2 text-xs">
                          <span className="rounded-full bg-white/5 px-2 py-0.5 font-semibold text-slate-400">Unverified</span>
                          <button type="button" className="text-rose-300 hover:underline" onClick={() => removeReference(r.id)}>Remove</button>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <div>
              <Card title="Add a reference">
                <form onSubmit={addReference} className="grid gap-4">
                  <Field label="Authors">
                    <input className={inputCls} value={refAuthors} onChange={(e) => setRefAuthors(e.target.value)} placeholder="e.g. Ahmed, S. & Khan, A." />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Year">
                      <input className={inputCls} value={refYear} onChange={(e) => setRefYear(e.target.value)} placeholder="2024" />
                    </Field>
                    <Field label="DOI (optional)">
                      <input className={inputCls} value={refDoi} onChange={(e) => setRefDoi(e.target.value)} placeholder="10.xxxx/..." />
                    </Field>
                  </div>
                  <Field label="Title">
                    <input className={inputCls} value={refTitle} onChange={(e) => setRefTitle(e.target.value)} placeholder="Paper title" />
                  </Field>
                  <Field label="Journal / venue (optional)">
                    <input className={inputCls} value={refVenue} onChange={(e) => setRefVenue(e.target.value)} placeholder="Journal name" />
                  </Field>
                  <Field label="Link (optional)">
                    <input className={inputCls} value={refUrl} onChange={(e) => setRefUrl(e.target.value)} placeholder="https://…" />
                  </Field>
                  <div><button type="submit" className={btnPrimary}>Add reference</button></div>
                </form>
              </Card>
            </div>
          </div>
        )}

        {tab === "notes" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card title="Research notes">
                {project.notes.length === 0 ? (
                  <p className="text-sm leading-relaxed text-slate-400">No notes yet. Keep observations, doubts and ideas here as the research grows.</p>
                ) : (
                  <ul className="space-y-4">
                    {project.notes.map((n) => (
                      <li key={n.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="text-sm font-semibold text-white">{n.title}</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{n.body}</p>
                        <p className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                          <span>Updated {fmtDate(n.updatedAt)}</span>
                          <button type="button" className="text-accent hover:underline" onClick={() => { setNoteId(n.id); setNoteTitle(n.title); setNoteBody(n.body); }}>Edit</button>
                          <button type="button" className="text-rose-300 hover:underline" onClick={() => removeNote(n.id)}>Delete</button>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <div>
              <Card title={noteId ? "Edit note" : "Add a note"}>
                <form onSubmit={saveNote} className="grid gap-4">
                  <Field label="Note title">
                    <input className={inputCls} value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="e.g. Why the 2023 paper disagrees" />
                  </Field>
                  <Field label="Note">
                    <textarea className={inputCls} rows={6} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Write the observation, question or idea…" />
                  </Field>
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}>{noteId ? "Save changes" : "Add note"}</button>
                    {noteId && <button type="button" className={btnGhost} onClick={() => { setNoteId(null); setNoteTitle(""); setNoteBody(""); }}>Cancel</button>}
                  </div>
                </form>
              </Card>
            </div>
          </div>
        )}

        {tab === "data" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Backup & restore">
              <p className="text-sm leading-relaxed text-slate-400">
                Projects live only in this browser. Download a JSON backup to keep a copy, or import a
                backup made on this or another device.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={btnPrimary} onClick={() => downloadFile(`${project.title.replace(/[^\w\-]+/g, "-").toLowerCase()}-researchhub.json`, exportProjectJSON(project), "application/json")}>Download backup (.json)</button>
                <label className={btnGhost + " cursor-pointer"}>
                  Import backup (.json)
                  <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
                </label>
              </div>
            </Card>
            <Card title="Danger zone">
              <p className="text-sm leading-relaxed text-slate-400">
                Deleting removes this project from this browser. Export a backup first if you may need it again.
              </p>
              <div className="mt-4">
                <button type="button" className="inline-flex items-center justify-center rounded-xl border border-rose-400/40 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:border-rose-400/70" onClick={deleteWholeProject}>Delete this project</button>
              </div>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
}
