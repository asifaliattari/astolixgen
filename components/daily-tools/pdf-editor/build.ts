/**
 * Rebuild the output PDF with pdf-lib.
 *
 * Everything the user changed is stored in unrotated PDF points
 * (origin bottom-left) and drawn onto the copied page the same way the
 * original editor drew its text/image overlays — pdf-lib draws in the
 * page's own coordinate space, so the stored coordinates stay valid after
 * setRotation().
 *
 * Forms: values are filled into a fresh in-memory copy of each source
 * document (the loaded originals stay pristine, so re-downloads cannot
 * double-apply), then pages are copied out of the filled copy.
 */
import {
  PDFDocument,
  PDFName,
  PDFString,
  PDFBool,
  PDFTextField,
  PDFCheckBox,
  PDFWidgetAnnotation,
  StandardFonts,
  degrees,
  rgb,
  type PDFPage,
  type RGB,
} from "pdf-lib";
import type { Annotation, LoadedDoc, PageItem, Quad } from "./types";
import { hexToRgb } from "./types";

export type BuildOpts = {
  pageNumbers: boolean;
  watermark: string;
  formValues: Record<string, string | boolean>;
};

function wrapText(text: string, font: { widthOfTextAtSize(t: string, s: number): number }, size: number, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) <= maxW || !line) line = test;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function drawLineSeg(
  page: PDFPage,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: RGB,
  thickness: number,
) {
  page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness, color, opacity: 1 });
}

function strokeRect(page: PDFPage, r: Quad, color: RGB, width: number) {
  drawLineSeg(page, r.x, r.y, r.x + r.w, r.y, color, width);
  drawLineSeg(page, r.x + r.w, r.y, r.x + r.w, r.y + r.h, color, width);
  drawLineSeg(page, r.x + r.w, r.y + r.h, r.x, r.y + r.h, color, width);
  drawLineSeg(page, r.x, r.y + r.h, r.x, r.y, color, width);
}

function strokeEllipse(page: PDFPage, r: Quad, color: RGB, width: number) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const rx = r.w / 2;
  const ry = r.h / 2;
  const n = 40;
  let prev = { x: cx + rx, y: cy };
  for (let i = 1; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
    drawLineSeg(page, prev.x, prev.y, p.x, p.y, color, width);
    prev = p;
  }
}

function drawArrow(page: PDFPage, x1: number, y1: number, x2: number, y2: number, color: RGB, width: number) {
  drawLineSeg(page, x1, y1, x2, y2, color, width);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = 12;
  for (const da of [Math.PI - 0.42, Math.PI + 0.42]) {
    const a = ang + da;
    drawLineSeg(page, x2, y2, x2 + head * Math.cos(a), y2 + head * Math.sin(a), color, width);
  }
}

function findPageForWidget(work: PDFDocument, widget: PDFWidgetAnnotation): PDFPage | undefined {
  try {
    const pRef = widget.dict.get(PDFName.of("P"));
    const key = String(pRef);
    return work.getPages().find((p) => p.ref && p.ref.toString() === key);
  } catch {
    return undefined;
  }
}

async function fillFormsInWorkCopy(
  work: PDFDocument,
  formValues: Record<string, string | boolean>,
): Promise<void> {
  const font = await work.embedFont(StandardFonts.Helvetica);
  let form;
  try {
    form = work.getForm();
  } catch {
    return;
  }
  const fields = form.getFields();
  if (fields.length === 0) return;
  for (const field of fields) {
    const value = formValues[field.getName()];
    if (value === undefined) continue;
    try {
      // Flatten the filled value onto the page as ordinary text, then
      // remove the field: copyPages() does not carry AcroForm fields (or
      // their filled values) into the rebuilt document, so a filled-but-
      // copied field would silently vanish. The flattened text always
      // survives, in every reader.
      const widgets = field.acroField.getWidgets();
      let flattened = false;
      for (const w of widgets) {
        let rect;
        try {
          rect = w.getRectangle();
        } catch {
          continue;
        }
        let targetPage: PDFPage | undefined = findPageForWidget(work, w);
        if (!targetPage) continue;
        if (field instanceof PDFTextField && typeof value === "string" && value) {
          const size = Math.max(8, Math.min(12, rect.height - 6));
          targetPage.drawText(value, {
            x: rect.x + 3, y: rect.y + rect.height / 2 - size * 0.35,
            size, font, color: rgb(0, 0, 0),
          });
          flattened = true;
        } else if (field instanceof PDFCheckBox && value === true) {
          const size = Math.max(8, Math.min(14, rect.height - 2));
          targetPage.drawText("X", {
            x: rect.x + rect.width / 2 - size * 0.3, y: rect.y + rect.height / 2 - size * 0.35,
            size, font, color: rgb(0, 0, 0),
          });
          flattened = true;
        }
      }
      if (flattened) {
        // Remove this field's widget annotations from its page(s) so no
        // empty box is left over the flattened text. Do NOT use
        // form.removeField(): it deletes the field's objects from the
        // context, and copyPages then carries dangling references into
        // the output as invalid xref entries (verified: 2 bad entries per
        // removed field). Stripping the annots without deleting the
        // objects is clean (verified: 0 bad entries).
        for (const w of widgets) {
          try {
            const pg = findPageForWidget(work, w);
            if (!pg) continue;
            const annots = pg.node.Annots();
            if (!annots) continue;
            const toRemove: unknown[] = [];
            for (let i = 0; i < annots.size(); i++) {
              const entry = annots.get(i);
              if (work.context.lookup(entry) === w.dict) toRemove.push(entry);
            }
            for (const ref of toRemove) {
              (pg.node.removeAnnot as (r: unknown) => void)(ref);
            }
          } catch {
            /* keep the widget */
          }
        }
      } else if (field instanceof PDFTextField && typeof value === "string") {
        field.setText(value);
      } else if (field instanceof PDFCheckBox && typeof value === "boolean") {
        if (value) field.check();
        else field.uncheck();
      }
    } catch {
      /* leave the field as it was */
    }
  }
}

