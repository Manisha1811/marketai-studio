"use client";

import { useState } from "react";
import { compactNumber, cn } from "@/lib/utils";

type Datum = { label: string; value: number };

/**
 * Single-series vertical bar chart (one colour = one measure, so no legend needed).
 * Hover / focus a bar to see its exact value.
 */
export function BarChart({ data, height = 200, unit = "" }: { data: Datum[]; height?: number; unit?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value)) * 1.1;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));

  return (
    <div className="relative" style={{ height: height + 28 }}>
      {/* recessive grid */}
      <div className="absolute inset-x-0 top-0 flex flex-col-reverse justify-between" style={{ height }} aria-hidden>
        {ticks.map((t) => (
          <div key={t} className="relative border-t border-white/[0.06]">
            <span className="absolute -top-2.5 left-0 text-[10px] text-slate-500">{compactNumber(t)}</span>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 top-0 ml-8 flex items-end gap-2 sm:gap-3" style={{ height }} role="list">
        {data.map((d, i) => (
          <div
            key={d.label}
            role="listitem"
            tabIndex={0}
            aria-label={`${d.label}: ${d.value.toLocaleString()}${unit}`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="group relative flex h-full flex-1 cursor-default items-end outline-none"
          >
            {active === i && (
              <div className="absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-navy-800 px-2.5 py-1.5 text-xs shadow-xl" style={{ bottom: `${(d.value / max) * 100}%` }}>
                <span className="text-slate-400">{d.label}</span> <span className="font-semibold text-white">{d.value.toLocaleString()}{unit}</span>
              </div>
            )}
            <div
              className={cn(
                "w-full rounded-t-[4px] bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-300",
                active !== null && active !== i ? "opacity-45" : "opacity-100",
              )}
              style={{ height: `${(d.value / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 ml-8 flex gap-2 sm:gap-3" aria-hidden>
        {data.map((d) => (
          <span key={d.label} className="flex-1 truncate text-center text-[11px] text-slate-500">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/** Horizontal bars — good for comparing channels with long names. */
export function HBarChart({ data, unit = "" }: { data: Datum[]; unit?: string }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <ul className="space-y-3.5">
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${d.value.toLocaleString()}${unit}`}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-slate-300">{d.label}</span>
            <span className="font-medium tabular-nums text-white">{compactNumber(d.value)}{unit}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all group-hover:brightness-125" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Line/area chart with crosshair + tooltip. */
export function AreaChart({ data, height = 200, unit = "" }: { data: Datum[]; height?: number; unit?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const W = 600;
  const values = data.map((d) => d.value);
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.05;
  const x = (i: number) => (i / (data.length - 1)) * W;
  const y = (v: number) => height - ((v - min) / (max - min)) * height;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const area = `${line} L${W},${height} L0,${height} Z`;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        className="w-full overflow-visible"
        style={{ height }}
        role="img"
        aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}
        onMouseLeave={() => setActive(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setActive(Math.round(((e.clientX - r.left) / r.width) * (data.length - 1)));
        }}
      >
        <defs>
          <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1="0" x2={W} y1={height * t} y2={height * t} stroke="white" strokeOpacity="0.06" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill="url(#area-fill)" />
        <path d={line} fill="none" stroke="#a78bfa" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {active !== null && (
          <line x1={x(active)} x2={x(active)} y1="0" y2={height} stroke="white" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {active !== null && (
        <>
          <span
            className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-navy-950 bg-brand-300"
            style={{ left: `${(x(active) / W) * 100}%`, top: y(data[active].value) }}
          />
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-navy-800 px-2.5 py-1.5 text-xs shadow-xl"
            style={{ left: `${(x(active) / W) * 100}%`, top: y(data[active].value) - 12 }}
          >
            <span className="text-slate-400">{data[active].label}</span>{" "}
            <span className="font-semibold text-white">{data[active].value.toLocaleString()}{unit}</span>
          </div>
        </>
      )}
      <div className="mt-2 flex justify-between text-[11px] text-slate-500" aria-hidden>
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
    </div>
  );
}
