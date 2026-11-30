"use client";

import { useState } from "react";
import { ArrowUpRight, Lightbulb, Sparkles } from "lucide-react";
import { PageHeader, Tabs } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { AreaChart, BarChart, HBarChart } from "@/components/charts/bar-chart";
import { channelReach, monthlyFollowers, overviewStats, topContent, weeklyReach } from "@/lib/mock-data";
import { compactNumber } from "@/lib/utils";

const ranges = ["7 days", "30 days", "90 days"] as const;

const insights = [
  "Reels posted between 18:00–19:00 get 22% more reach than morning posts.",
  "Posts showing food close-ups get 2.3× more saves than venue photos.",
  "Your Saturday audience is 40% tourists — try English + Portuguese captions.",
];

export default function AnalyticsPage() {
  const [range, setRange] = useState<(typeof ranges)[number]>("30 days");
  const [showTable, setShowTable] = useState(false);

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Understand what works, and let AI tell you what to do next."
        badge={<DemoBadge label="Sample data" />}
        actions={<Tabs tabs={ranges} value={range} onChange={setRange} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-sm text-slate-400">{s.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-white">{s.suffix ? s.value : compactNumber(s.value)}{s.suffix}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-400">
              <ArrowUpRight className="size-3.5" /> +{s.change}% <span className="font-normal text-slate-500">vs previous {range}</span>
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Follower growth"
            description="Total Instagram followers, last 6 months"
            action={
              <button onClick={() => setShowTable((s) => !s)} className="text-xs text-brand-300 hover:text-brand-200 cursor-pointer">
                {showTable ? "Show chart" : "Show table"}
              </button>
            }
          />
          <CardBody>
            {showTable ? (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-slate-500"><th className="py-2 font-medium">Month</th><th className="py-2 text-right font-medium">Followers</th></tr></thead>
                <tbody>
                  {monthlyFollowers.map((m) => (
                    <tr key={m.label} className="border-t border-white/5"><td className="py-2 text-slate-300">{m.label}</td><td className="py-2 text-right tabular-nums text-white">{m.value.toLocaleString()}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <AreaChart data={monthlyFollowers} height={220} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Reach by channel" description={`Last ${range}`} />
          <CardBody>
            <HBarChart data={channelReach} />
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Daily reach" description="This week" />
          <CardBody><BarChart data={weeklyReach} height={180} /></CardBody>
        </Card>

        <Card>
          <CardHeader title="Top content" />
          <CardBody className="space-y-3">
            {topContent.map((c, i) => (
              <div key={c.title} className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 text-sm font-semibold text-slate-300">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.platform} · {compactNumber(c.reach)} reach</p>
                </div>
                <Badge tone="success">{c.engagement}%</Badge>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="gradient-border bg-gradient-to-br from-brand-700/20 to-transparent">
          <CardHeader title={<span className="flex items-center gap-2"><Sparkles className="size-4 text-brand-300" /> AI insights</span>} />
          <CardBody className="space-y-3">
            {insights.map((t) => (
              <p key={t} className="flex gap-2.5 text-sm text-slate-300"><Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-300" /> {t}</p>
            ))}
            <ButtonLink href={`/assistant?q=${encodeURIComponent("Based on my analytics, what should I post next week?")}`} size="sm" className="mt-2 w-full">
              Turn insights into a plan
            </ButtonLink>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