function addNoteAnnotation(page: PDFPage, x: number, y: number, text: string) {
  const ctx = page.doc.context;
  const annot = ctx.obj({
    Type: PDFName.of("Annot"),
    Subtype: PDFName.of("Text"),
    Rect: ctx.obj([x, y, x + 20, y + 20]),
    Contents: PDFString.of(text),
    C: ctx.obj([1, 1, 0]),
    Open: PDFBool.False,
    Name: PDFName.of("Comment"),
  });
  // PDFPageLeaf.addAnnot exists in pdf-lib 1.17; fall back to a drawn
  // marker if the low-level API ever changes shape.
  const node = page.node as unknown as { addAnnot?: (a: unknown) => void };
  if (typeof node.addAnnot === "function") {
    node.addAnnot(annot);
    return true;
  }
  return false;
}

export async function buildPdf(
  items: PageItem[],
  docs: LoadedDoc[],
  opts: BuildOpts,
): Promise<Blob> {
  const out = await PDFDocument.create();
  const font = await out.embedFont(StandardFonts.Helvetica);
  const bold = await out.embedFont(StandardFonts.HelveticaBold);

  // Fresh work copies (form filling mutates the doc; the loaded originals
  // must stay pristine so a second download cannot double-apply anything).
  const workDocs = new Map<string, PDFDocument>();
  for (const doc of docs) {
    const bytes = await doc.pdfDoc.save();
    const work = await PDFDocument.load(bytes);
    await fillFormsInWorkCopy(work, opts.formValues);
    workDocs.set(doc.id, work);
  }

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];

    if (item.kind === "blank") {
      out.addPage([item.width, item.height]);
      continue;
    }

    if (item.kind === "image") {
      const maxDim = 842;
      const scale = Math.min(1, maxDim / Math.max(item.width, item.height));
      const w = item.width * scale;
      const h = item.height * scale;
      const page = out.addPage([w, h]);
      if (item.imgBytes) {
        const img = item.imgType === "jpg" ? await out.embedJpg(item.imgBytes) : await out.embedPng(item.imgBytes);
        page.drawImage(img, { x: 0, y: 0, width: w, height: h });
      }
      continue;
    }

    const doc = docs.find((d) => d.id === item.docId);
    if (!doc) continue;
    const work = workDocs.get(doc.id) ?? doc.pdfDoc;
    const srcPage = work.getPage(item.srcIndex);
    const totalRotation = ((srcPage.getRotation().angle + item.rotation) % 360 + 360) % 360;
    const [copied] = await out.copyPages(work, [item.srcIndex]);
    copied.setRotation(degrees(totalRotation));
    if (item.crop) {
      copied.setCropBox(item.crop.x, item.crop.y, item.crop.w, item.crop.h);
    }
    out.addPage(copied);

    // --- Overlays (kept from the original editor) ---
    for (const ov of item.overlays) {
      if (ov.kind === "text" && ov.text) {
        const [r, g, b] = hexToRgb(ov.color ?? "#000000");
        copied.drawText(ov.text, { x: ov.x, y: ov.y, size: ov.fontSize ?? 14, font, color: rgb(r, g, b) });
      } else if (ov.kind === "edit" && ov.text && ov.rectW && ov.rectH) {
        // Cover-and-retype: white box over the old line, new text on top.
        copied.drawRectangle({ x: ov.x, y: ov.y, width: ov.rectW, height: ov.rectH, color: rgb(1, 1, 1), opacity: 1, borderWidth: 0 });
        const size = ov.fontSize ?? 14;
        const [r, g, b] = hexToRgb(ov.color ?? "#000000");
        copied.drawText(ov.text, { x: ov.x, y: ov.y + size * 0.25, size, font, color: rgb(r, g, b) });
      } else if (ov.kind === "image" && ov.imgBytes && ov.imgW && ov.imgH) {
        const img = ov.imgType === "jpg" ? await out.embedJpg(ov.imgBytes) : await out.embedPng(ov.imgBytes);
        copied.drawImage(img, { x: ov.x, y: ov.y, width: ov.imgW, height: ov.imgH });
      }
    }

    // --- Annotations ---
    for (const ann of item.annotations) {
      if (ann.kind === "highlight" || ann.kind === "underline" || ann.kind === "strike") {
        const [r, g, b] = hexToRgb(ann.color);
        const color = rgb(r, g, b);
        for (const q of ann.quads) {
          if (ann.kind === "highlight") {
            copied.drawRectangle({ x: q.x, y: q.y, width: q.w, height: q.h, color, opacity: 0.4, borderWidth: 0 });
          } else if (ann.kind === "underline") {
            drawLineSeg(copied, q.x, q.y + 1, q.x + q.w, q.y + 1, color, 1.5);
          } else {
            drawLineSeg(copied, q.x, q.y + q.h * 0.55, q.x + q.w, q.y + q.h * 0.55, color, 1.5);
          }
        }
      } else if (ann.kind === "note") {
        // Real sticky-note annotation; if the low-level API is unavailable,
        // fall back to a visible yellow marker + the note text on the page.
        let placed = false;
        try {
          placed = addNoteAnnotation(copied, ann.x, ann.y, ann.text);
        } catch {
          placed = false;
        }
        if (!placed) {
          copied.drawRectangle({ x: ann.x, y: ann.y, width: 16, height: 16, color: rgb(1, 0.85, 0.2), opacity: 1, borderWidth: 0 });
          copied.drawText(ann.text, { x: ann.x + 20, y: ann.y + 4, size: 10, font, color: rgb(0.2, 0.2, 0.2), maxWidth: 300 });
        }
      } else if (ann.kind === "shape") {
        const [r, g, b] = hexToRgb(ann.color);
        const color = rgb(r, g, b);
        const w = ann.width;
        if (ann.shape === "rect") {
          strokeRect(copied, { x: Math.min(ann.x1, ann.x2), y: Math.min(ann.y1, ann.y2), w: Math.abs(ann.x2 - ann.x1), h: Math.abs(ann.y2 - ann.y1) }, color, w);
        } else if (ann.shape === "ellipse") {
          strokeEllipse(copied, { x: Math.min(ann.x1, ann.x2), y: Math.min(ann.y1, ann.y2), w: Math.abs(ann.x2 - ann.x1), h: Math.abs(ann.y2 - ann.y1) }, color, w);
        } else if (ann.shape === "line") {
          drawLineSeg(copied, ann.x1, ann.y1, ann.x2, ann.y2, color, w);
        } else {
          drawArrow(copied, ann.x1, ann.y1, ann.x2, ann.y2, color, w);
        }
      } else if (ann.kind === "freehand") {
        const [r, g, b] = hexToRgb(ann.color);
        const color = rgb(r, g, b);
        for (let i = 1; i < ann.points.length; i++) {
          const a = ann.points[i - 1];
          const p = ann.points[i];
          drawLineSeg(copied, a.x, a.y, p.x, p.y, color, ann.width);
        }
      } else if (ann.kind === "textbox") {
        const [r, g, b] = hexToRgb(ann.color);
        const size = ann.fontSize;
        const lines = wrapText(ann.text, font, size, ann.w);
        // y is the BOTTOM edge of the box; first line sits at the top.
        lines.forEach((ln, i) => {
          copied.drawText(ln, { x: ann.x, y: ann.y + ann.h - size - i * size * 1.25, size, font, color: rgb(r, g, b) });
        });
      } else if (ann.kind === "stamp") {
        const label = ann.label;
        const size = 18;
        const tw = bold.widthOfTextAtSize(label, size);
        const pad = 10;
        const bw = tw + pad * 2;
        const bh = 30;
        strokeRect(copied, { x: ann.x, y: ann.y, w: bw, h: bh }, rgb(0.75, 0.1, 0.1), 2);
        copied.drawText(label, { x: ann.x + pad, y: ann.y + 8, size, font: bold, color: rgb(0.75, 0.1, 0.1) });
      }
    }

    if (opts.pageNumbers) {
      const label = `Page ${idx + 1} of ${items.length}`;
      const tw = font.widthOfTextAtSize(label, 10);
      copied.drawText(label, { x: (copied.getWidth() - tw) / 2, y: 24, size: 10, font, color: rgb(0.4, 0.4, 0.4) });
    }
    if (opts.watermark.trim()) {
      const text = opts.watermark.trim();
      const size = 48;
      const tw = bold.widthOfTextAtSize(text, size);
      copied.drawText(text, {
        x: (copied.getWidth() - tw) / 2, y: copied.getHeight() / 2,
        size, font: bold, color: rgb(0.5, 0.5, 0.5), opacity: 0.12, rotate: degrees(-45),
      });
    }
  }

  const bytes = await out.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
}
