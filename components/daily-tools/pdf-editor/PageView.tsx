"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFPageProxy } from "pdfjs-dist";
import type {
  Annotation,
  FormFieldInfo,
  LoadedDoc,
  Overlay,
  PageItem,
  Quad,
  TextItemInfo,
  ToolMode,
} from "./types";
import { fromViewport, newId, pdfPointToDisplay, pdfRectToDisplay } from "./types";
import { TextLayer, type FindHighlight } from "./TextLayer";
import { loadPdfJs } from "./pdfjs";

export type PendingImage = {
  dataUrl: string;
  bytes: Uint8Array;
  type: "jpg" | "png";
  w: number;
  h: number;
};

type EditorState =
  | { kind: "note"; x: number; y: number; text: string }
  | { kind: "textbox"; x: number; y: number; text: string }
  | { kind: "edit"; item: TextItemInfo; text: string };

type Props = {
  item: PageItem;
  doc: LoadedDoc | undefined;
  scale: number;
  mode: ToolMode;
  hlColor: string;
  shapeColor: string;
  penWidth: number;
  stampLabel: string;
  textValue: string;
  fontSize: number;
  textColor: string;
  pendingImage: PendingImage | null;
  imageWidthPt: number;
  formValues: Record<string, string | boolean>;
  findHighlights: FindHighlight[];
  onPlaceText: (pageId: string, x: number, y: number) => void;
  onPlaceImage: (pageId: string, x: number, y: number) => void;
  onAddOverlay: (pageId: string, ov: Overlay) => void;
  onAddAnnotation: (pageId: string, ann: Annotation) => void;
  onRemoveAnnotation: (pageId: string, annId: string) => void;
  onCrop: (pageId: string, rect: Quad) => void;
  onFormChange: (name: string, value: string | boolean) => void;
  onSelection: (pageId: string, quads: Quad[]) => void;
  onPageVisible: (pageId: string) => void;
  registerEl: (id: string, el: HTMLDivElement | null) => void;
};

const DRAW_MODES: ToolMode[] = [
  "place-text",
  "place-image",
  "edit-text",
  "note",
  "textbox",
  "stamp",
  "shape-rect",
  "shape-ellipse",
  "shape-line",
  "shape-arrow",
  "freehand",
  "crop",
];

