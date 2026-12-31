"use client";

import { useRef, useState } from "react";

type Props = {
  onDone: (dataUrl: string) => void;
  onClose: () => void;
};

/** Draw-with-mouse/touch signature pad, or type a name in script style. */
export function SignaturePad({ onDone, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [typed, setTyped] = useState("");
  const [hasInk, setHasInk] = useState(false);

  function pos(e: React.PointerEvent) {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  }

  function down(e: React.PointerEvent) {
    e.preventDefault();
    drawingRef.current = true;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function move(e: React.PointerEvent) {
    if (!drawingRef.current) return;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    const p = pos(e);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111827";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    setHasInk(true);
  }

  function up() {
    drawingRef.current = false;
  }

  function clear() {
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  }

  function useTyped() {
    if (!typed.trim()) return;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = "italic 64px 'Segoe Script', 'Brush Script MT', cursive";
    ctx.fillStyle = "#111827";
    ctx.textBaseline = "middle";
    ctx.fillText(typed.trim(), 16, c.height / 2);
    setHasInk(true);
  }

  function done() {
    const c = canvasRef.current!;
    onDone(c.toDataURL("image/png"));
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-2 text-sm font-semibold text-slate-200">Draw your signature</p>
      <canvas
        ref={canvasRef}
        width={480}
        height={180}
        className="block w-full cursor-crosshair touch-none rounded-lg border border-white/10 bg-white"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Or type your name"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-100"
        />
        <button type="button" className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300" onClick={useTyped}>
          Use typed name
        </button>
        <button type="button" className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300" onClick={clear}>
          Clear
        </button>
        <button type="button" className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40" disabled={!hasInk && !typed.trim()} onClick={done}>
          Use signature
        </button>
        <button type="button" className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
