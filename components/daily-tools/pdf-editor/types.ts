/**
 * Shared types + coordinate helpers for the PDFgear-style PDF editor.
 *
 * All stored geometry is in UNROTATED PDF points, origin bottom-left — the
 * same model the original editor used. Display code converts to screen
 * coordinates with toViewport() / pdfRectToDisplay(); pdf-lib draws the
 * stored coordinates as-is on the copied page.
 */

export type Overlay = {
  id: string;
  kind: "text" | "image" | "edit";
  // Unrotated PDF-point coordinates, origin bottom-left.
  x: number;
  y: number;
  text?: string;
  fontSize?: number;
  color?: string;
  imgDataUrl?: string;
  imgBytes?: Uint8Array;
  imgType?: "jpg" | "png";
  imgW?: number;
  imgH?: number;
  // "edit" overlays: the white box that covers the old line.
  rectW?: number;
  rectH?: number;
};

/** Axis-aligned rect in unrotated PDF points, origin bottom-left. */
export type Quad = { x: number; y: number; w: number; h: number };

export type Annotation =
  | { id: string; kind: "highlight" | "underline" | "strike"; quads: Quad[]; color: string }
  | { id: string; kind: "note"; x: number; y: number; text: string }
  | { id: string; kind: "shape"; shape: "rect" | "ellipse" | "line" | "arrow"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { id: string; kind: "freehand"; points: { x: number; y: number }[]; color: string; width: number }
  | { id: string; kind: "textbox"; x: number; y: number; w: number; h: number; text: string; fontSize: number; color: string }
  | { id: string; kind: "stamp"; x: number; y: number; label: string };

export type PageItem = {
  id: string;
  kind: "pdf" | "image" | "blank";
  docId?: string;
  docName: string;
  srcIndex: number;
  rotation: number; // extra rotation added by the user, 0/90/180/270
  width: number; // unrotated PDF points
  height: number;
  thumb: string;
  selected: boolean; // included in "Download selected pages"
  overlays: Overlay[];
  annotations: Annotation[];
  crop?: Quad; // unrotated PDF points; applied on save, previewed by clipping
  imgDataUrl?: string;
  imgBytes?: Uint8Array;
  imgType?: "jpg" | "png";
};

export type FormFieldInfo = {
  name: string;
  type: "text" | "checkbox";
  pageIndex: number; // -1 when the widget's page could not be resolved
  rect: Quad; // unrotated PDF points, bottom-left origin
};

export type TextItemInfo = {
  str: string;
  x: number; // unrotated PDF points, left edge
  y: number; // unrotated PDF points, BOTTOM edge of the line box
  w: number;
  h: number;
  fontSize: number;
  /** Raw pdf.js item transform [a,b,c,d,e,f] in PDF space (for exact spans). */
  transform: number[];
};

export type LoadedDoc = {
  id: string;
  name: string;
  pdfDoc: import("pdf-lib").PDFDocument;
  pdfjs: import("pdfjs-dist").PDFDocumentProxy;
  pageCount: number;
  size: number;
  formFields: FormFieldInfo[];
  /** Extracted text per page (index = srcIndex), in unrotated PDF points. */
  textByPage: TextItemInfo[][];
};

export type ToolMode =
  | "select"
  | "edit-text"
  | "highlight"
  | "underline"
  | "strike"
  | "note"
  | "textbox"
  | "shape-rect"
  | "shape-ellipse"
  | "shape-line"
  | "shape-arrow"
  | "freehand"
  | "stamp"
  | "place-text"
  | "place-image"
  | "crop"
  | "erase"
  | "fill-form";

export type FindMatch = {
  pageIndex: number; // index into the pages array
  itemIndex: number;
  start: number; // offset inside the item's string
  length: number;
};

let idCounter = 0;
export function newId(): string {
  idCounter += 1;
  return `pdf-${Date.now().toString(36)}-${idCounter}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Rotated-frame point (origin bottom-left) -> unrotated page point. */
export function fromViewport(px: number, py: number, w: number, h: number, r: number): { x: number; y: number } {
  const rot = ((r % 360) + 360) % 360;
  if (rot === 90) return { x: w - py, y: px };
  if (rot === 180) return { x: w - px, y: h - py };
  if (rot === 270) return { x: py, y: h - px };
  return { x: px, y: py };
}

/** Unrotated page point -> rotated-frame point (origin bottom-left). */
export function toViewport(x: number, y: number, w: number, h: number, r: number): { px: number; py: number } {
  const rot = ((r % 360) + 360) % 360;
  if (rot === 90) return { px: y, py: w - x };
  if (rot === 180) return { px: w - x, py: h - y };
  if (rot === 270) return { px: h - y, py: x };
  return { px: x, py: y };
}

/**
 * Map an unrotated-PDF rect to an axis-aligned screen rect inside the
 * displayed page (rotations are multiples of 90°, so the result stays
 * axis-aligned). dispW/dispH are the displayed page width/height in px.
 */
export function pdfRectToDisplay(
  rect: Quad,
  pageW: number,
  pageH: number,
  rotation: number,
  dispW: number,
  dispH: number,
): { left: number; top: number; width: number; height: number } {
  const rot = ((rotation % 360) + 360) % 360;
  const vw = rot === 90 || rot === 270 ? pageH : pageW;
  const vh = rot === 90 || rot === 270 ? pageW : pageH;
  const corners = [
    toViewport(rect.x, rect.y, pageW, pageH, rot),
    toViewport(rect.x + rect.w, rect.y, pageW, pageH, rot),
    toViewport(rect.x, rect.y + rect.h, pageW, pageH, rot),
    toViewport(rect.x + rect.w, rect.y + rect.h, pageW, pageH, rot),
  ].map(({ px, py }) => ({ sx: (px / vw) * dispW, sy: dispH - (py / vh) * dispH }));
  const left = Math.min(...corners.map((c) => c.sx));
  const top = Math.min(...corners.map((c) => c.sy));
  const right = Math.max(...corners.map((c) => c.sx));
  const bottom = Math.max(...corners.map((c) => c.sy));
  return { left, top, width: right - left, height: bottom - top };
}

/** Map an unrotated-PDF point to screen px inside the displayed page. */
export function pdfPointToDisplay(
  x: number,
  y: number,
  pageW: number,
  pageH: number,
  rotation: number,
  dispW: number,
  dispH: number,
): { sx: number; sy: number } {
  const r = pdfRectToDisplay({ x, y, w: 0, h: 0 }, pageW, pageH, rotation, dispW, dispH);
  return { sx: r.left, sy: r.top };
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
