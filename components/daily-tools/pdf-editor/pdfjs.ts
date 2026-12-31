import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import type { TextItemInfo } from "./types";

export async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export async function openPdfJsDoc(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfJs();
  return pdfjs.getDocument({ data: data.slice(0) }).promise;
}

/**
 * Extract the page's text items in unrotated PDF points (bottom-left
 * origin). The line box runs from baseline − 0.25×fontSize (descenders) to
 * baseline + 0.85×fontSize (ascenders); the baseline itself sits at
 * y + 0.25×fontSize.
 */
export async function extractTextItems(page: PDFPageProxy): Promise<TextItemInfo[]> {
  const tc = await page.getTextContent();
  const out: TextItemInfo[] = [];
  for (const raw of tc.items) {
    if (!("str" in raw) || !raw.str) continue;
    const t = (raw as { transform: number[] }).transform;
    const fs = Math.hypot(t[0], t[1]) || 12;
    const baseline = t[5];
    const w =
      typeof (raw as { width?: number }).width === "number" && (raw as { width: number }).width > 0
        ? (raw as { width: number }).width
        : raw.str.length * fs * 0.5;
    out.push({
      str: raw.str,
      x: t[4],
      y: baseline - 0.25 * fs,
      w,
      h: 1.1 * fs,
      fontSize: fs,
      transform: [...t],
    });
  }
  return out;
}
