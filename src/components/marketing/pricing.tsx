"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { plans } from "@/lib/plans";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <>
      <div className="mt-8 flex items-center justify-center gap-3 text-sm">
        <span className={cn(!yearly ? "text-white" : "text-slate-500")}>Monthly</span>
        <button
          role="switch"
          aria-checked={yearly}
          aria-label="Bill yearly"
          onClick={() => setYearly((y) => !y)}
          className={cn("relative h-7 w-12 rounded-full transition cursor-pointer", yearly ? "bg-brand-500" : "bg-white/15")}
        >
          <span className={cn("absolute top-1 size-5 rounded-full bg-white transition-all", yearly ? "left-6" : "left-1")} />
        </button>
        <span className={cn(yearly ? "text-white" : "text-slate-500")}>
          Yearly <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">Save 20%</span>
        </span>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.id}
            className={cn(
              "relative flex flex-col rounded-3xl p-8 transition hover:-translate-y-1",
              p.popular ? "gradient-border bg-gradient-to-b from-brand-700/30 to-navy-900 shadow-2xl shadow-brand-900/40" : "glass",
            )}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-500 to-accent-500 px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
            )}
            <h3 className="text-xl font-semibold text-white">{p.name}</h3>
            <p className="mt-1 text-sm text-slate-400">{p.tagline}</p>
            <p className="mt-6">
              <span className="font-display text-5xl font-bold text-white">€{yearly ? p.yearly : p.monthly}</span>
              <span className="text-slate-500"> / month</span>
            </p>
            <p className="mt-1 h-4 text-xs text-slate-500">{yearly ? `Billed €${p.yearly * 12} yearly` : "Billed monthly"}</p>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3 text-slate-300">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-300" /> {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="/signup" variant={p.popular ? "primary" : "secondary"} size="lg" className="mt-8 w-full">
              Start free trial
            </ButtonLink>
          </div>
        ))}
      </div>
    </>
  );
}
