"use client";

import { useEffect, useRef, useState } from "react";

type MetricKey = "temp" | "humidity" | "aqi";

type MetricDef = {
  key: MetricKey;
  label: string;
  unit: string;
  min: number;
  max: number;
  base: number;
  step: number;
  color: string;
};

const METRICS: MetricDef[] = [
  { key: "temp", label: "Temperature", unit: "°C", min: 15, max: 40, base: 27, step: 1.2, color: "#f59e0b" },
  { key: "humidity", label: "Humidity", unit: "%", min: 20, max: 90, base: 58, step: 3, color: "#22d3ee" },
  { key: "aqi", label: "Air Quality", unit: "AQI", min: 0, max: 200, base: 62, step: 9, color: "#8b5cf6" },
];

const HISTORY_LEN = 30;
const TICK_MS = 2000;

type Readings = Record<MetricKey, number>;
type History = Record<MetricKey, number[]>;

function randomWalk(value: number, base: number, step: number, min: number, max: number): number {
  const drift = (base - value) * 0.08;
  const next = value + drift + (Math.random() * 2 - 1) * step;
  return Math.min(max, Math.max(min, next));
}

function aqiBand(v: number): { label: string; color: string } {
  if (v <= 50) return { label: "Good", color: "#34d399" };
  if (v <= 100) return { label: "Moderate", color: "#facc15" };
  return { label: "Unhealthy", color: "#f87171" };
}

function Gauge({ def, value }: { def: MetricDef; value: number }) {
  const w = 220;
  const h = 130;
  const cx = w / 2;
  const cy = h - 12;
  const r = 88;
  const frac = (value - def.min) / (def.max - def.min);
  const angle = Math.PI * (1 - frac);
  const needleX = cx + r * 0.82 * Math.cos(angle);
  const needleY = cy - r * 0.82 * Math.sin(angle);
  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  let band: { label: string; color: string } | null = null;
  if (def.key === "aqi") {
    band = aqiBand(value);
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-ink p-5 text-center">
      <p className="text-sm font-medium text-slate-400">{def.label}</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto mt-2 w-full max-w-[220px]" role="img" aria-label={`${def.label} gauge`}>
        <path d={arcPath} fill="none" stroke="#1e293b" strokeWidth={14} strokeLinecap="round" />
        <path
          d={arcPath}
          fill="none"
          stroke={def.key === "aqi" && band ? band.color : def.color}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={`${Math.PI * r * frac} ${Math.PI * r}`}
        />
        <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#e2e8f0" strokeWidth={3} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="#e2e8f0" />
      </svg>
      <p className="text-2xl font-bold text-white">
        {value.toFixed(1)}
        <span className="ml-1 text-sm font-medium text-slate-400">{def.unit}</span>
      </p>
      {band && <p className="mt-1 text-sm font-medium" style={{ color: band.color }}>{band.label}</p>}
      <p className="mt-1 text-xs text-slate-500">
        {def.min}–{def.max} {def.unit}
      </p>
    </div>
  );
}

function TrendChart({ def, data }: { def: MetricDef; data: number[] }) {
  const w = 600;
  const h = 200;
  const padL = 44;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const range = def.max - def.min;
  const pts = data.map((v, i) => {
    const x = data.length > 1 ? padL + (i / (data.length - 1)) * plotW : padL + plotW / 2;
    const y = padT + plotH * (1 - (v - def.min) / range);
    return `${x},${y}`;
  });
  const area = `M ${padL},${padT + plotH} L ${pts.join(" L ")} L ${data.length > 1 ? padL + plotW : padL + plotW / 2},${padT + plotH} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 w-full" role="img" aria-label={`${def.label} trend`}>
      {[0, 0.5, 1].map((t) => {
        const y = padT + plotH * (1 - t);
        const val = def.min + range * t;
        return (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#1e293b" strokeDasharray="4 4" />
            <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
              {Math.round(val)}
            </text>
          </g>
        );
      })}
      <path d={area} fill={def.color} opacity={0.12} />
      <polyline points={pts.join(" ")} fill="none" stroke={def.color} strokeWidth={2.5} strokeLinejoin="round" />
      {pts.map((p, i) => {
        const [x, y] = p.split(",").map(Number);
        return (
          <circle key={i} cx={x} cy={y} r={3} fill={def.color}>
            <title>{`${def.label}: ${data[i].toFixed(1)} ${def.unit}`}</title>
          </circle>
        );
      })}
      <text x={w / 2} y={h - 6} textAnchor="middle" fontSize="11" fill="#64748b">
        Last {data.length} readings (2s apart)
      </text>
    </svg>
  );
}

export default function SensorSimulator() {
  const [readings, setReadings] = useState<Readings>(() => ({
    temp: METRICS[0].base,
    humidity: METRICS[1].base,
    aqi: METRICS[2].base,
  }));
  const [history, setHistory] = useState<History>(() => ({
    temp: [METRICS[0].base],
    humidity: [METRICS[1].base],
    aqi: [METRICS[2].base],
  }));
  const [selected, setSelected] = useState<MetricKey>("temp");
  const readingsRef = useRef<Readings>(readings);

  useEffect(() => {
    const id = setInterval(() => {
      setReadings((prev) => {
        const next: Readings = { ...prev };
        for (const def of METRICS) {
          next[def.key] = randomWalk(prev[def.key], def.base, def.step, def.min, def.max);
        }
        readingsRef.current = next;
        return next;
      });
      setHistory((prev) => {
        const next: History = { ...prev };
        for (const def of METRICS) {
          const arr = [...prev[def.key], readingsRef.current[def.key]];
          if (arr.length > HISTORY_LEN) arr.shift();
          next[def.key] = arr;
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const selectedDef = METRICS.find((m) => m.key === selected) ?? METRICS[0];
  const battery = 78;
  const signalBars = [true, true, true, false];

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-slate-800 bg-ink px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          <span className="text-sm font-medium text-emerald-400">Simulated</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>Device: sensor-node-01</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>Battery</span>
          <div className="h-4 w-10 rounded-sm border border-slate-600 p-0.5">
            <div className="h-full rounded-sm bg-emerald-400" style={{ width: `${battery}%` }} />
          </div>
          <span>{battery}%</span>
        </div>
        <div className="flex items-end gap-1">
          <span className="mr-1 text-sm text-slate-400">Signal</span>
          {signalBars.map((on, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-sm ${on ? "bg-accent" : "bg-slate-700"}`}
              style={{ height: `${6 + i * 4}px` }}
            />
          ))}
        </div>
        <span className="text-xs text-slate-500">Virtual data — simulated readings, not live sensors</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {METRICS.map((def) => (
          <Gauge key={def.key} def={def} value={readings[def.key]} />
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-800 bg-ink p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-2 text-sm font-semibold uppercase tracking-wider text-slate-400">Trend</h3>
          {METRICS.map((def) => (
            <button
              key={def.key}
              onClick={() => setSelected(def.key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                selected === def.key
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-slate-800 bg-surface text-slate-400 hover:border-slate-600 hover:text-slate-200"
              }`}
            >
              {def.label}
            </button>
          ))}
        </div>
        <TrendChart def={selectedDef} data={history[selectedDef.key]} />
      </div>
    </>
  );
}
