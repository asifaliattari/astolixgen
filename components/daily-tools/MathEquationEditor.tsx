"use client";

import { createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import { toPng, toSvg } from "html-to-image";
import { jsPDF } from "jspdf";
import type { MathfieldElement } from "mathlive";
import { buildWordDocx } from "@/lib/word-docx";
import { Card, CopyButton, btnGhost, btnPrimary, inputCls } from "@/components/career/ui";

/**
 * Free Math Equation Editor v2 — a free MathType-style tool for students.
 *
 * Visual WYSIWYG editing with MathLive: click symbols in the 16-category
 * sidebar (or type), see the equation render live, then export it:
 *  - Copy for Word (MathML on the clipboard — Word converts it to a native,
 *    editable equation) or Download Word (.docx) with real OMML maths.
 *  - Copy LaTeX / MathML / plain text, Download PNG / SVG, Export PDF.
 * Multi-line workspace, undo/redo, templates, autosave + history, symbol
 * search, matrix builder, light/dark paper, full-screen. All in-browser.
 */

const CURRENT_KEY = "ag-math-equations-current-v2";
const HISTORY_KEY = "ag-math-equations-v1";
const MARKER = "#?";

type EqLine = { id: string; latex: string };
type PaletteItem = { label: string; show: string; insert: string };
type PaletteGroup = { title: string; items: PaletteItem[] };

const PALETTE: PaletteGroup[] = [
  {
    title: "Basic Mathematics",
    items: [
      { label: "plus", show: "+", insert: "+" },
      { label: "minus", show: "-", insert: "-" },
      { label: "multiply", show: "\\times", insert: "\\times " },
      { label: "divide", show: "\\div", insert: "\\div " },
      { label: "equals", show: "=", insert: "=" },
      { label: "not equal", show: "\\ne", insert: "\\ne " },
      { label: "less than", show: "<", insert: "<" },
      { label: "greater than", show: ">", insert: ">" },
      { label: "less or equal", show: "\\le", insert: "\\le " },
      { label: "greater or equal", show: "\\ge", insert: "\\ge " },
      { label: "plus minus", show: "\\pm", insert: "\\pm " },
      { label: "approximately", show: "\\approx", insert: "\\approx " },
      { label: "proportional", show: "\\propto", insert: "\\propto " },
      { label: "infinity", show: "\\infty", insert: "\\infty " },
    ],
  },
  {
    title: "Fractions and Ratios",
    items: [
      { label: "fraction", show: "\\frac{a}{b}", insert: `\\frac{${MARKER}}{${MARKER}}` },
      { label: "fraction small", show: "\\tfrac{a}{b}", insert: `\\tfrac{${MARKER}}{${MARKER}}` },
      { label: "ratio", show: "a:b", insert: ":" },
      { label: "per", show: "\\frac{a}{b}", insert: `\\frac{${MARKER}}{${MARKER}}` },
    ],
  },
  {
    title: "Powers and Subscripts",
    items: [
      { label: "power", show: "x^{n}", insert: `^{${MARKER}}` },
      { label: "square", show: "x^{2}", insert: "^{2}" },
      { label: "cube", show: "x^{3}", insert: "^{3}" },
      { label: "subscript", show: "x_{n}", insert: `_{${MARKER}}` },
      { label: "subscript number", show: "x_{1}", insert: "_{1}" },
      { label: "power and subscript", show: "x_{1}^{2}", insert: `_{${MARKER}}^{${MARKER}}` },
    ],
  },
  {
    title: "Square Roots and Radicals",
    items: [
      { label: "square root", show: "\\sqrt{x}", insert: `\\sqrt{${MARKER}}` },
      { label: "nth root", show: "\\sqrt[n]{x}", insert: `\\sqrt[${MARKER}]{${MARKER}}` },
      { label: "cube root", show: "\\sqrt[3]{x}", insert: "\\sqrt[3]{#?}" },
    ],
  },
  {
    title: "Algebra",
    items: [
      { label: "variable x", show: "x", insert: "x" },
      { label: "variable y", show: "y", insert: "y" },
      { label: "variable z", show: "z", insert: "z" },
      { label: "absolute value", show: "\\left|x\\right|", insert: `\\left|${MARKER}\\right|` },
      { label: "parentheses", show: "\\left(x\\right)", insert: `\\left(${MARKER}\\right)` },
      { label: "brackets", show: "\\left[x\\right]", insert: `\\left[${MARKER}\\right]` },
      { label: "braces", show: "\\left\\{x\\right\\}", insert: `\\left\\{${MARKER}\\right\\}` },
    ],
  },
  {
    title: "Trigonometry",
    items: [
      { label: "sine", show: "\\sin x", insert: `\\sin\\left(${MARKER}\\right)` },
      { label: "cosine", show: "\\cos x", insert: `\\cos\\left(${MARKER}\\right)` },
      { label: "tangent", show: "\\tan x", insert: `\\tan\\left(${MARKER}\\right)` },
      { label: "arcsine", show: "\\sin^{-1} x", insert: `\\sin^{-1}\\left(${MARKER}\\right)` },
      { label: "arccosine", show: "\\cos^{-1} x", insert: `\\cos^{-1}\\left(${MARKER}\\right)` },
      { label: "cosecant", show: "\\csc x", insert: `\\csc\\left(${MARKER}\\right)` },
      { label: "secant", show: "\\sec x", insert: `\\sec\\left(${MARKER}\\right)` },
      { label: "cotangent", show: "\\cot x", insert: `\\cot\\left(${MARKER}\\right)` },
    ],
  },
  {
    title: "Calculus",
    items: [
      { label: "integral", show: "\\int", insert: "\\int " },
      { label: "definite integral", show: "\\int_{a}^{b}", insert: "\\int_{a}^{b} " },
      { label: "derivative", show: "\\frac{d}{dx}", insert: "\\frac{d}{dx} " },
      { label: "second derivative", show: "\\frac{d^2}{dx^2}", insert: "\\frac{d^2}{dx^2} " },
      { label: "partial derivative", show: "\\partial", insert: "\\partial " },
      { label: "limit", show: "\\lim_{x \\to a}", insert: "\\lim_{x \\to a} " },
      { label: "closed integral", show: "\\oint", insert: "\\oint " },
    ],
  },
  {
    title: "Summation and Products",
    items: [
      { label: "summation", show: "\\sum_{i=1}^{n}", insert: "\\sum_{i=1}^{n} " },
      { label: "product", show: "\\prod_{i=1}^{n}", insert: "\\prod_{i=1}^{n} " },
      { label: "sum to infinity", show: "\\sum_{k=0}^{\\infty}", insert: "\\sum_{k=0}^{\\infty} " },
    ],
  },
  {
    title: "Greek Letters",
    items: ["\\alpha", "\\beta", "\\gamma", "\\delta", "\\epsilon", "\\zeta", "\\eta", "\\theta", "\\iota", "\\kappa", "\\lambda", "\\mu", "\\nu", "\\xi", "\\pi", "\\rho", "\\sigma", "\\tau", "\\phi", "\\chi", "\\psi", "\\omega", "\\Delta", "\\Sigma", "\\Omega", "\\Pi"].map((c) => ({
      label: `greek ${c.replace(/\\/g, "")}`,
      show: c,
      insert: `${c} `,
    })),
  },
  {
    title: "Set Theory",
    items: [
      { label: "element of", show: "\\in", insert: "\\in " },
      { label: "not element of", show: "\\notin", insert: "\\notin " },
      { label: "subset", show: "\\subset", insert: "\\subset " },
      { label: "subset or equal", show: "\\subseteq", insert: "\\subseteq " },
      { label: "union", show: "\\cup", insert: "\\cup " },
      { label: "intersection", show: "\\cap", insert: "\\cap " },
      { label: "empty set", show: "\\emptyset", insert: "\\emptyset " },
      { label: "real numbers", show: "\\mathbb{R}", insert: "\\mathbb{R} " },
      { label: "for all", show: "\\forall", insert: "\\forall " },
      { label: "there exists", show: "\\exists", insert: "\\exists " },
    ],
  },
  {
    title: "Geometry",
    items: [
      { label: "angle", show: "\\angle", insert: "\\angle " },
      { label: "triangle", show: "\\triangle", insert: "\\triangle " },
      { label: "perpendicular", show: "\\perp", insert: "\\perp " },
      { label: "parallel", show: "\\parallel", insert: "\\parallel " },
      { label: "degree", show: "^\\circ", insert: "^\\circ" },
      { label: "line segment", show: "\\overline{AB}", insert: `\\overline{${MARKER}}` },
      { label: "vector", show: "\\vec{AB}", insert: `\\vec{${MARKER}}` },
      { label: "pi", show: "\\pi", insert: "\\pi " },
    ],
  },
  {
    title: "Matrices and Determinants",
    items: [
      { label: "2 by 2 matrix", show: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}", insert: `\\begin{pmatrix}${MARKER} & ${MARKER} \\\\ ${MARKER} & ${MARKER}\\end{pmatrix}` },
      { label: "3 by 3 matrix", show: "\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}", insert: `\\begin{pmatrix}${MARKER} & ${MARKER} & ${MARKER} \\\\ ${MARKER} & ${MARKER} & ${MARKER} \\\\ ${MARKER} & ${MARKER} & ${MARKER}\\end{pmatrix}` },
      { label: "bracket matrix", show: "\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}", insert: `\\begin{bmatrix}${MARKER} & ${MARKER} \\\\ ${MARKER} & ${MARKER}\\end{bmatrix}` },
      { label: "determinant", show: "\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}", insert: `\\begin{vmatrix}${MARKER} & ${MARKER} \\\\ ${MARKER} & ${MARKER}\\end{vmatrix}` },
      { label: "det", show: "\\det", insert: "\\det " },
    ],
  },
  {
    title: "Statistics and Probability",
    items: [
      { label: "mean x bar", show: "\\bar{x}", insert: `\\bar{${MARKER}}` },
      { label: "mu", show: "\\mu", insert: "\\mu " },
      { label: "sigma", show: "\\sigma", insert: "\\sigma " },
      { label: "probability", show: "P(A)", insert: "P\\left(#?\\right)" },
      { label: "binomial", show: "\\binom{n}{k}", insert: `\\binom{${MARKER}}{${MARKER}}` },
      { label: "factorial", show: "n!", insert: "!" },
      { label: "variance", show: "\\sigma^2", insert: "\\sigma^2" },
    ],
  },
  {
    title: "Logic and Discrete Mathematics",
    items: [
      { label: "and", show: "\\land", insert: "\\land " },
      { label: "or", show: "\\lor", insert: "\\lor " },
      { label: "not", show: "\\lnot", insert: "\\lnot " },
      { label: "implies", show: "\\Rightarrow", insert: "\\Rightarrow " },
      { label: "if and only if", show: "\\Leftrightarrow", insert: "\\Leftrightarrow " },
      { label: "equivalent", show: "\\equiv", insert: "\\equiv " },
      { label: "therefore", show: "\\therefore", insert: "\\therefore " },
      { label: "because", show: "\\because", insert: "\\because " },
    ],
  },
  {
    title: "Physics Symbols",
    items: [
      { label: "force vector", show: "\\vec{F}", insert: "\\vec{F}" },
      { label: "velocity vector", show: "\\vec{v}", insert: "\\vec{v}" },
      { label: "lambda wavelength", show: "\\lambda", insert: "\\lambda " },
      { label: "frequency nu", show: "\\nu", insert: "\\nu " },
      { label: "omega angular", show: "\\omega", insert: "\\omega " },
      { label: "delta change", show: "\\Delta", insert: "\\Delta " },
      { label: "h bar", show: "\\hbar", insert: "\\hbar " },
      { label: "ohm", show: "\\Omega", insert: "\\Omega " },
      { label: "density rho", show: "\\rho", insert: "\\rho " },
    ],
  },
  {
    title: "Arrows and Relations",
    items: [
      { label: "arrow right", show: "\\to", insert: "\\to " },
      { label: "long arrow", show: "\\rightarrow", insert: "\\rightarrow " },
      { label: "arrow left", show: "\\leftarrow", insert: "\\leftarrow " },
      { label: "double arrow", show: "\\Rightarrow", insert: "\\Rightarrow " },
      { label: "maps to", show: "\\mapsto", insert: "\\mapsto " },
      { label: "up arrow", show: "\\uparrow", insert: "\\uparrow " },
      { label: "down arrow", show: "\\downarrow", insert: "\\downarrow " },
      { label: "approximately equal", show: "\\approx", insert: "\\approx " },
    ],
  },
];

const TEMPLATES: { name: string; latex: string }[] = [
  { name: "Quadratic Formula", latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
  { name: "Pythagorean Theorem", latex: "a^2 + b^2 = c^2" },
  { name: "Linear Equation", latex: "y = mx + c" },
  { name: "Simultaneous Equations", latex: "\\begin{cases} 2x + y = 7 \\\\ x - y = 2 \\end{cases}" },
  { name: "Algebraic Identity", latex: "(a + b)^2 = a^2 + 2ab + b^2" },
  { name: "Derivative Rule", latex: "\\frac{d}{dx} x^n = n x^{n-1}" },
  { name: "Integration Rule", latex: "\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C" },
  { name: "Limit", latex: "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1" },
  { name: "Probability", latex: "P(A) = \\frac{n(A)}{n(S)}" },
  { name: "Mean & Standard Deviation", latex: "\\sigma = \\sqrt{\\frac{1}{N} \\sum_{i=1}^{N} (x_i - \\mu)^2}" },
  { name: "Matrix Multiplication", latex: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} \\begin{pmatrix} e & f \\\\ g & h \\end{pmatrix} = \\begin{pmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{pmatrix}" },
  { name: "Distance Formula", latex: "d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}" },
  { name: "Newton's Second Law", latex: "F = ma" },
  { name: "Mean (Statistics)", latex: "\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i" },
];

const DEFAULT_LATEX = "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}";

let idCounter = 0;
function newId(): string {
  idCounter += 1;
  return `eq-${Date.now().toString(36)}-${idCounter}`;
}

function loadLines(): EqLine[] {
  if (typeof window === "undefined") return [{ id: newId(), latex: DEFAULT_LATEX }];
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as string[];
      if (Array.isArray(arr) && arr.length > 0) return arr.map((latex) => ({ id: newId(), latex }));
    }
  } catch {
    /* ignore */
  }
  return [{ id: newId(), latex: DEFAULT_LATEX }];
}

function renderInline(latex: string): string {
  try {
    return katex.renderToString(latex, { displayMode: false, throwOnError: false, trust: false });
  } catch {
    return latex;
  }
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function matrixLatex(rows: number, cols: number): string {
  const row = Array.from({ length: cols }, () => MARKER).join(" & ");
  return `\\begin{pmatrix}${Array.from({ length: rows }, () => row).join(" \\\\ ")}\\end{pmatrix}`;
}

/** Copy button styled for the paper (white or dark), not the dark site chrome. */
function PaperCopyButton({ text, paperDark }: { text: string; paperDark: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`rounded-lg border px-2 py-1 text-xs transition ${paperDark ? "border-white/15 text-slate-300 hover:border-accent/60 hover:text-white" : "border-slate-300 text-slate-700 hover:border-accent hover:text-slate-900"}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
    >
      {done ? "Copied ✓" : "Copy LaTeX"}
    </button>
  );
}

/** One visual editing line (a MathLive math-field). */
function MathLine({
  line,
  index,
  active,
  paperDark,
  onInput,
  onFocus,
  onUndoState,
  registerRef,
}: {
  line: EqLine;
  index: number;
  active: boolean;
  paperDark: boolean;
  onInput: (id: string, latex: string) => void;
  onFocus: (id: string) => void;
  onUndoState: (id: string, canUndo: boolean, canRedo: boolean) => void;
  registerRef: (id: string, el: MathfieldElement | null) => void;
}) {
  const [ready, setReady] = useState(false);
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("mathlive").then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || !elRef.current) return;
    const mf = elRef.current as unknown as MathfieldElement;
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.smartFence = true;
    mf.smartSuperscript = true;
    if (mf.getValue("latex") !== line.latex) mf.setValue(line.latex);
    const onIn = () => onInput(line.id, mf.getValue("latex"));
    const onFo = () => onFocus(line.id);
    const onUndo = () => {
      const cu = typeof mf.canUndo === "function" ? mf.canUndo() : false;
      const cr = typeof mf.canRedo === "function" ? mf.canRedo() : false;
      onUndoState(line.id, cu, cr);
    };
    mf.addEventListener("input", onIn);
    mf.addEventListener("focus", onFo);
    mf.addEventListener("undo-state-change", onUndo);
    return () => {
      mf.removeEventListener("input", onIn);
      mf.removeEventListener("focus", onFo);
      mf.removeEventListener("undo-state-change", onUndo);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return createElement("math-field", {
    ref: (el: HTMLElement | null) => {
      elRef.current = el;
      registerRef(line.id, el as unknown as MathfieldElement | null);
    },
    className: `math-field-input w-full rounded-lg px-3 py-3 text-[1.35rem] outline-none transition ${paperDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"} ${active ? "ring-2 ring-accent/60" : "ring-1 ring-black/10"}`,
    "aria-label": `Equation ${index + 1}`,
  });
}

export function MathEquationEditor() {
  const [lines, setLines] = useState<EqLine[]>(loadLines);
  const [activeId, setActiveId] = useState<string>(() => lines[0]?.id ?? "");
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Basic Mathematics": true,
    "Fractions and Ratios": true,
    "Greek Letters": true,
  });
  const [matrixRows, setMatrixRows] = useState(2);
  const [matrixCols, setMatrixCols] = useState(2);
  const [history, setHistory] = useState<string[]>([]);
  const [paperDark, setPaperDark] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("ag-math-paper-theme") === "dark";
    } catch {
      return false;
    }
  });
  const [fullscreen, setFullscreen] = useState(false);
  const [status, setStatus] = useState("");
  const [kbVisible, setKbVisible] = useState(false);
  const fieldRefs = useRef(new Map<string, MathfieldElement | null>());
  const exportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw) as string[]);
    } catch {
      /* no saved history */
    }
  }, []);

  // Autosave the current workspace.
  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_KEY, JSON.stringify(lines.map((l) => l.latex)));
    } catch {
      /* storage unavailable */
    }
  }, [lines]);

  // Remember the paper theme so the workspace looks the same on every visit.
  useEffect(() => {
    try {
      localStorage.setItem("ag-math-paper-theme", paperDark ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
  }, [paperDark]);

  const activeLine = useMemo(
    () => lines.find((l) => l.id === activeId) ?? lines[0],
    [lines, activeId],
  );

  const flash = useCallback((msg: string) => {
    setStatus(msg);
    setTimeout(() => setStatus(""), 6000);
  }, []);

  const registerRef = useCallback((id: string, el: MathfieldElement | null) => {
    fieldRefs.current.set(id, el);
  }, []);

  const handleInput = useCallback((id: string, latex: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, latex } : l)));
  }, []);

  const handleUndoState = useCallback((id: string, cu: boolean, cr: boolean) => {
    setActiveId((cur) => {
      if (cur === id) {
        setCanUndo(cu);
        setCanRedo(cr);
      }
      return cur;
    });
  }, []);

  function activeField(): MathfieldElement | null {
    return fieldRefs.current.get(activeId) ?? null;
  }

  function insertIntoActive(latex: string) {
    const mf = activeField();
    if (!mf) return;
    mf.focus();
    mf.insert(latex);
  }

  function loadIntoActive(latex: string) {
    const mf = activeField();
    setLines((prev) => prev.map((l) => (l.id === activeId ? { ...l, latex } : l)));
    if (mf) {
      mf.setValue(latex);
      mf.focus();
    }
  }

  function addLine() {
    const id = newId();
    setLines((prev) => [...prev, { id, latex: "" }]);
    setActiveId(id);
    setTimeout(() => fieldRefs.current.get(id)?.focus(), 50);
  }

  function removeLine(id: string) {
    setLines((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((l) => l.id !== id);
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  }

  function clearAll() {
    const mf = activeField();
    setLines((prev) => prev.map((l) => (l.id === activeId ? { ...l, latex: "" } : l)));
    mf?.setValue("");
    mf?.focus();
  }

  function mathmlOf(id: string): string {
    const mf = fieldRefs.current.get(id);
    if (!mf) return "";
    try {
      return mf.getValue("math-ml");
    } catch {
      return "";
    }
  }

  function plainTextOf(id: string): string {
    const mf = fieldRefs.current.get(id);
    if (!mf) return "";
    try {
      return mf.getValue("plain-text");
    } catch {
      return "";
    }
  }

  async function copyForWord() {
    const mathml = mathmlOf(activeId);
    if (!mathml) {
      flash("Write an equation first, then copy it for Word.");
      return;
    }
    const html = `<!DOCTYPE html><html><body>${mathml}</body></html>`;
    // Try 1: the MathML clipboard format Word understands natively.
    // Some browsers (Chrome) reject custom clipboard types, so fall through.
    try {
      const item = new ClipboardItem({
        "application/mathml+xml": new Blob([mathml], { type: "application/mathml+xml" }),
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([mathml], { type: "text/plain" }),
      });
      await navigator.clipboard.write([item]);
      flash("Copied for Word ✓ — paste into Word with Ctrl+V. It should arrive as an editable equation. If Word pastes it as text, use Download Word (.docx) below.");
      return;
    } catch {
      /* fall through to the HTML form */
    }
    // Try 2: MathML inside HTML — Word can convert this on paste too.
    try {
      const item = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([mathml], { type: "text/plain" }),
      });
      await navigator.clipboard.write([item]);
      flash("Copied for Word ✓ — paste into Word with Ctrl+V. If it arrives as text instead of an equation, use Download Word (.docx) below.");
      return;
    } catch {
      /* fall through to plain text */
    }
    // Try 3: plain MathML text.
    try {
      await navigator.clipboard.writeText(mathml);
      flash("Copied as MathML text — paste into Word with Ctrl+V; if it arrives as text, use Download Word (.docx) instead.");
    } catch {
      flash("Copy did not work in this browser — use Download Word (.docx) instead.");
    }
  }

  async function downloadDocx() {
    const mathmls = lines.map((l) => mathmlOf(l.id)).filter((m) => m !== "");
    if (mathmls.length === 0) {
      flash("Write an equation first, then download the Word file.");
      return;
    }
    try {
      flash("Making the Word file…");
      const blob = await buildWordDocx(mathmls);
      downloadBlob(blob, "equations.docx");
      flash("Word file downloaded ✓ — open it in Word: every equation is editable, ready to copy into your assignment.");
    } catch {
      flash("Could not make the Word file — try Download PNG instead.");
    }
  }

  async function downloadPng() {
    if (!exportRef.current || lines.every((l) => !l.latex.trim())) {
      flash("Write an equation first, then download the image.");
      return;
    }
    try {
      flash("Making image…");
      const dataUrl = await toPng(exportRef.current, { pixelRatio: 3, backgroundColor: "#ffffff", cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "equations.png";
      a.click();
      flash("PNG downloaded ✓");
    } catch {
      flash("Could not make the PNG — try Copy LaTeX instead.");
    }
  }

  async function downloadSvg() {
    if (!exportRef.current || lines.every((l) => !l.latex.trim())) {
      flash("Write an equation first, then download the image.");
      return;
    }
    try {
      flash("Making SVG…");
      const dataUrl = await toSvg(exportRef.current, { backgroundColor: "#ffffff", cacheBust: true });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      downloadBlob(blob, "equations.svg");
      flash("SVG downloaded ✓");
    } catch {
      flash("Could not make the SVG — try Download PNG instead.");
    }
  }

  async function exportPdf() {
    if (!exportRef.current || lines.every((l) => !l.latex.trim())) {
      flash("Write an equation first, then export the PDF.");
      return;
    }
    try {
      flash("Making PDF…");
      const dataUrl = await toPng(exportRef.current, { pixelRatio: 3, backgroundColor: "#ffffff", cacheBust: true });
      const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("image load failed"));
      });
      const maxW = pageW - 80;
      const maxH = pageH - 80;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      const w = img.width * scale;
      const h = img.height * scale;
      pdf.addImage(dataUrl, "PNG", (pageW - w) / 2, 40, w, h);
      pdf.save("equations.pdf");
      flash("PDF downloaded ✓");
    } catch {
      flash("Could not make the PDF — try Download PNG instead.");
    }
  }

  function toggleKeyboard() {
    try {
      const kb = window.mathVirtualKeyboard;
      if (!kb) return;
      if (kb.visible) {
        kb.hide();
        setKbVisible(false);
      } else {
        kb.show();
        setKbVisible(true);
      }
    } catch {
      /* keyboard unavailable */
    }
  }

  function saveCurrent() {
    const t = activeLine?.latex.trim() ?? "";
    if (!t) return;
    setHistory((h) => {
      const next = [t, ...h.filter((x) => x !== t)].slice(0, 12);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
    flash("Saved to your history ✓");
  }

  function removeFromHistory(item: string) {
    setHistory((h) => {
      const next = h.filter((x) => x !== item);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }

  // Keyboard shortcuts: Ctrl+S saves, Ctrl+Enter adds a line.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrent();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        addLine();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLine]);

  const query = search.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!query) return [];
    const out: { group: string; item: PaletteItem }[] = [];
    for (const g of PALETTE) {
      for (const item of g.items) {
        if (item.label.toLowerCase().includes(query) || item.show.toLowerCase().includes(query)) {
          out.push({ group: g.title, item });
        }
      }
    }
    return out.slice(0, 40);
  }, [query]);

  const exportHtml = useMemo(
    () =>
      lines
        .filter((l) => l.latex.trim())
        .map((l) => {
          try {
            return katex.renderToString(l.latex, { displayMode: true, throwOnError: false, trust: false });
          } catch {
            return "";
          }
        })
        .filter(Boolean),
    [lines],
  );

  const allLatex = lines.map((l) => l.latex).filter((t) => t.trim()).join("\n");

  return (
    <div className={fullscreen ? "fixed inset-0 z-50 overflow-auto bg-ink p-4" : ""}>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" className={btnGhost} onClick={() => activeField()?.executeCommand("undo")} disabled={!canUndo}>
          ↩ Undo
        </button>
        <button type="button" className={btnGhost} onClick={() => activeField()?.executeCommand("redo")} disabled={!canRedo}>
          ↪ Redo
        </button>
        <button type="button" className={btnGhost} onClick={addLine}>
          + Add equation line
        </button>
        <button type="button" className={btnGhost} onClick={clearAll}>
          Clear line
        </button>
        <button type="button" className={btnGhost} onClick={saveCurrent}>
          Save to history
        </button>
        <button type="button" className={btnGhost} onClick={toggleKeyboard}>
          {kbVisible ? "Hide keyboard" : "⌨ Keyboard"}
        </button>
        <button type="button" className={btnGhost} onClick={() => setPaperDark((v) => !v)}>
          {paperDark ? "☀ Light paper" : "🌙 Dark paper"}
        </button>
        <button type="button" className={btnGhost} onClick={() => setFullscreen((v) => !v)}>
          {fullscreen ? "Exit full-screen" : "⛶ Full-screen"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)_290px]">
        {/* Left sidebar — symbols */}
        <aside className="order-2 lg:order-1">
          <Card title="Symbols — click to insert">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search symbols… e.g. fraction, pi, integral"
              className={inputCls}
              aria-label="Search symbols"
            />
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Tip: a symbol goes in where the cursor is — click at the end of your equation (or press End) to add it there.
            </p>
            {query ? (
              <div className="mt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {searchResults.length} result{searchResults.length === 1 ? "" : "s"}
                </p>
                {searchResults.length === 0 ? (
                  <p className="text-sm text-slate-400">No symbol matches “{search}”.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {searchResults.map(({ group, item }) => (
                      <button
                        key={group + item.label + item.insert}
                        type="button"
                        onClick={() => insertIntoActive(item.insert)}
                        title={`${item.label} — ${group}`}
                        className="flex min-h-[44px] min-w-[52px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-base text-slate-100 transition hover:border-accent/60 hover:bg-accent/10"
                        dangerouslySetInnerHTML={{ __html: renderInline(item.show) }}
                        aria-label={`Insert ${item.label}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {PALETTE.map((g) => (
                  <div key={g.title} className="rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setOpenGroups((o) => ({ ...o, [g.title]: !o[g.title] }))}
                      className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-semibold text-slate-200"
                      aria-expanded={!!openGroups[g.title]}
                    >
                      {g.title}
                      <span className="text-slate-500">{openGroups[g.title] ? "−" : "+"}</span>
                    </button>
                    {openGroups[g.title] && (
                      <div className="flex flex-wrap gap-2 border-t border-white/5 px-3 py-3">
                        {g.items.map((item) => (
                          <button
                            key={item.label + item.insert}
                            type="button"
                            onClick={() => insertIntoActive(item.insert)}
                            title={item.label}
                            className="flex min-h-[44px] min-w-[52px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-base text-slate-100 transition hover:border-accent/60 hover:bg-accent/10"
                            dangerouslySetInnerHTML={{ __html: renderInline(item.show) }}
                            aria-label={`Insert ${item.label}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="rounded-xl border border-white/10 px-3 py-3">
                  <p className="text-sm font-semibold text-slate-200">Matrix builder</p>
                  <div className="mt-2 flex items-center gap-3 text-sm text-slate-300">
                    <label>
                      Rows{" "}
                      <select value={matrixRows} onChange={(e) => setMatrixRows(Number(e.target.value))} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-slate-100">
                        {[2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Columns{" "}
                      <select value={matrixCols} onChange={(e) => setMatrixCols(Number(e.target.value))} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-slate-100">
                        {[2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <button type="button" className={btnGhost} onClick={() => insertIntoActive(matrixLatex(matrixRows, matrixCols))}>
                      Insert
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </aside>

        {/* Center — workspace */}
        <div className="order-1 space-y-6 lg:order-2">
          <Card title="Equation workspace — click a line, then build">
            <div className={`rounded-2xl border p-4 sm:p-6 ${paperDark ? "border-white/10 bg-slate-900" : "border-black/10 bg-white"}`}>
              {lines.map((line, i) => (
                <div key={line.id} className={`py-2 ${i > 0 ? "border-t border-dashed border-slate-400/30" : ""}`}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className={`text-xs font-semibold uppercase tracking-[0.14em] ${paperDark ? "text-slate-400" : "text-slate-500"}`}>
                      Equation {i + 1}
                    </span>
                    <span className="flex gap-1.5">
                      <PaperCopyButton text={line.latex} paperDark={paperDark} />
                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(line.id)}
                          className={`rounded-lg border px-2 py-1 text-xs transition ${paperDark ? "border-white/15 text-slate-300 hover:border-red-400/50 hover:text-red-300" : "border-slate-300 text-slate-600 hover:border-red-400 hover:text-red-600"}`}
                          aria-label={`Delete equation ${i + 1}`}
                        >
                          Delete
                        </button>
                      )}
                    </span>
                  </div>
                  <MathLine
                    line={line}
                    index={i}
                    active={line.id === activeId}
                    paperDark={paperDark}
                    onInput={handleInput}
                    onFocus={setActiveId}
                    onUndoState={handleUndoState}
                    registerRef={registerRef}
                  />
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Shortcuts: Ctrl+Z undo · Ctrl+Shift+Z redo · Ctrl+S save to history · Ctrl+Enter new equation line. Your work autosaves in this browser — close the page and it will be here when you come back.
            </p>
          </Card>

          <Card title="Quick templates — click to load an editable equation">
            <div className="flex flex-wrap gap-2.5">
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => loadIntoActive(t.latex)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-slate-200 transition hover:border-accent/60 hover:text-white"
                >
                  <span className="font-semibold">{t.name}</span>
                  <span className="text-slate-400" dangerouslySetInnerHTML={{ __html: renderInline(t.latex) }} />
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right sidebar — output & export */}
        <aside className="order-3 space-y-4">
          <Card title="Output & export">
            <p className="mb-3 text-sm leading-relaxed text-slate-400">
              Everything below works on the equation line you clicked last. Add more lines to export them together.
            </p>
            {status && <p className="mb-3 rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm leading-relaxed text-slate-200">{status}</p>}
            <div className="flex flex-col gap-2.5">
              <button type="button" className={btnPrimary} onClick={copyForWord}>
                Copy for Word
              </button>
              <button type="button" className={btnPrimary} onClick={downloadDocx}>
                Download Word (.docx)
              </button>
              <CopyButton text={activeLine?.latex ?? ""} label="Copy LaTeX" />
              <CopyButton text={mathmlOf(activeId)} label="Copy MathML" />
              <CopyButton text={plainTextOf(activeId)} label="Copy plain text" />
              <CopyButton text={allLatex} label="Copy all lines (LaTeX)" />
              <button type="button" className={btnGhost} onClick={downloadPng}>
                Download PNG
              </button>
              <button type="button" className={btnGhost} onClick={downloadSvg}>
                Download SVG
              </button>
              <button type="button" className={btnGhost} onClick={exportPdf}>
                Export PDF
              </button>
            </div>
          </Card>

          <Card title="How to paste into Word">
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
              <li>Click <strong className="text-slate-200">Copy for Word</strong>.</li>
              <li>In Word, press <strong className="text-slate-200">Ctrl+V</strong> — the equation should arrive as a real, editable equation.</li>
              <li>If Word pastes it as text instead, click <strong className="text-slate-200">Download Word (.docx)</strong>, open the file, and copy the equation from there into your assignment.</li>
              <li>Google Docs does not accept pasted equations — use the PNG image there, or open the .docx in Word first and copy from Word.</li>
            </ol>
          </Card>
        </aside>
      </div>

      <div className="mt-6">
        <Card title="Your saved equations">
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">Nothing saved yet — build an equation and press “Save to history” (or Ctrl+S). Saved only in this browser, on this device.</p>
          ) : (
            <ul className="space-y-2.5">
              {history.map((item) => (
                <li key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <button type="button" onClick={() => loadIntoActive(item)} className="min-w-0 flex-1 overflow-x-auto text-left text-slate-100" aria-label="Load this equation">
                    <span dangerouslySetInnerHTML={{ __html: renderInline(item) }} />
                  </button>
                  <button type="button" onClick={() => removeFromHistory(item)} className="shrink-0 rounded-lg border border-white/10 px-2 py-1 text-xs text-slate-400 transition hover:border-red-400/50 hover:text-red-300" aria-label="Delete this equation">
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Hidden white-background render used only for PNG / SVG / PDF export. */}
      <div aria-hidden className="pointer-events-none absolute -left-[10000px] top-0">
        <div ref={exportRef} className="bg-white px-8 py-6 text-slate-900" style={{ fontSize: 28 }}>
          {exportHtml.map((h, i) => (
            <div key={i} className="py-2" dangerouslySetInnerHTML={{ __html: h }} />
          ))}
        </div>
      </div>
    </div>
  );
}
