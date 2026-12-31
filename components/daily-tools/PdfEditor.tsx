"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PDFDocument as PdfLibDocument, PDFName, PDFTextField, PDFCheckBox } from "pdf-lib";
import { Card, btnGhost, btnPrimary, inputCls } from "@/components/career/ui";
import type {
  Annotation,
  FindMatch,
  FormFieldInfo,
  LoadedDoc,
  Overlay,
  PageItem,
  Quad,
  ToolMode,
} from "./pdf-editor/types";
import { downloadBlob, newId } from "./pdf-editor/types";
import { buildPdf } from "./pdf-editor/build";
import { PageView, type PendingImage } from "./pdf-editor/PageView";
import { SignaturePad } from "./pdf-editor/SignaturePad";
import { extractTextItems, loadPdfJs, openPdfJsDoc } from "./pdf-editor/pdfjs";
import type { FindHighlight } from "./pdf-editor/TextLayer";

/**
 * Free PDF Editor — PDFgear-style reader + editor, all in the browser.
 *
 * Read: continuous scrolling pages, zoom, fit width/page, find text,
 * selectable text. Edit: cover-and-retype text lines (PDFs cannot reflow
 * like Word — the UI says so plainly), annotations (highlight, underline,
 * strike, notes, shapes, freehand, text boxes, stamps), fill AcroForm
 * fields, draw/type/upload a signature. Organise: merge, split, reorder,
 * rotate, delete, crop, insert blank page, export pages as images.
 * Nothing is ever uploaded.
 */

type LoadedDocInternal = LoadedDoc;

const MODES: { id: ToolMode; label: string; hint: string }[] = [
  { id: "select", label: "Select", hint: "Select and copy text" },
  { id: "edit-text", label: "Edit text", hint: "Click a line to retype it (old line is covered)" },
  { id: "highlight", label: "Highlight", hint: "Select text to highlight it" },
  { id: "underline", label: "Underline", hint: "Select text to underline it" },
  { id: "strike", label: "Strikethrough", hint: "Select text to strike it through" },
  { id: "note", label: "Note", hint: "Click the page to drop a sticky note" },
  { id: "textbox", label: "Text box", hint: "Click the page to add a text box" },
  { id: "shape-rect", label: "Rectangle", hint: "Drag a rectangle on the page" },
  { id: "shape-ellipse", label: "Ellipse", hint: "Drag an ellipse on the page" },
  { id: "shape-line", label: "Line", hint: "Drag a line on the page" },
  { id: "shape-arrow", label: "Arrow", hint: "Drag an arrow on the page" },
  { id: "freehand", label: "Draw", hint: "Draw freehand on the page" },
  { id: "stamp", label: "Stamp", hint: "Click the page to stamp it" },
  { id: "crop", label: "Crop", hint: "Drag a rectangle to crop this page" },
  { id: "erase", label: "Eraser", hint: "Click an annotation to remove it" },
  { id: "fill-form", label: "Fill form", hint: "Click into a form field and type" },
];

const STAMPS = ["APPROVED", "DRAFT", "CONFIDENTIAL", "REVIEWED", "URGENT"];

