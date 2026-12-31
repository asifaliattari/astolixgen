"use client";

import { useMemo, useState } from "react";

type Category = "Electronics" | "Apparel" | "Home";
type Filter = "All" | Category;

type SaleRow = {
  month: string;
  category: Category;
  revenue: number;
  orders: number;
};

const DATA: SaleRow[] = [
  { month: "Jan", category: "Electronics", revenue: 4820, orders: 96 },
  { month: "Jan", category: "Apparel", revenue: 2310, orders: 154 },
  { month: "Jan", category: "Home", revenue: 3120, orders: 128 },
  { month: "Feb", category: "Electronics", revenue: 3940, orders: 81 },
  { month: "Feb", category: "Apparel", revenue: 2650, orders: 171 },
  { month: "Feb", category: "Home", revenue: 2870, orders: 119 },
  { month: "Mar", category: "Electronics", revenue: 5210, orders: 104 },
  { month: "Mar", category: "Apparel", revenue: 2980, orders: 186 },
  { month: "Mar", category: "Home", revenue: 3450, orders: 141 },
  { month: "Apr", category: "Electronics", revenue: 4560, orders: 93 },
  { month: "Apr", category: "Apparel", revenue: 2140, orders: 148 },
  { month: "Apr", category: "Home", revenue: 3010, orders: 126 },
  { month: "May", category: "Electronics", revenue: 5130, orders: 107 },
  { month: "May", category: "Apparel", revenue: 2890, orders: 179 },
  { month: "May", category: "Home", revenue: 3690, orders: 152 },
  { month: "Jun", category: "Electronics", revenue: 4470, orders: 92 },
  { month: "Jun", category: "Apparel", revenue: 2460, orders: 162 },
  { month: "Jun", category: "Home", revenue: 3240, orders: 134 },
  { month: "Jan", category: "Electronics", revenue: 1180, orders: 24 },
  { month: "Apr", category: "Electronics", revenue: 1240, orders: 26 },
  { month: "Feb", category: "Apparel", revenue: 840, orders: 58 },
  { month: "Mar", category: "Home", revenue: 960, orders: 41 },
  { month: "May", category: "Apparel", revenue: 910, orders: 62 },
  { month: "Jun", category: "Home", revenue: 1020, orders: 44 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const FILTERS: Filter[] = ["All", "Electronics", "Apparel", "Home"];

function formatMoney(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export default function MiniDashboard() {
  const [filter, setFilter] = useState<Filter>("All");

  const rows = useMemo(
    () => (filter === "All" ? DATA : DATA.filter((r) => r.category === filter)),
    [filter]
  );

  const { totalRevenue, totalOrders, avgOrderValue } = useMemo(() => {
    const revenue = rows.reduce((s, r) => s + r.revenue, 0);
    const orders = rows.reduce((s, r) => s + r.orders, 0);
    return { totalRevenue: revenue, totalOrders: orders, avgOrderValue: orders > 0 ? revenue / orders : 0 };
  }, [rows]);

  const monthly = useMemo(
    () =>
      MONTHS.map((m) => ({
        month: m,
        revenue: rows.filter((r) => r.month === m).reduce((s, r) => s + r.revenue, 0),
      })),
    [rows]
  );

  const maxRevenue = Math.max(1, ...monthly.map((m) => m.revenue));

  const kpis = [
    { label: "Total Revenue", value: formatMoney(totalRevenue), accent: "text-accent" },
    { label: "Total Orders", value: totalOrders.toLocaleString("en-US"), accent: "text-viol" },
    { label: "Avg Order Value", value: formatMoney(avgOrderValue), accent: "text-emerald-400" },
  ];

  const chartW = 600;
  const chartH = 280;
  const padL = 8;
  const padR = 8;
  const padT = 16;
  const padB = 40;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const slotW = plotW / MONTHS.length;
  const barW = Math.min(56, slotW * 0.55);

  return (
    <>
      <p className="mb-4 text-xs text-slate-500">
        Sample data — illustrative sales figures, not real business results.
      </p>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              filter === f
                ? "border-accent bg-accent/15 text-accent"
                : "border-slate-800 bg-ink text-slate-400 hover:border-slate-600 hover:text-slate-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-800 bg-ink p-5">
            <p className="text-sm text-slate-400">{k.label}</p>
            <p className={`mt-1 text-3xl font-bold ${k.accent}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-800 bg-ink p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Monthly Revenue{filter === "All" ? " — all categories" : ` — ${filter}`}
        </h3>
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="mt-4 w-full" role="img" aria-label="Monthly revenue bar chart">
          {[0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + plotH * (1 - t);
            return (
              <g key={t}>
                <line x1={padL} x2={chartW - padR} y1={y} y2={y} stroke="#1e293b" strokeDasharray="4 4" />
                <text x={chartW - padR - 4} y={y - 5} textAnchor="end" fontSize="10" fill="#64748b">
                  {formatMoney(maxRevenue * t)}
                </text>
              </g>
            );
          })}
          {monthly.map((m, i) => {
            const h = (m.revenue / maxRevenue) * plotH;
            const x = padL + i * slotW + (slotW - barW) / 2;
            const y = padT + plotH - h;
            return (
              <g key={m.month}>
                <rect x={x} y={y} width={barW} height={Math.max(h, 2)} rx={6} fill="url(#barGrad)">
                  <title>{`${m.month}: ${formatMoney(m.revenue)}`}</title>
                </rect>
                <text x={x + barW / 2} y={chartH - padB + 20} textAnchor="middle" fontSize="12" fill="#94a3b8">
                  {m.month}
                </text>
                <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="10" fill="#22d3ee">
                  {formatMoney(m.revenue)}
                </text>
              </g>
            );
          })}
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <p className="mt-2 text-xs text-slate-500">Hover a bar for exact values. Dataset: {rows.length} transactions, Jan–Jun.</p>
      </div>
    </>
  );
}
