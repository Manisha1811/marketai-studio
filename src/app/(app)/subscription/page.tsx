"use client";

import { useState } from "react";
import { Check, CreditCard, Download, Sparkles } from "lucide-react";
import { PageHeader, Tabs } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { plans } from "@/lib/plans";
import { cn } from "@/lib/utils";

const usage = [
  { label: "AI posts", used: 148, limit: Infinity },
  { label: "Reel scripts", used: 18, limit: 30 },
  { label: "Locations", used: 1, limit: 3 },
  { label: "Storage", used: 2.1, limit: 10, unit: "GB" },
];

const invoices = [
  { id: "INV-2026-011", date: "Nov 1, 2026", amount: 79 },
  { id: "INV-2026-010", date: "Oct 1, 2026", amount: 79 },
  { id: "INV-2026-009", date: "Sep 1, 2026", amount: 79 },
];

export default function SubscriptionPage() {
  const toast = useToast();
  const [billing, setBilling] = useState<"Monthly" | "Yearly">("Monthly");
  const current = "growth";

  return (
    <>
      <PageHeader title="Subscription" description="Manage your plan, usage and invoices." badge={<Badge tone="warning">Billing not connected</Badge>} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="gradient-border bg-gradient-to-br from-brand-700/25 to-navy-900 lg:col-span-2">
          <CardBody className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm text-brand-300"><Sparkles className="size-4" /> Current plan</p>
              <h2 className="mt-1 text-3xl font-bold text-white">Growth</h2>
              <p className="mt-1 text-slate-400">€79 / month · Renews on Dec 1, 2026</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => toast("Payment portal coming soon", { tone: "info", description: "Stripe billing is added in a later step." })}>
                <CreditCard className="size-4" /> Payment method
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Usage this month" />
          <CardBody className="space-y-4">
            {usage.map((u) => {
              const pct = u.limit === Infinity ? 100 : (u.used / u.limit) * 100;
              return (
                <div key={u.label}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-slate-300">{u.label}</span>
                    <span className="tabular-nums text-slate-400">
                      {u.used}{u.unit ? ` ${u.unit}` : ""} / {u.limit === Infinity ? "∞" : `${u.limit}${u.unit ? ` ${u.unit}` : ""}`}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className={cn("h-full rounded-full", u.limit === Infinity ? "bg-emerald-400/60" : "bg-gradient-to-r from-brand-500 to-accent-400")} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>

      <div className="mb-5 mt-10 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-xl font-semibold text-white">Change plan</h2>
        <Tabs tabs={["Monthly", "Yearly"] as const} value={billing} onChange={setBilling} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const price = billing === "Monthly" ? p.monthly : p.yearly;
          const isCurrent = p.id === current;
          return (
            <Card key={p.id} className={cn("flex flex-col p-6", p.popular && "gradient-border")}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">{p.name}</h3>
                {isCurrent ? <Badge tone="success">Current</Badge> : p.popular ? <Badge tone="brand">Popular</Badge> : null}
              </div>
              <p className="mt-1 text-sm text-slate-400">{p.tagline}</p>
              <p className="mt-4"><span className="font-display text-4xl font-bold text-white">€{price}</span><span className="text-slate-500"> / mo</span></p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-2 text-slate-300"><Check className="mt-0.5 size-4 shrink-0 text-brand-300" /> {f}</li>)}
              </ul>
              <Button
                className="mt-6 w-full"
                variant={isCurrent ? "secondary" : "primary"}
                disabled={isCurrent}
                onClick={() => toast(`Switching to ${p.name} (demo)`, { tone: "info", description: "Real payments are connected with Stripe in a later step." })}
              >
                {isCurrent ? "Your current plan" : `Switch to ${p.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8">
        <CardHeader title="Invoices" />
        <CardBody className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead><tr className="text-left text-slate-500"><th className="pb-3 font-medium">Invoice</th><th className="pb-3 font-medium">Date</th><th className="pb-3 font-medium">Amount</th><th /></tr></thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id} className="border-t border-white/5">
                  <td className="py-3 text-white">{i.id}</td>
                  <td className="py-3 text-slate-400">{i.date}</td>
                  <td className="py-3 text-slate-300">€{i.amount}.00 <Badge tone="success" className="ml-2">Paid</Badge></td>
                  <td className="py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => toast("Invoice downloads coming soon", { tone: "info" })}>
                      <Download className="size-3.5" /> PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </>
  );
}