export function PageView(props: Props) {
  const { item, doc, scale, mode } = props;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(0);
  const [viewportTransform, setViewportTransform] = useState<number[] | null>(null);
  const [drag, setDrag] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [stroke, setStroke] = useState<{ x: number; y: number }[] | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const rotation = ((item.rotation % 360) + 360) % 360;
  const vw = rotation === 90 || rotation === 270 ? item.height : item.width;
  const vh = rotation === 90 || rotation === 270 ? item.width : item.height;
  const dispW = Math.max(1, Math.round(vw * scale));
  const dispH = Math.max(1, Math.round(vh * scale));
  const drawMode = DRAW_MODES.includes(mode);

  // Crop preview: clip the full page down to the crop rect (screen coords).
  const clip = item.crop
    ? pdfRectToDisplay(item.crop, item.width, item.height, rotation, dispW, dispH)
    : null;
  const clipW = clip ? Math.max(1, Math.round(clip.width)) : dispW;
  const clipH = clip ? Math.max(1, Math.round(clip.height)) : dispH;
  const clipOffX = clip ? -Math.round(clip.left) : 0;
  const clipOffY = clip ? -Math.round(clip.top) : 0;

  const textItems: TextItemInfo[] = doc?.textByPage[item.srcIndex] ?? [];
  const pageFormFields: FormFieldInfo[] =
    doc?.formFields.filter((f) => f.pageIndex === item.srcIndex) ?? [];

  // Lazy render: only render the canvas when the page is near the viewport.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            props.onPageVisible(item.id);
          }
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  // Render the page canvas.
  useEffect(() => {
    if (!visible || !doc || item.kind !== "pdf") return;
    let cancelled = false;
    (async () => {
      try {
        await loadPdfJs();
        const page: PDFPageProxy = await doc.pdfjs.getPage(item.srcIndex + 1);
        const totalRotation = ((page.rotate + item.rotation) % 360 + 360) % 360;
        const viewport = page.getViewport({ scale, rotation: totalRotation });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        await page.render({ canvas, viewport }).promise;
        if (cancelled) return;
        setViewportTransform([...viewport.transform]);
        setRendered((n) => n + 1);
      } catch {
        /* thumbnail still works; the page canvas just stays blank */
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, item.id, item.rotation, scale, doc]);

  const clientToPdf = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      const el = contentRef.current;
      if (!el) return { x: 0, y: 0 };
      const r = el.getBoundingClientRect();
      const cx = Math.min(Math.max(clientX - r.left, 0), r.width);
      const cy = Math.min(Math.max(clientY - r.top, 0), r.height);
      const px = (cx / r.width) * vw;
      const py = vh - (cy / r.height) * vh;
      return fromViewport(px, py, item.width, item.height, rotation);
    },
    [item.width, item.height, rotation, vw, vh],
  );

  const clientRectToPdf = useCallback(
    (rect: DOMRect): Quad => {
      const a = clientToPdf(rect.left, rect.bottom);
      const b = clientToPdf(rect.right, rect.top);
      return {
        x: Math.min(a.x, b.x),
        y: Math.min(a.y, b.y),
        w: Math.abs(b.x - a.x),
        h: Math.abs(b.y - a.y),
      };
    },
    [clientToPdf],
  );

  function handleMouseUp() {
    if (mode !== "highlight" && mode !== "underline" && mode !== "strike") return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const layer = contentRef.current;
    if (!layer || !layer.contains(sel.anchorNode) || !layer.contains(sel.focusNode)) return;
    const quads: Quad[] = [];
    for (let i = 0; i < sel.rangeCount; i++) {
      const rects = sel.getRangeAt(i).getClientRects();
      for (let j = 0; j < rects.length; j++) {
        const q = clientRectToPdf(rects[j]);
        if (q.w > 1 && q.h > 1) quads.push(q);
      }
    }
    sel.removeAllRanges();
    if (quads.length > 0) props.onSelection(item.id, quads);
  }

  function handleClick(e: React.MouseEvent) {
    if (!drawMode) return;
    const { x, y } = clientToPdf(e.clientX, e.clientY);
    if (mode === "place-text") {
      props.onPlaceText(item.id, x, y);
    } else if (mode === "place-image") {
      props.onPlaceImage(item.id, x, y);
    } else if (mode === "note") {
      setEditor({ kind: "note", x, y, text: "" });
    } else if (mode === "textbox") {
      setEditor({ kind: "textbox", x, y, text: "" });
    } else if (mode === "stamp") {
      props.onAddAnnotation(item.id, { id: newId(), kind: "stamp", x, y, label: props.stampLabel });
    } else if (mode === "edit-text") {
      const hit = textItems.find(
        (t) => x >= t.x - 2 && x <= t.x + t.w + 2 && y >= t.y - 2 && y <= t.y + t.h + 2,
      );
      if (hit) setEditor({ kind: "edit", item: hit, text: hit.str });
    }
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (mode !== "shape-rect" && mode !== "shape-ellipse" && mode !== "shape-line" && mode !== "shape-arrow" && mode !== "freehand" && mode !== "crop") return;
    e.preventDefault();
    const { x, y } = clientToPdf(e.clientX, e.clientY);
    if (mode === "freehand") setStroke([{ x, y }]);
    else setDrag({ x1: x, y1: y, x2: x, y2: y });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!drag && !stroke) return;
    const { x, y } = clientToPdf(e.clientX, e.clientY);
    if (drag) setDrag({ ...drag, x2: x, y2: y });
    else if (stroke) {
      const last = stroke[stroke.length - 1];
      if (Math.hypot(x - last.x, y - last.y) > 1.5) setStroke([...stroke, { x, y }]);
    }
  }

  function handlePointerUp() {
    if (drag) {
      const r: Quad = {
        x: Math.min(drag.x1, drag.x2),
        y: Math.min(drag.y1, drag.y2),
        w: Math.abs(drag.x2 - drag.x1),
        h: Math.abs(drag.y2 - drag.y1),
      };
      if (mode === "crop") {
        if (r.w > 4 && r.h > 4) props.onCrop(item.id, r);
      } else if (r.w > 3 && r.h > 3) {
        const shape = mode === "shape-rect" ? "rect" : mode === "shape-ellipse" ? "ellipse" : mode === "shape-line" ? "line" : "arrow";
        props.onAddAnnotation(item.id, {
          id: newId(), kind: "shape", shape,
          x1: drag.x1, y1: drag.y1, x2: drag.x2, y2: drag.y2,
          color: props.shapeColor, width: props.penWidth,
        });
      } else if ((mode === "shape-line" || mode === "shape-arrow") && (Math.abs(drag.x2 - drag.x1) > 3 || Math.abs(drag.y2 - drag.y1) > 3)) {
        props.onAddAnnotation(item.id, {
          id: newId(), kind: "shape", shape: mode === "shape-line" ? "line" : "arrow",
          x1: drag.x1, y1: drag.y1, x2: drag.x2, y2: drag.y2,
          color: props.shapeColor, width: props.penWidth,
        });
      }
      setDrag(null);
    }
    if (stroke) {
      if (stroke.length >= 2) {
        props.onAddAnnotation(item.id, {
          id: newId(), kind: "freehand", points: stroke, color: props.shapeColor, width: props.penWidth,
        });
      }
      setStroke(null);
    }
  }

  function commitEditor() {
    if (!editor) return;
    if (editor.kind === "note" && editor.text.trim()) {
      props.onAddAnnotation(item.id, { id: newId(), kind: "note", x: editor.x, y: editor.y, text: editor.text.trim() });
    } else if (editor.kind === "textbox" && editor.text.trim()) {
      // y is the BOTTOM edge of the box; the click point is the top.
      props.onAddAnnotation(item.id, {
        id: newId(), kind: "textbox", x: editor.x, y: editor.y - 60, w: 220, h: 60,
        text: editor.text.trim(), fontSize: 14, color: props.textColor,
      });
    } else if (editor.kind === "edit" && editor.text.trim()) {
      const t = editor.item;
      props.onAddOverlay(item.id, {
        id: newId(), kind: "edit", x: t.x, y: t.y, rectW: t.w, rectH: t.h,
        text: editor.text.trim(), fontSize: t.fontSize, color: "#000000",
      });
    }
    setEditor(null);
  }

  const editorPos = editor
    ? pdfPointToDisplay(
        editor.kind === "edit" ? editor.item.x : editor.x,
        editor.kind === "edit" ? editor.item.y + editor.item.h : editor.y,
        item.width, item.height, rotation, dispW, dispH,
      )
    : null;

  const tempShape = drag
    ? (() => {
        const a = pdfPointToDisplay(drag.x1, drag.y1, item.width, item.height, rotation, dispW, dispH);
        const b = pdfPointToDisplay(drag.x2, drag.y2, item.width, item.height, rotation, dispW, dispH);
        return { x1: a.sx, y1: a.sy, x2: b.sx, y2: b.sy };
      })()
    : null;
  const tempStroke = stroke
    ? stroke.map((p) => pdfPointToDisplay(p.x, p.y, item.width, item.height, rotation, dispW, dispH))
    : null;

  const annSvg = (ann: Annotation) => {
    if (ann.kind === "shape") {
      const a = pdfPointToDisplay(ann.x1, ann.y1, item.width, item.height, rotation, dispW, dispH);
      const b = pdfPointToDisplay(ann.x2, ann.y2, item.width, item.height, rotation, dispW, dispH);
      const sw = Math.max(1, ann.width * scale);
      if (ann.shape === "rect") {
        return <rect key={ann.id} x={Math.min(a.sx, b.sx)} y={Math.min(a.sy, b.sy)} width={Math.abs(b.sx - a.sx)} height={Math.abs(b.sy - a.sy)} fill="none" stroke={ann.color} strokeWidth={sw} />;
      }
      if (ann.shape === "ellipse") {
        return <ellipse key={ann.id} cx={(a.sx + b.sx) / 2} cy={(a.sy + b.sy) / 2} rx={Math.abs(b.sx - a.sx) / 2} ry={Math.abs(b.sy - a.sy) / 2} fill="none" stroke={ann.color} strokeWidth={sw} />;
      }
      const ang = Math.atan2(b.sy - a.sy, b.sx - a.sx);
      const head = 10;
      return (
        <g key={ann.id}>
          <line x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} stroke={ann.color} strokeWidth={sw} />
          {ann.shape === "arrow" && (
            <>
              <line x1={b.sx} y1={b.sy} x2={b.sx + head * Math.cos(ang + Math.PI - 0.42)} y2={b.sy + head * Math.sin(ang + Math.PI - 0.42)} stroke={ann.color} strokeWidth={sw} />
              <line x1={b.sx} y1={b.sy} x2={b.sx + head * Math.cos(ang + Math.PI + 0.42)} y2={b.sy + head * Math.sin(ang + Math.PI + 0.42)} stroke={ann.color} strokeWidth={sw} />
            </>
          )}
        </g>
      );
    }
    if (ann.kind === "freehand") {
      const pts = ann.points
        .map((p) => {
          const s = pdfPointToDisplay(p.x, p.y, item.width, item.height, rotation, dispW, dispH);
          return `${s.sx},${s.sy}`;
        })
        .join(" ");
      return <polyline key={ann.id} points={pts} fill="none" stroke={ann.color} strokeWidth={Math.max(1, ann.width * scale)} strokeLinecap="round" strokeLinejoin="round" />;
    }
    return null;
  };

  return (
    <div
      ref={(el) => {
        wrapRef.current = el;
        props.registerEl(item.id, el);
      }}
      className="relative mx-auto"
      style={{ width: clipW }}
      data-page-id={item.id}
    >
      <div
        className="relative overflow-hidden rounded border border-white/10 bg-white shadow"
        style={{ width: clipW, height: clipH }}
        onMouseUp={handleMouseUp}
      >
        <div
          ref={contentRef}
          className="relative"
          style={{ width: dispW, height: dispH, transform: `translate(${clipOffX}px, ${clipOffY}px)` }}
        >
          {item.kind === "pdf" ? (
            <>
              <canvas ref={canvasRef} className="block bg-white" style={{ width: dispW, height: dispH }} />
              {viewportTransform && textItems.length > 0 && (
                <TextLayer
                  items={textItems}
                  viewportTransform={viewportTransform}
                  scale={scale}
                  pageW={item.width}
                  pageH={item.height}
                  rotation={rotation}
                  dispW={dispW}
                  dispH={dispH}
                  findHighlights={props.findHighlights}
                  interactive={!drawMode && mode !== "erase"}
                />
              )}
            </>
          ) : item.kind === "image" && item.imgDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imgDataUrl} alt={item.docName} className="block bg-white" style={{ width: dispW, height: dispH }} />
          ) : (
            <div className="block bg-white" style={{ width: dispW, height: dispH }} />
          )}

          {/* Annotation + overlay layer (screen space) */}
          <div className="pointer-events-none absolute inset-0" style={{ width: dispW, height: dispH }}>
            {item.annotations.map((ann) => {
              if (ann.kind === "highlight" || ann.kind === "underline" || ann.kind === "strike") {
                return ann.quads.map((q, qi) => {
                  const r = pdfRectToDisplay(q, item.width, item.height, rotation, dispW, dispH);
                  return (
                    <span
                      key={`${ann.id}-${qi}`}
                      className={mode === "erase" ? "pointer-events-auto absolute cursor-pointer hover:outline hover:outline-2 hover:outline-red-400" : "absolute"}
                      onClick={mode === "erase" ? () => props.onRemoveAnnotation(item.id, ann.id) : undefined}
                      style={{
                        left: r.left, top: r.top, width: r.width, height: r.height,
                        background: ann.kind === "highlight" ? ann.color : "transparent",
                        opacity: ann.kind === "highlight" ? 0.4 : 1,
                        mixBlendMode: ann.kind === "highlight" ? "multiply" : undefined,
                        borderBottom: ann.kind === "underline" ? `2px solid ${ann.color}` : undefined,
                      }}
                    >
                      {ann.kind === "strike" && (
                        <span className="absolute left-0 right-0 top-1/2 h-[2px]" style={{ background: ann.color }} />
                      )}
                    </span>
                  );
                });
              }
              if (ann.kind === "note") {
                const p = pdfPointToDisplay(ann.x, ann.y, item.width, item.height, rotation, dispW, dispH);
                return (
                  <span key={ann.id}>
                    <button
                      type="button"
                      className="pointer-events-auto absolute flex h-5 w-5 items-center justify-center rounded-sm bg-yellow-300 text-[11px] font-bold text-yellow-900 shadow"
                      style={{ left: p.sx, top: p.sy - 20 }}
                      title={ann.text}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (mode === "erase") props.onRemoveAnnotation(item.id, ann.id);
                        else setOpenNoteId(openNoteId === ann.id ? null : ann.id);
                      }}
                    >
                      !
                    </button>
                    {openNoteId === ann.id && (
                      <span className="pointer-events-auto absolute z-10 w-56 rounded-lg border border-yellow-300/60 bg-yellow-50 p-2 text-xs leading-relaxed text-slate-800 shadow-lg" style={{ left: Math.min(p.sx, dispW - 230), top: p.sy + 4 }}>
                        {ann.text}
                        <button type="button" className="mt-1 block text-red-600 underline" onClick={() => props.onRemoveAnnotation(item.id, ann.id)}>
                          Remove note
                        </button>
                      </span>
                    )}
                  </span>
                );
              }
              if (ann.kind === "textbox") {
                const r = pdfRectToDisplay({ x: ann.x, y: ann.y, w: ann.w, h: ann.h }, item.width, item.height, rotation, dispW, dispH);
                return (
                  <span
                    key={ann.id}
                    className={mode === "erase" ? "pointer-events-auto absolute cursor-pointer whitespace-pre-wrap rounded-sm border border-dashed border-sky-400/70 bg-white/60 p-1 hover:outline hover:outline-2 hover:outline-red-400" : "absolute whitespace-pre-wrap rounded-sm border border-dashed border-sky-400/40 bg-white/40 p-1"}
                    onClick={mode === "erase" ? () => props.onRemoveAnnotation(item.id, ann.id) : undefined}
                    style={{ left: r.left, top: r.top, width: r.width, minHeight: r.height, fontSize: `${ann.fontSize * scale}px`, color: ann.color, lineHeight: 1.25 }}
                  >
                    {ann.text}
                  </span>
                );
              }
              if (ann.kind === "stamp") {
                const p = pdfPointToDisplay(ann.x, ann.y, item.width, item.height, rotation, dispW, dispH);
                return (
                  <span
                    key={ann.id}
                    className={mode === "erase" ? "pointer-events-auto absolute cursor-pointer rounded border-2 border-red-600/80 px-2 py-0.5 font-bold uppercase tracking-widest text-red-600 hover:outline hover:outline-2 hover:outline-red-400" : "absolute rounded border-2 border-red-600/80 px-2 py-0.5 font-bold uppercase tracking-widest text-red-600"}
                    style={{ left: p.sx, top: p.sy, fontSize: `${Math.max(10, 15 * scale)}px`, transform: "rotate(-6deg)" }}
                    onClick={mode === "erase" ? () => props.onRemoveAnnotation(item.id, ann.id) : undefined}
                  >
                    {ann.label}
                  </span>
                );
              }
              return null;
            })}
            <svg className="absolute inset-0" width={dispW} height={dispH} style={{ overflow: "visible" }}>
              {item.annotations.map((ann) => annSvg(ann))}
              {tempShape && mode !== "crop" && (
                <>
                  {mode === "shape-rect" && <rect x={Math.min(tempShape.x1, tempShape.x2)} y={Math.min(tempShape.y1, tempShape.y2)} width={Math.abs(tempShape.x2 - tempShape.x1)} height={Math.abs(tempShape.y2 - tempShape.y1)} fill="none" stroke={props.shapeColor} strokeWidth={props.penWidth * scale} strokeDasharray="4 3" />}
                  {mode === "shape-ellipse" && <ellipse cx={(tempShape.x1 + tempShape.x2) / 2} cy={(tempShape.y1 + tempShape.y2) / 2} rx={Math.abs(tempShape.x2 - tempShape.x1) / 2} ry={Math.abs(tempShape.y2 - tempShape.y1) / 2} fill="none" stroke={props.shapeColor} strokeWidth={props.penWidth * scale} strokeDasharray="4 3" />}
                  {(mode === "shape-line" || mode === "shape-arrow") && <line x1={tempShape.x1} y1={tempShape.y1} x2={tempShape.x2} y2={tempShape.y2} stroke={props.shapeColor} strokeWidth={props.penWidth * scale} strokeDasharray="4 3" />}
                </>
              )}
              {tempShape && mode === "crop" && (
                <rect x={Math.min(tempShape.x1, tempShape.x2)} y={Math.min(tempShape.y1, tempShape.y2)} width={Math.abs(tempShape.x2 - tempShape.x1)} height={Math.abs(tempShape.y2 - tempShape.y1)} fill="rgba(59,130,246,0.15)" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="5 3" />
              )}
              {tempStroke && <polyline points={tempStroke.map((p) => `${p.sx},${p.sy}`).join(" ")} fill="none" stroke={props.shapeColor} strokeWidth={props.penWidth * scale} strokeLinecap="round" />}
            </svg>

            {/* Existing text/image/edit overlays */}
            {item.overlays.map((ov) => {
              if (ov.kind === "text" && ov.text) {
                const p = pdfPointToDisplay(ov.x, ov.y, item.width, item.height, rotation, dispW, dispH);
                return (
                  <span key={ov.id} className="pointer-events-none absolute whitespace-pre" style={{ left: p.sx, bottom: dispH - p.sy, fontSize: `${((ov.fontSize ?? 14) * scale).toFixed(1)}px`, color: ov.color ?? "#000000", lineHeight: 1.2 }}>
                    {ov.text}
                  </span>
                );
              }
              if (ov.kind === "edit" && ov.text && ov.rectW && ov.rectH) {
                const r = pdfRectToDisplay({ x: ov.x, y: ov.y, w: ov.rectW, h: ov.rectH }, item.width, item.height, rotation, dispW, dispH);
                return (
                  <span key={ov.id} className="pointer-events-none absolute whitespace-pre bg-white px-0.5" style={{ left: r.left, top: r.top, width: r.width, height: r.height, fontSize: `${((ov.fontSize ?? 14) * scale).toFixed(1)}px`, color: ov.color ?? "#000000", lineHeight: 1.1, overflow: "hidden" }}>
                    {ov.text}
                  </span>
                );
              }
              if (ov.kind === "image" && ov.imgDataUrl && ov.imgW && ov.imgH) {
                const r = pdfRectToDisplay({ x: ov.x, y: ov.y, w: ov.imgW, h: ov.imgH }, item.width, item.height, rotation, dispW, dispH);
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={ov.id} src={ov.imgDataUrl} alt="Placed on page" className="pointer-events-none absolute" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
                );
              }
              return null;
            })}
          </div>

          {/* Form field inputs (fill-form mode) */}
          {mode === "fill-form" &&
            pageFormFields.map((f) => {
              const r = pdfRectToDisplay(f.rect, item.width, item.height, rotation, dispW, dispH);
              const val = props.formValues[f.name];
              if (f.type === "checkbox") {
                return (
                  <input
                    key={f.name}
                    type="checkbox"
                    checked={val === true}
                    onChange={(e) => props.onFormChange(f.name, e.target.checked)}
                    className="absolute z-10 h-5 w-5 accent-sky-500"
                    style={{ left: r.left, top: r.top }}
                    aria-label={`Form field ${f.name}`}
                  />
                );
              }
              return (
                <input
                  key={f.name}
                  type="text"
                  value={typeof val === "string" ? val : ""}
                  onChange={(e) => props.onFormChange(f.name, e.target.value)}
                  placeholder={f.name}
                  className="absolute z-10 rounded-sm border border-sky-500 bg-sky-50/80 px-1 text-slate-900"
                  style={{ left: r.left, top: r.top, width: Math.max(60, r.width), height: Math.max(20, r.height), fontSize: `${Math.max(10, (r.height - 6)).toFixed(0)}px` }}
                  aria-label={`Form field ${f.name}`}
                />
              );
            })}

          {/* Interaction layer for draw/place/crop/edit modes */}
          {drawMode && (
            <div
              className="absolute inset-0 z-20"
              style={{
                width: dispW, height: dispH, touchAction: "none",
                cursor: mode === "edit-text" ? "text" : mode === "crop" ? "crosshair" : mode === "freehand" ? "crosshair" : "copy",
              }}
              onClick={handleClick}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            />
          )}

          {/* Inline editor for note / text box / edit line */}
          {editor && editorPos && (
            <div
              className="absolute z-30 w-64 rounded-xl border border-white/20 bg-slate-900 p-2 shadow-xl"
              style={{ left: Math.min(editorPos.sx, dispW - 260), top: Math.min(editorPos.sy, dispH - 120) }}
            >
              <p className="mb-1 text-xs font-semibold text-slate-200">
                {editor.kind === "note" ? "Sticky note" : editor.kind === "textbox" ? "Text box" : "Edit this line — the old text is covered with white, PDFs cannot reflow like Word"}
              </p>
              <textarea
                autoFocus
                value={editor.text}
                onChange={(e) => setEditor({ ...editor, text: e.target.value })}
                rows={editor.kind === "edit" ? 1 : 3}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100"
              />
              <div className="mt-1.5 flex gap-2">
                <button type="button" className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-white" onClick={commitEditor}>
                  Save
                </button>
                <button type="button" className="rounded-lg border border-white/10 px-3 py-1 text-xs text-slate-300" onClick={() => setEditor(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="mt-1 text-center text-xs text-slate-500">
        Page {item.srcIndex + 1} · {item.docName}
        {item.crop ? " · cropped" : ""}
        {item.annotations.length > 0 ? ` · ${item.annotations.length} annotation${item.annotations.length === 1 ? "" : "s"}` : ""}
      </p>
      {rendered === 0 && item.kind === "pdf" && (
        <p className="sr-only">Rendering page…</p>
      )}
    </div>
  );
}
