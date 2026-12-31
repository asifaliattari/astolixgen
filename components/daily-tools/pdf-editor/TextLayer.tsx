"use client";

import { useEffect, useRef } from "react";
import type { TextItemInfo } from "./types";
import { pdfRectToDisplay } from "./types";

/** 2D transform multiply: apply m2 first, then m1. [a,b,c,d,e,f] means
 *  x' = a*x + c*y + e, y' = b*x + d*y + f. */
export function multiplyTransform(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

export type FindHighlight = {
  key: string;
  itemIndex: number;
  start: number;
  length: number;
  current: boolean;
};

type Props = {
  items: TextItemInfo[];
  viewportTransform: number[]; // pdf.js viewport.transform at this scale/rotation
  scale: number; // viewport scale (display px per PDF point)
  pageW: number;
  pageH: number;
  rotation: number;
  dispW: number;
  dispH: number;
  findHighlights: FindHighlight[];
  interactive: boolean; // false in draw modes: text layer stops taking pointer events
};

/**
 * A selectable text layer over the page canvas, built from pdf.js text
 * content — the same approach pdf.js's own TextLayerBuilder uses, but
 * without importing pdf_viewer (no extra CSS bundle): each span is placed
 * with the combined viewport × item transform, then stretched with scaleX
 * so its width matches the PDF's.
 */
export function TextLayer({
  items,
  viewportTransform,
  scale,
  pageW,
  pageH,
  rotation,
  dispW,
  dispH,
  findHighlights,
  interactive,
}: Props) {
  const spansRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = spansRef.current;
    if (!layer) return;
    layer.innerHTML = "";
    items.forEach((item, i) => {
      if (!item.str) return;
      const tx = multiplyTransform(viewportTransform, item.transform);
      const angle = Math.atan2(tx[1], tx[0]);
      const fontHeight = Math.hypot(tx[2], tx[3]) || item.fontSize * scale;
      const span = document.createElement("span");
      span.textContent = item.str;
      span.dataset.index = String(i);
      span.style.position = "absolute";
      span.style.left = `${tx[4]}px`;
      span.style.top = `${tx[5] - fontHeight}px`;
      span.style.fontSize = `${fontHeight}px`;
      span.style.lineHeight = "1";
      span.style.whiteSpace = "pre";
      span.style.transformOrigin = "0% 100%";
      span.style.color = "transparent";
      span.style.cursor = "text";
      // A transparent span is still selectable and copyable; the ::selection
      // colour is set by CSS (see the <style> in PdfEditor).
      layer.appendChild(span);
      const targetW = item.w * scale;
      const naturalW = span.offsetWidth;
      if (naturalW > 0 && targetW > 0) {
        const sx = targetW / naturalW;
        span.style.transform = `rotate(${angle}rad) scaleX(${sx})`;
      } else if (angle !== 0) {
        span.style.transform = `rotate(${angle}rad)`;
      }
    });
  }, [items, viewportTransform, scale]);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        width: dispW,
        height: dispH,
        pointerEvents: interactive ? "auto" : "none",
      }}
      aria-hidden="true"
    >
      {/* Text spans are built imperatively (measured + stretched with
          scaleX); find highlights are React children in a separate layer so
          the imperative rebuild never wipes them. */}
      <div ref={spansRef} className="pdf-text-layer absolute inset-0" />
      {findHighlights.map((m) => {
        const item = items[m.itemIndex];
        if (!item || item.str.length === 0) return null;
        const frac = m.start / item.str.length;
        const fracW = m.length / item.str.length;
        const rect = pdfRectToDisplay(
          { x: item.x + frac * item.w, y: item.y, w: Math.max(fracW * item.w, 2), h: item.h },
          pageW,
          pageH,
          rotation,
          dispW,
          dispH,
        );
        return (
          <span
            key={m.key}
            className="pointer-events-none absolute"
            style={{
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              background: m.current ? "rgba(251, 191, 36, 0.65)" : "rgba(253, 224, 71, 0.45)",
              mixBlendMode: "multiply",
            }}
          />
        );
      })}
    </div>
  );
}