function blankThumb(): string {
  const c = document.createElement("canvas");
  c.width = 150;
  c.height = 212;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#d1d5db";
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  return c.toDataURL("image/png");
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const b64 = dataUrl.split(",")[1] ?? "";
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function extractFormFields(pdfDoc: PdfLibDocument): FormFieldInfo[] {
  let form;
  try {
    form = pdfDoc.getForm();
  } catch {
    return [];
  }
  let fields;
  try {
    fields = form.getFields();
  } catch {
    return [];
  }
  if (fields.length === 0) return [];
  const pages = pdfDoc.getPages();
  const out: FormFieldInfo[] = [];
  for (const f of fields) {
    const isText = f instanceof PDFTextField;
    const isBox = f instanceof PDFCheckBox;
    if (!isText && !isBox) continue;
    try {
      const widgets = f.acroField.getWidgets();
      for (const w of widgets) {
        let rect: { x: number; y: number; width: number; height: number };
        try {
          rect = w.getRectangle();
        } catch {
          continue;
        }
        let pageIndex = -1;
        try {
          const pRef = w.dict.get(PDFName.of("P"));
          pageIndex = pages.findIndex((p) => p.ref && p.ref.toString() === String(pRef));
        } catch {
          pageIndex = -1;
        }
        out.push({
          name: f.getName(),
          type: isText ? "text" : "checkbox",
          pageIndex,
          rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
        });
      }
    } catch {
      /* skip this field */
    }
  }
  return out;
}

function annLabel(a: Annotation): string {
  if (a.kind === "highlight") return "Highlight";
  if (a.kind === "underline") return "Underline";
  if (a.kind === "strike") return "Strikethrough";
  if (a.kind === "note") return `Note: ${a.text}`;
  if (a.kind === "shape") return `Shape (${a.shape})`;
  if (a.kind === "freehand") return "Drawing";
  if (a.kind === "textbox") return `Text box: ${a.text.slice(0, 30)}`;
  if (a.kind === "stamp") return `Stamp: ${a.label}`;
  return "Annotation";
}

export function PdfEditor() {
  const [docs, setDocs] = useState<LoadedDocInternal[]>([]);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const [mode, setMode] = useState<ToolMode>("select");
  const [scale, setScale] = useState(1);
  const [zoomMode, setZoomMode] = useState<"fit-width" | "fit-page" | "custom">("fit-width");
  const [viewMode, setViewMode] = useState<"single" | "double">("single");
  const [bg, setBg] = useState<"dark" | "light" | "grey">("dark");
  const [findQuery, setFindQuery] = useState("");
  const [findIndex, setFindIndex] = useState(0);
  const [jumpValue, setJumpValue] = useState("");
  const [textValue, setTextValue] = useState("");
  const [fontSize, setFontSize] = useState(14);
  const [textColor, setTextColor] = useState("#000000");
  const [hlColor, setHlColor] = useState("#facc15");
  const [shapeColor, setShapeColor] = useState("#2563eb");
  const [penWidth, setPenWidth] = useState(2);
  const [stampLabel, setStampLabel] = useState(STAMPS[0]);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [imageWidthPt, setImageWidthPt] = useState(120);
  const [showSignature, setShowSignature] = useState(false);
  const [pageNumbers, setPageNumbers] = useState(false);
  const [watermark, setWatermark] = useState("");
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const readerRef = useRef<HTMLDivElement | null>(null);
  const pageEls = useRef(new Map<string, HTMLDivElement>());
  const [readerW, setReaderW] = useState(900);

  const selectedPage = pages.find((p) => p.id === selectedId) ?? pages[0] ?? null;
  const docById = useMemo(() => new Map(docs.map((d) => [d.id, d])), [docs]);

  const flash = useCallback((msg: string) => {
    setStatus(msg);
    setTimeout(() => setStatus(""), 7000);
  }, []);

  // Measure the reader width (for fit-width zoom + resize).
  useEffect(() => {
    const el = readerRef.current;
    if (!el) return;
    const measure = () => setReaderW(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pages.length]);

  const firstPageDims = useMemo(() => {
    const p = pages[0];
    if (!p) return { w: 595, h: 842 };
    const rot = ((p.rotation % 360) + 360) % 360;
    return { w: rot === 90 || rot === 270 ? p.height : p.width, h: rot === 90 || rot === 270 ? p.width : p.height };
  }, [pages]);

  const fitScale = useMemo(() => {
    const availW = viewMode === "double" ? readerW / 2 - 40 : readerW - 48;
    const byW = availW / firstPageDims.w;
    if (zoomMode === "fit-page") {
      const byH = (typeof window !== "undefined" ? window.innerHeight * 0.62 : 600) / firstPageDims.h;
      return Math.max(0.2, Math.min(2.5, Math.min(byW, byH)));
    }
    return Math.max(0.2, Math.min(2.5, byW));
  }, [readerW, viewMode, firstPageDims, zoomMode]);

  const effectiveScale = zoomMode === "custom" ? scale : fitScale;

  // --- Find ---
  const findMatches: FindMatch[] = useMemo(() => {
    const q = findQuery.trim().toLowerCase();
    if (!q) return [];
    const out: FindMatch[] = [];
    pages.forEach((p, pageIndex) => {
      if (p.kind !== "pdf") return;
      const doc = docById.get(p.docId ?? "");
      const items = doc?.textByPage[p.srcIndex] ?? [];
      items.forEach((it, itemIndex) => {
        const lower = it.str.toLowerCase();
        let at = 0;
        for (;;) {
          const i = lower.indexOf(q, at);
          if (i < 0) break;
          out.push({ pageIndex, itemIndex, start: i, length: q.length });
          at = i + Math.max(1, q.length);
        }
      });
    });
    return out;
  }, [findQuery, pages, docById]);

  const currentMatch = findMatches.length > 0 ? findMatches[findIndex % findMatches.length] : null;

  useEffect(() => {
    setFindIndex(0);
  }, [findQuery]);

  useEffect(() => {
    if (!currentMatch) return;
    const page = pages[currentMatch.pageIndex];
    if (!page) return;
    // Instant jump (not smooth): a smooth scroll keeps animating after the
    // query changes and fights the reader's own scrolling.
    pageEls.current.get(page.id)?.scrollIntoView({ block: "center", behavior: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [findIndex, findQuery]);

  const findHighlightsByPage = useMemo(() => {
    const map = new Map<number, FindHighlight[]>();
    findMatches.forEach((m, i) => {
      const arr = map.get(m.pageIndex) ?? [];
      arr.push({ key: `find-${i}`, itemIndex: m.itemIndex, start: m.start, length: m.length, current: currentMatch === m });
      map.set(m.pageIndex, arr);
    });
    return map;
  }, [findMatches, currentMatch]);

  function scrollToPage(id: string) {
    setSelectedId(id);
    pageEls.current.get(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function registerEl(id: string, el: HTMLDivElement | null) {
    if (el) pageEls.current.set(id, el);
    else pageEls.current.delete(id);
  }

  function updatePage(id: string, fn: (p: PageItem) => PageItem) {
    setPages((prev) => prev.map((p) => (p.id === id ? fn(p) : p)));
  }

  function addOverlay(pageId: string, ov: Overlay) {
    updatePage(pageId, (p) => ({ ...p, overlays: [...p.overlays, ov] }));
  }

  function addAnnotation(pageId: string, ann: Annotation) {
    updatePage(pageId, (p) => ({ ...p, annotations: [...p.annotations, ann] }));
    flash("Annotation added ✓");
  }

  async function renderThumb(pdfjs: import("pdfjs-dist").PDFDocumentProxy, pageNum: number, rotation: number): Promise<string> {
    const page = await pdfjs.getPage(pageNum);
    const viewport = page.getViewport({ scale: 0.25, rotation });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    await page.render({ canvas, viewport }).promise;
    return canvas.toDataURL("image/jpeg", 0.8);
  }

  async function handleFiles(files: File[] | null) {
    if (!files || files.length === 0) return;
    setBusy("Loading files…");
    const pdfjs = await loadPdfJs();
    const newDocs: LoadedDocInternal[] = [];
    const newPages: PageItem[] = [];
    for (const file of Array.from(files)) {
      const isImage = file.type.startsWith("image/");
      try {
        if (isImage) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result));
            r.onerror = () => reject(new Error("read failed"));
            r.readAsDataURL(file);
          });
          const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
            img.onerror = () => reject(new Error("image load failed"));
            img.src = dataUrl;
          });
          const bytes = new Uint8Array(await file.arrayBuffer());
          let type: "jpg" | "png" = "png";
          if (file.type === "image/jpeg") type = "jpg";
          else if (file.type === "image/png") type = "png";
          else {
            const pngBytes = await new Promise<Uint8Array<ArrayBuffer>>((resolve, reject) => {
              const img = new Image();
              img.onload = () => {
                const c = document.createElement("canvas");
                c.width = img.naturalWidth;
                c.height = img.naturalHeight;
                const ctx = c.getContext("2d");
                if (!ctx) return reject(new Error("canvas failed"));
                ctx.drawImage(img, 0, 0);
                c.toBlob((b) => {
                  if (!b) return reject(new Error("png encode failed"));
                  b.arrayBuffer().then((ab) => resolve(new Uint8Array(ab)));
                }, "image/png");
              };
              img.onerror = () => reject(new Error("image load failed"));
              img.src = dataUrl;
            });
            type = "png";
            newPages.push({
              id: newId(), kind: "image", docName: file.name, srcIndex: 0, rotation: 0,
              width: dims.w, height: dims.h, thumb: dataUrl, selected: false, overlays: [], annotations: [],
              imgDataUrl: dataUrl, imgBytes: pngBytes, imgType: "png",
            });
            continue;
          }
          newPages.push({
            id: newId(), kind: "image", docName: file.name, srcIndex: 0, rotation: 0,
            width: dims.w, height: dims.h, thumb: dataUrl, selected: false, overlays: [], annotations: [],
            imgDataUrl: dataUrl, imgBytes: bytes, imgType: type,
          });
          continue;
        }
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
          flash(`Skipped ${file.name} — only PDF and image files are supported.`);
          continue;
        }
        const ab = await file.arrayBuffer();
        const pdfDoc = await PdfLibDocument.load(new Uint8Array(ab), { ignoreEncryption: true });
        const pdfjsDoc = await openPdfJsDoc(ab);
        const docId = newId();
        // Extract text (for find + edit lines) and form fields once, up front.
        const textByPage: LoadedDocInternal["textByPage"] = [];
        for (let i = 0; i < pdfDoc.getPageCount(); i++) {
          try {
            const pg = await pdfjsDoc.getPage(i + 1);
            textByPage.push(await extractTextItems(pg));
          } catch {
            textByPage.push([]);
          }
        }
        const formFields = extractFormFields(pdfDoc);
        newDocs.push({ id: docId, name: file.name, pdfDoc, pdfjs: pdfjsDoc, pageCount: pdfDoc.getPageCount(), size: file.size, formFields, textByPage });
        for (let i = 0; i < pdfDoc.getPageCount(); i++) {
          const src = pdfDoc.getPage(i);
          const w = src.getWidth();
          const h = src.getHeight();
          const rotation = src.getRotation().angle;
          const thumb = await renderThumb(pdfjsDoc, i + 1, rotation);
          newPages.push({
            id: newId(), kind: "pdf", docId, docName: file.name, srcIndex: i, rotation: 0,
            width: w, height: h, thumb, selected: false, overlays: [], annotations: [],
          });
        }
      } catch (e) {
        flash(`Could not open ${file.name} — ${e instanceof Error ? e.message : "the file may be damaged or password-protected"}.`);
      }
    }
    setDocs((d) => [...d, ...newDocs]);
    setPages((prev) => {
      const next = [...prev, ...newPages];
      if (!selectedId && next.length > 0) setSelectedId(next[0].id);
      return next;
    });
    setBusy("");
    if (newPages.length > 0) {
      flash(`${newPages.length} page${newPages.length === 1 ? "" : "s"} loaded — read, annotate, edit or download.`);
    }
  }

  function movePage(id: string, dir: -1 | 1) {
    setPages((prev) => {
      const i = prev.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  async function rotatePage(id: string) {
    const p = pages.find((x) => x.id === id);
    if (!p || p.kind !== "pdf") return;
    const newRotation = (p.rotation + 90) % 360;
    updatePage(id, (x) => ({ ...x, rotation: newRotation }));
    const doc = docs.find((d) => d.id === p.docId);
    if (!doc) return;
    try {
      const srcRotation = doc.pdfDoc.getPage(p.srcIndex).getRotation().angle;
      const totalRotation = (((srcRotation + newRotation) % 360) + 360) % 360;
      const thumb = await renderThumb(doc.pdfjs, p.srcIndex + 1, totalRotation);
      if (thumb) updatePage(id, (x) => ({ ...x, thumb }));
    } catch {
      /* keep the previous thumbnail */
    }
  }

  function removePage(id: string) {
    setPages((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (id === selectedId && next.length > 0) setSelectedId(next[0].id);
      return next;
    });
  }

  function insertBlankPage() {
    const idx = selectedPage ? pages.findIndex((p) => p.id === selectedPage.id) : pages.length - 1;
    const blank: PageItem = {
      id: newId(), kind: "blank", docName: "Blank page", srcIndex: -1, rotation: 0,
      width: 595, height: 842, thumb: blankThumb(), selected: false, overlays: [], annotations: [],
    };
    setPages((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, blank);
      return next;
    });
    flash("Blank page added ✓");
  }

  function clearCrop() {
    if (!selectedPage) return;
    updatePage(selectedPage.id, (p) => {
      const next = { ...p };
      delete next.crop;
      return next;
    });
    flash("Crop removed.");
  }

  async function downloadWith(items: PageItem[], name: string) {
    if (items.length === 0) {
      flash("Add a PDF or image first.");
      return;
    }
    setBusy("Building your PDF…");
    try {
      const blob = await buildPdf(items, docs, { pageNumbers, watermark, formValues });
      downloadBlob(blob, name);
      flash(`Downloaded ✓ — ${items.length} page${items.length === 1 ? "" : "s"}.`);
    } catch {
      flash("Could not build the PDF — try fewer or smaller files.");
    }
    setBusy("");
  }

  function downloadMerged() {
    downloadWith(pages, "edited.pdf");
  }

  function downloadSelected() {
    const chosen = pages.filter((p) => p.selected);
    if (chosen.length === 0) {
      flash("Tick the pages you want first (the checkbox on each page).");
      return;
    }
    downloadWith(chosen, "extracted-pages.pdf");
  }

  function downloadThisPage() {
    if (!selectedPage) {
      flash("Add a PDF first.");
      return;
    }
    downloadWith([selectedPage], "page.pdf");
  }

  async function exportPageImage(format: "png" | "jpg") {
    if (!selectedPage) return;
    setBusy("Exporting page image…");
    try {
      if (selectedPage.kind === "image" && selectedPage.imgDataUrl) {
        const a = document.createElement("a");
        a.href = selectedPage.imgDataUrl;
        a.download = `page.${format}`;
        a.click();
        setBusy("");
        return;
      }
      if (selectedPage.kind === "blank") {
        const c = document.createElement("canvas");
        c.width = 1240;
        c.height = 1754;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        c.toBlob((b) => b && downloadBlob(b, `page.${format}`), format === "png" ? "image/png" : "image/jpeg", 0.92);
        setBusy("");
        return;
      }
      const doc = docs.find((d) => d.id === selectedPage.docId);
      if (!doc) return;
      await loadPdfJs();
      const page = await doc.pdfjs.getPage(selectedPage.srcIndex + 1);
      const totalRotation = ((page.rotate + selectedPage.rotation) % 360 + 360) % 360;
      const viewport = page.getViewport({ scale: 2, rotation: totalRotation });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      await page.render({ canvas, viewport }).promise;
      canvas.toBlob((b) => {
        if (b) downloadBlob(b, `page-${pages.findIndex((p) => p.id === selectedPage.id) + 1}.${format}`);
        setBusy("");
      }, format === "png" ? "image/png" : "image/jpeg", 0.92);
    } catch {
      flash("Could not export this page.");
      setBusy("");
    }
  }

  function clearAll() {
    if (pages.length === 0) return;
    if (!window.confirm("Remove all files and pages? Your downloads are already saved, but this workspace will be empty.")) return;
    setDocs([]);
    setPages([]);
    setSelectedId("");
    setMode("select");
    setFormValues({});
    setFindQuery("");
    flash("Workspace cleared.");
  }

  async function handlePendingImageFile(file: File | null) {
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("read failed"));
        r.readAsDataURL(file);
      });
      const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => reject(new Error("image load failed"));
        img.src = dataUrl;
      });
      let bytes = new Uint8Array(await file.arrayBuffer());
      let type: "jpg" | "png" = file.type === "image/jpeg" ? "jpg" : "png";
      if (file.type !== "image/jpeg" && file.type !== "image/png") {
        const pngBytes = await new Promise<Uint8Array<ArrayBuffer>>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext("2d");
            if (!ctx) return reject(new Error("canvas failed"));
            ctx.drawImage(img, 0, 0);
            c.toBlob((b) => {
              if (!b) return reject(new Error("png encode failed"));
              b.arrayBuffer().then((ab) => resolve(new Uint8Array(ab)));
            }, "image/png");
          };
          img.onerror = () => reject(new Error("image load failed"));
          img.src = dataUrl;
        });
        bytes = pngBytes;
        type = "png";
      }
      setPendingImage({ dataUrl, bytes, type, w: dims.w, h: dims.h });
      setMode("place-image");
      flash("Image ready — click on the page where it should go.");
    } catch {
      flash("Could not read that image.");
    }
  }

  function onPlaceText(pageId: string, x: number, y: number) {
    const text = textValue.trim();
    if (!text) {
      flash("Type the text first, then click where it should go.");
      return;
    }
    const estW = fontSize * 0.55 * text.length;
    const page = pages.find((p) => p.id === pageId);
    const vw = page ? (page.rotation === 90 || page.rotation === 270 ? page.height : page.width) : 595;
    const px = Math.min(Math.max(x, 0), Math.max(vw - estW, 0));
    addOverlay(pageId, { id: newId(), kind: "text", x: px, y, text, fontSize, color: textColor });
    setMode("select");
    flash("Text placed ✓");
  }

  function onPlaceImage(pageId: string, x: number, y: number) {
    if (!pendingImage) {
      flash("Choose an image first, then click where it should go.");
      return;
    }
    const ratio = pendingImage.h / pendingImage.w;
    const page = pages.find((p) => p.id === pageId);
    const vw = page ? (page.rotation === 90 || page.rotation === 270 ? page.height : page.width) : 595;
    const vh = page ? (page.rotation === 90 || page.rotation === 270 ? page.width : page.height) : 842;
    const px = Math.min(Math.max(x, 0), Math.max(vw - imageWidthPt, 0));
    const py = Math.min(Math.max(y, 0), Math.max(vh - imageWidthPt * ratio, 0));
    addOverlay(pageId, {
      id: newId(), kind: "image", x: px, y: py,
      imgDataUrl: pendingImage.dataUrl, imgBytes: pendingImage.bytes, imgType: pendingImage.type,
      imgW: imageWidthPt, imgH: imageWidthPt * ratio,
    });
    setPendingImage(null);
    setMode("select");
    flash("Image placed ✓");
  }

  function onSelection(pageId: string, quads: Quad[]) {
    const kind = mode === "highlight" ? "highlight" : mode === "underline" ? "underline" : "strike";
    const color = mode === "highlight" ? hlColor : shapeColor;
    addAnnotation(pageId, { id: newId(), kind, quads, color });
  }

  const totalPages = pages.length;
  const selectedIndex = selectedPage ? pages.findIndex((p) => p.id === selectedPage.id) : -1;
  const selectedDoc = selectedPage?.docId ? docById.get(selectedPage.docId) : undefined;
  const allFormFields = docs.flatMap((d) => d.formFields);
  const bgCls = bg === "dark" ? "bg-slate-950/80" : bg === "light" ? "bg-slate-100" : "bg-slate-700/60";

  return (
    <div>
      <style>{`.pdf-text-layer span::selection { background: rgba(59, 130, 246, 0.35); color: transparent; }`}</style>

      {/* Upload */}
      <Card title="1 — Add your files">
        <p className="mb-3 text-sm leading-relaxed text-slate-400">
          PDF files and images (JPG, PNG, WebP) — they never leave this browser. Nothing is uploaded, no account needed.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} onClick={() => fileInputRef.current?.click()}>
            Add PDFs or images
          </button>
          {pages.length > 0 && (
            <button type="button" className={btnGhost} onClick={clearAll}>
              Clear all
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            // Snapshot the files FIRST: a FileList is a live view of the
            // input, so clearing the input below would empty the very list
            // handleFiles is about to read (that silent failure shipped in
            // the first deploy — uploads did nothing, no error shown).
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            handleFiles(files);
          }}
        />
        {docs.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
            {docs.map((d) => (
              <li key={d.id} className="flex justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                <span className="min-w-0 truncate">{d.name}</span>
                <span className="shrink-0 text-slate-400">{d.pageCount} pages · {(d.size / 1024).toFixed(0)} KB</span>
              </li>
            ))}
          </ul>
        )}
        {busy && <p className="mt-3 text-sm text-slate-300">{busy}</p>}
        {status && <p className="mt-3 rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm leading-relaxed text-slate-200">{status}</p>}
      </Card>

      {pages.length === 0 ? (
        <div className="mt-6">
          <Card title="What you can do">
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
              <li><strong className="text-slate-200">Read</strong> — the whole document scrolls like a book, with zoom, find text and selectable, copyable text.</li>
              <li><strong className="text-slate-200">Edit text</strong> — click a line and retype it. The old line is covered with white, because a PDF cannot reflow text like Word.</li>
              <li><strong className="text-slate-200">Annotate</strong> — highlight, underline, strike through, sticky notes, shapes, freehand drawing, text boxes and stamps.</li>
              <li><strong className="text-slate-200">Fill &amp; sign</strong> — fill in PDF form fields and draw, type or upload a signature.</li>
              <li><strong className="text-slate-200">Organise</strong> — merge, split, reorder, rotate, delete, crop pages, insert a blank page, export a page as an image.</li>
              <li><strong className="text-slate-200">Download</strong> — merged PDF, selected pages only, or one page, with optional page numbers and watermark.</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Honest limits: text already printed inside a PDF cannot be reflowed like Word — edits cover the old line and type new text on top. This tool does not do OCR, does not convert PDF to Word, and has no AI chat. Password-protected PDFs may not open. Very large files (over ~25 MB or 100 pages) may be slow on a phone.
            </p>
          </Card>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {/* Toolbar */}
          <Card title="2 — Reader">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={btnGhost} onClick={() => { setZoomMode("custom"); setScale(Math.max(0.25, effectiveScale - 0.25)); }} aria-label="Zoom out">−</button>
              <span className="min-w-12 text-center text-sm text-slate-200">{Math.round(effectiveScale * 100)}%</span>
              <button type="button" className={btnGhost} onClick={() => { setZoomMode("custom"); setScale(Math.min(3, effectiveScale + 0.25)); }} aria-label="Zoom in">+</button>
              <button type="button" className={zoomMode === "fit-width" ? btnPrimary : btnGhost} onClick={() => setZoomMode("fit-width")}>Fit width</button>
              <button type="button" className={zoomMode === "fit-page" ? btnPrimary : btnGhost} onClick={() => setZoomMode("fit-page")}>Fit page</button>
              <button type="button" className={viewMode === "single" ? btnPrimary : btnGhost} onClick={() => setViewMode("single")}>Single page</button>
              <button type="button" className={viewMode === "double" ? btnPrimary : btnGhost} onClick={() => setViewMode("double")}>Double page</button>
              <label className="ml-1 flex items-center gap-1.5 text-sm text-slate-300">
                Page
                <input
                  value={jumpValue}
                  onChange={(e) => setJumpValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const n = Number(jumpValue);
                      if (n >= 1 && n <= totalPages) scrollToPage(pages[n - 1].id);
                    }
                  }}
                  placeholder={`${selectedIndex + 1} / ${totalPages}`}
                  className="w-20 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-center text-sm text-slate-100"
                />
              </label>
              <label className="flex items-center gap-1.5 text-sm text-slate-300">
                Background
                <select value={bg} onChange={(e) => setBg(e.target.value as "dark" | "light" | "grey")} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100">
                  <option value="dark">Dark</option>
                  <option value="grey">Grey</option>
                  <option value="light">Light</option>
                </select>
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder="Find text in the document…"
                className={`${inputCls} min-w-52 flex-1`}
                aria-label="Find text"
              />
              {findQuery.trim() && (
                <>
                  <span className="text-sm text-slate-300">
                    {findMatches.length === 0 ? "No matches" : `${findMatches.length} match${findMatches.length === 1 ? "" : "es"} — ${findIndex % findMatches.length + 1} of ${findMatches.length}`}
                  </span>
                  <button type="button" className={btnGhost} disabled={findMatches.length === 0} onClick={() => setFindIndex((i) => (i - 1 + findMatches.length) % findMatches.length)}>‹ Prev</button>
                  <button type="button" className={btnGhost} disabled={findMatches.length === 0} onClick={() => setFindIndex((i) => (i + 1) % findMatches.length)}>Next ›</button>
                </>
              )}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Scroll through the whole document below. In Select mode, drag over text to copy it. {mode !== "select" ? `Current tool: ${MODES.find((m) => m.id === mode)?.label}.` : ""}
            </p>
          </Card>

          {/* Tools */}
          <Card title="3 — Tools">
            <div className="flex flex-wrap gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  title={m.hint}
                  className={mode === m.id ? btnPrimary : btnGhost}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-white/5 pt-3 text-sm text-slate-300">
              <label className="flex items-center gap-2">
                Highlight colour
                <input type="color" value={hlColor} onChange={(e) => setHlColor(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-white/5" />
              </label>
              <label className="flex items-center gap-2">
                Pen / shape colour
                <input type="color" value={shapeColor} onChange={(e) => setShapeColor(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-white/5" />
              </label>
              <label className="flex items-center gap-2">
                Pen width
                <input type="range" min={1} max={8} value={penWidth} onChange={(e) => setPenWidth(Number(e.target.value))} aria-label="Pen width" />
                <span className="text-xs text-slate-400">{penWidth} pt</span>
              </label>
              <label className="flex items-center gap-2">
                Stamp
                <select value={stampLabel} onChange={(e) => setStampLabel(e.target.value)} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100">
                  {STAMPS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            {mode === "edit-text" && (
              <p className="mt-2 text-xs leading-relaxed text-amber-300/90">
                Edits cover the old line with white and type new text on top — PDFs cannot reflow text like Word, so the new text uses a plain font and does not push the rest of the line along.
              </p>
            )}
          </Card>

          <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)_280px]">
            {/* Thumbnails */}
            <aside className="order-2 lg:order-1">
              <Card title={`Pages (${totalPages})`}>
                <p className="mb-3 text-xs leading-relaxed text-slate-500">
                  Click a page to jump to it. Tick pages to extract them. Use ↑ ↓ to reorder, ⟳ to rotate, ✕ to delete.
                </p>
                <ul className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
                  {pages.map((p, i) => (
                    <li key={p.id} className={`rounded-xl border p-2 ${p.id === selectedId ? "border-accent/60 bg-accent/10" : "border-white/10 bg-white/[0.03]"}`}>
                      <button type="button" onClick={() => scrollToPage(p.id)} className="block w-full text-left" aria-label={`Jump to page ${i + 1}`}>
                        {p.thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.thumb} alt={`Page ${i + 1} of ${p.docName}`} className="mx-auto max-h-40 w-auto rounded border border-white/10 bg-white" />
                        ) : (
                          <span className="block py-6 text-center text-xs text-slate-400">No preview</span>
                        )}
                      </button>
                      <p className="mt-1.5 truncate text-xs text-slate-400">
                        {i + 1}. {p.docName}
                        {p.crop ? " · cropped" : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <label className="flex items-center gap-1 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={p.selected}
                            onChange={() => updatePage(p.id, (x) => ({ ...x, selected: !x.selected }))}
                          />
                          Extract
                        </label>
                        <button type="button" onClick={() => movePage(p.id, -1)} disabled={i === 0} className="rounded border border-white/10 px-1.5 py-0.5 text-xs text-slate-300 disabled:opacity-30" aria-label="Move page up">↑</button>
                        <button type="button" onClick={() => movePage(p.id, 1)} disabled={i === pages.length - 1} className="rounded border border-white/10 px-1.5 py-0.5 text-xs text-slate-300 disabled:opacity-30" aria-label="Move page down">↓</button>
                        {p.kind === "pdf" && (
                          <button type="button" onClick={() => rotatePage(p.id)} className="rounded border border-white/10 px-1.5 py-0.5 text-xs text-slate-300" aria-label="Rotate page 90 degrees">⟳</button>
                        )}
                        <button type="button" onClick={() => removePage(p.id)} className="rounded border border-white/10 px-1.5 py-0.5 text-xs text-slate-300 hover:border-red-400/50 hover:text-red-300" aria-label="Delete page">✕</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </aside>

            {/* Continuous reader */}
            <div className="order-1 lg:order-2">
              <div ref={readerRef} className={`max-h-[78vh] overflow-y-auto rounded-xl border border-white/10 p-4 ${bgCls}`}>
                <div className={viewMode === "double" ? "flex flex-wrap justify-center gap-4" : "flex flex-col items-center gap-4"}>
                  {pages.map((p, i) => (
                    <PageView
                      key={p.id}
                      item={p}
                      doc={docById.get(p.docId ?? "")}
                      scale={effectiveScale}
                      mode={mode}
                      hlColor={hlColor}
                      shapeColor={shapeColor}
                      penWidth={penWidth}
                      stampLabel={stampLabel}
                      textValue={textValue}
                      fontSize={fontSize}
                      textColor={textColor}
                      pendingImage={pendingImage}
                      imageWidthPt={imageWidthPt}
                      formValues={formValues}
                      findHighlights={findHighlightsByPage.get(i) ?? []}
                      onPlaceText={onPlaceText}
                      onPlaceImage={onPlaceImage}
                      onAddOverlay={addOverlay}
                      onAddAnnotation={addAnnotation}
                      onRemoveAnnotation={(pageId, annId) => updatePage(pageId, (pg) => ({ ...pg, annotations: pg.annotations.filter((a) => a.id !== annId) }))}
                      onCrop={(pageId, rect) => {
                        updatePage(pageId, (pg) => ({ ...pg, crop: rect }));
                        setMode("select");
                        flash("Page cropped ✓ — applied when you download.");
                      }}
                      onFormChange={(name, value) => setFormValues((prev) => ({ ...prev, [name]: value }))}
                      onSelection={onSelection}
                      onPageVisible={(id) => setSelectedId(id)}
                      registerEl={registerEl}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-slate-500">
                {totalPages} page{totalPages === 1 ? "" : "s"} · {selectedPage ? `viewing page ${selectedIndex + 1}` : ""}
              </p>
            </div>

            {/* Right panel */}
            <aside className="order-3 space-y-4">
              <Card title="Add text or image">
                <div className="flex flex-col gap-3">
                  <label className="text-sm text-slate-300">
                    Text to add
                    <input value={textValue} onChange={(e) => setTextValue(e.target.value)} placeholder="e.g. Asif Ali — BC260201790" className={`${inputCls} mt-1`} />
                  </label>
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="text-sm text-slate-300">
                      Size
                      <select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="ml-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-slate-100">
                        {[10, 12, 14, 18, 24, 32].map((n) => (
                          <option key={n} value={n}>{n} pt</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      Colour
                      <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-white/5" />
                    </label>
                    <button
                      type="button"
                      className={mode === "place-text" ? btnPrimary : btnGhost}
                      onClick={() => {
                        if (!textValue.trim()) {
                          flash("Type the text first.");
                          return;
                        }
                        setMode(mode === "place-text" ? "select" : "place-text");
                      }}
                    >
                      {mode === "place-text" ? "Placing… click the page" : "Add text"}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 border-t border-white/5 pt-3">
                    <button type="button" className={btnGhost} onClick={() => imageInputRef.current?.click()}>
                      Choose image (signature / stamp)
                    </button>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handlePendingImageFile(e.target.files?.[0] ?? null);
                        e.target.value = "";
                      }}
                    />
                    {pendingImage && (
                      <>
                        <span className="text-xs text-slate-400">Width</span>
                        <input
                          type="range"
                          min={40}
                          max={300}
                          value={imageWidthPt}
                          onChange={(e) => setImageWidthPt(Number(e.target.value))}
                          aria-label="Image width in points"
                        />
                        <span className="text-xs text-slate-400">{imageWidthPt} pt</span>
                      </>
                    )}
                  </div>
                  <div className="border-t border-white/5 pt-3">
                    <button type="button" className={btnGhost} onClick={() => setShowSignature((s) => !s)}>
                      {showSignature ? "Hide signature pad" : "Draw a signature"}
                    </button>
                    {showSignature && (
                      <div className="mt-2">
                        <SignaturePad
                          onDone={(dataUrl) => {
                            const img = new Image();
                            img.onload = () => {
                              const bytes = dataUrlToBytes(dataUrl);
                              setPendingImage({ dataUrl, bytes, type: "png", w: img.naturalWidth, h: img.naturalHeight });
                              setShowSignature(false);
                              setMode("place-image");
                              flash("Signature ready — click on the page where it should go.");
                            };
                            img.src = dataUrl;
                          }}
                          onClose={() => setShowSignature(false)}
                        />
                      </div>
                    )}
                  </div>
                  {selectedPage && selectedPage.overlays.length > 0 && (
                    <div className="border-t border-white/5 pt-3">
                      <p className="mb-2 text-sm font-semibold text-slate-200">Added to this page</p>
                      <ul className="space-y-1.5">
                        {selectedPage.overlays.map((ov) => (
                          <li key={ov.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-300">
                            <span className="min-w-0 truncate">{ov.kind === "text" ? `Text: ${ov.text}` : ov.kind === "edit" ? `Edited line: ${ov.text}` : "Image"}</span>
                            <button
                              type="button"
                              onClick={() => updatePage(selectedPage.id, (p) => ({ ...p, overlays: p.overlays.filter((o) => o.id !== ov.id) }))}
                              className="shrink-0 rounded border border-white/10 px-2 py-0.5 text-xs text-slate-400 hover:border-red-400/50 hover:text-red-300"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>

              {selectedPage && selectedPage.annotations.length > 0 && (
                <Card title={`Annotations on this page (${selectedPage.annotations.length})`}>
                  <ul className="space-y-1.5">
                    {selectedPage.annotations.map((a) => (
                      <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-300">
                        <span className="min-w-0 truncate">
                          {annLabel(a)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updatePage(selectedPage.id, (p) => ({ ...p, annotations: p.annotations.filter((x) => x.id !== a.id) }))}
                          className="shrink-0 rounded border border-white/10 px-2 py-0.5 text-xs text-slate-400 hover:border-red-400/50 hover:text-red-300"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {allFormFields.length > 0 && (
                <Card title={`Fill form (${allFormFields.length} field${allFormFields.length === 1 ? "" : "s"})`}>
                  <p className="mb-3 text-xs leading-relaxed text-slate-500">
                    This PDF has fillable fields. Type into them here, or pick the “Fill form” tool and click into a field on the page. Values are saved into the downloaded PDF.
                  </p>
                  <ul className="space-y-2">
                    {allFormFields.map((f) => {
                      const val = formValues[f.name];
                      return (
                        <li key={f.name} className="flex items-center gap-2 text-sm text-slate-300">
                          <span className="min-w-0 flex-1 truncate" title={f.name}>{f.name}</span>
                          {f.type === "checkbox" ? (
                            <input
                              type="checkbox"
                              checked={val === true}
                              onChange={(e) => setFormValues((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                              className="h-5 w-5 accent-sky-500"
                            />
                          ) : (
                            <input
                              type="text"
                              value={typeof val === "string" ? val : ""}
                              onChange={(e) => setFormValues((prev) => ({ ...prev, [f.name]: e.target.value }))}
                              placeholder="Type here"
                              className="w-32 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm text-slate-100"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              )}

              <Card title="Pages & export">
                <div className="flex flex-col gap-2.5">
                  <button type="button" className={btnGhost} onClick={insertBlankPage}>
                    Insert blank page after this one
                  </button>
                  {selectedPage?.crop && (
                    <button type="button" className={btnGhost} onClick={clearCrop}>
                      Remove crop from this page
                    </button>
                  )}
                  <button type="button" className={btnGhost} onClick={() => exportPageImage("png")}>
                    Export this page as PNG
                  </button>
                  <button type="button" className={btnGhost} onClick={() => exportPageImage("jpg")}>
                    Export this page as JPG
                  </button>
                </div>
              </Card>

              <Card title="Download">
                <div className="flex flex-col gap-2.5">
                  <button type="button" className={btnPrimary} onClick={downloadMerged} disabled={!!busy}>
                    Download merged PDF
                  </button>
                  <button type="button" className={btnGhost} onClick={downloadSelected} disabled={!!busy}>
                    Download selected pages
                  </button>
                  <button type="button" className={btnGhost} onClick={downloadThisPage} disabled={!!busy}>
                    Download this page only
                  </button>
                </div>
                <label className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" checked={pageNumbers} onChange={(e) => setPageNumbers(e.target.checked)} />
                  Add page numbers (“Page 1 of 5”)
                </label>
                <label className="mt-3 block text-sm text-slate-300">
                  Watermark (optional)
                  <input value={watermark} onChange={(e) => setWatermark(e.target.value)} placeholder="e.g. DRAFT" className={`${inputCls} mt-1`} />
                </label>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Your files are processed in this browser and never uploaded. Very large files (over ~25 MB or 100 pages) may be slow on a phone.
                </p>
              </Card>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
