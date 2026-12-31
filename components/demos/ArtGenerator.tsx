"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Palette = {
  name: string;
  colors: [string, string, string];
};

const PALETTES: Palette[] = [
  { name: "Nebula", colors: ["#8b5cf6", "#22d3ee", "#05070d"] },
  { name: "Ember", colors: ["#f59e0b", "#ef4444", "#1c0a00"] },
  { name: "Ocean", colors: ["#0ea5e9", "#14b8a6", "#02131a"] },
];

const CANVAS_W = 640;
const CANVAS_H = 400;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export default function ArtGenerator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [seed, setSeed] = useState<number>(() => Math.floor(Math.random() * 100000));
  const [paletteIndex, setPaletteIndex] = useState<number>(0);
  const [complexity, setComplexity] = useState<number>(5);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rand = mulberry32(seed);
    const palette = PALETTES[paletteIndex] ?? PALETTES[0];

    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, palette.colors[0]);
    grad.addColorStop(0.55, palette.colors[1]);
    grad.addColorStop(1, palette.colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const beamCount = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < beamCount; i++) {
      const x = rand() * CANVAS_W;
      const width = 30 + rand() * 90;
      const [r, g, b] = hexToRgb(palette.colors[i % 2]);
      const beamGrad = ctx.createLinearGradient(x, 0, x + width, 0);
      beamGrad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      beamGrad.addColorStop(0.5, `rgba(${r},${g},${b},0.28)`);
      beamGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.save();
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.rotate((rand() - 0.5) * 0.9);
      ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(x, -CANVAS_H, width, CANVAS_H * 3);
      ctx.restore();
    }

    const particleCount = complexity * 60;
    for (let i = 0; i < particleCount; i++) {
      const x = rand() * CANVAS_W;
      const y = rand() * CANVAS_H;
      const radius = 2 + rand() * 14;
      const color = palette.colors[Math.floor(rand() * 2)];
      const [r, g, b] = hexToRgb(color);
      const alpha = 0.25 + rand() * 0.65;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.4);
      glow.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
      glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "12px monospace";
    ctx.fillText(`seed ${seed} · ${palette.name}`, 12, CANVAS_H - 12);
  }, [seed, paletteIndex, complexity]);

  useEffect(() => {
    render();
  }, [render]);

  const handleSeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value, 10);
    if (!Number.isNaN(v)) setSeed(Math.max(0, v));
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `procedural-art-${seed}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const activePalette = PALETTES[paletteIndex] ?? PALETTES[0];

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="h-auto w-full" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-ink p-5">
          <label htmlFor="seed-input" className="text-sm font-medium text-slate-300">
            Seed
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="seed-input"
              type="number"
              value={seed}
              onChange={handleSeedChange}
              className="w-full rounded-xl border border-slate-800 bg-surface px-4 py-2 text-white outline-none focus:border-accent"
            />
            <button
              onClick={() => setSeed(Math.floor(Math.random() * 100000))}
              className="shrink-0 rounded-xl border border-accent bg-accent/15 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/25"
            >
              Regenerate
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">Same seed + palette + complexity always paints the same artwork.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-ink p-5">
          <p className="text-sm font-medium text-slate-300">Palette</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PALETTES.map((p, i) => (
              <button
                key={p.name}
                onClick={() => setPaletteIndex(i)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  paletteIndex === i
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-slate-800 bg-surface text-slate-400 hover:border-slate-600 hover:text-slate-200"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-1.5">
            {activePalette.colors.map((c) => (
              <span key={c} className="h-6 w-12 rounded-md border border-slate-800" style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-800 bg-ink p-5">
        <div className="flex items-center justify-between">
          <label htmlFor="complexity-slider" className="text-sm font-medium text-slate-300">
            Complexity
          </label>
          <span className="text-sm text-accent">
            {complexity} · {complexity * 60} particles
          </span>
        </div>
        <input
          id="complexity-slider"
          type="range"
          min={1}
          max={10}
          step={1}
          value={complexity}
          onChange={(e) => setComplexity(parseInt(e.target.value, 10))}
          className="mt-3 w-full accent-cyan-400"
        />
      </div>

      <button
        onClick={handleDownload}
        className="mt-5 w-full rounded-2xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-bold text-ink transition hover:opacity-90"
      >
        Download PNG
      </button>
    </>
  );
}
