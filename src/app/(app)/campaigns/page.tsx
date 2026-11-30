"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Calendar, Megaphone, Plus, Search, Target, Wallet } from "lucide-react";
import { PageHeader, Modal, Tabs } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Badge, DemoBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Notice, Skeleton } from "@/components/ui/feedback";
import { Input, Label, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { type CampaignStatus, type Platform } from "@/lib/mock-data";
import { useCampaigns } from "@/lib/data/campaigns";
import { compactNumber, cn } from "@/lib/utils";

const filters = ["All", "Active", "Scheduled", "Draft", "Completed"] as const;
const allPlatforms: Platform[] = ["Instagram", "Facebook", "TikTok", "Google", "WhatsApp"];

function fmt(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en", { month: "short", day: "numeric" });
}

function CampaignsInner() {
  const params = useSearchParams();
  const toast = useToast();
  const camps = useCampaigns();
  const items = camps.items;
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  // Dashboard "New campaign" quick action links here with ?new=1
  useEffect(() => {
    if (params.get("new")) setOpen(true);
  }, [params]);

  const visible = items.filter(
    (c) => (filter === "All" || c.status === filter) && c.name.toLowerCase().includes(q.toLowerCase()),
  );

  const create = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const platforms = allPlatforms.filter((p) => f.get(p));
    const start = String(f.get("start"));
    const end = String(f.get("end"));
    if (end < start) {
      toast("End date is before the start date", { tone: "info", description: "Please fix the dates and try again." });
      return;
    }
    setSaving(true);
    try {
      const c = await camps.create({
        name: String(f.get("name")).trim(),
        goal: String(f.get("goal")) || "Grow awareness",
        platforms: platforms.length ? platforms : ["Instagram"],
        start,
        end,
        budget: Number(f.get("budget")) || 0,
      });
      setFilter("All");
      setOpen(false);
      toast(camps.live ? "Campaign saved as draft" : "Campaign created as draft (demo)", { description: c.name });
    } catch (err) {
      toast("Couldn't save the campaign", { description: (err as Error).message, tone: "info" });
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id: string, status: CampaignStatus, message: string) => {
    try {
      await camps.setStatus(id, status);
      toast(message);
    } catch (err) {
      toast("Couldn't update the campaign", { description: (err as Error).message, tone: "info" });
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title="Campaign Manager"
        description="Plan, launch and track your promotions across every channel."
        badge={camps.live ? undefined : <DemoBadge />}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="size-4" /> New campaign
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs tabs={filters} value={filter} onChange={setFilter} />
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns" className="h-10 pl-9" aria-label="Search campaigns" />
        </div>
      </div>

      {camps.loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      ) : camps.error ? (
        <Notice icon={AlertTriangle} title="Couldn't load your campaigns" tone="warning">
          {camps.error} <button onClick={camps.reload} className="ml-1 text-brand-300 underline cursor-pointer">Try again</button>
        </Notice>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={q ? "No campaigns match your search" : filter === "All" ? "No campaigns yet" : `No ${filter.toLowerCase()} campaigns`}
          description="Create a new campaign, or ask the AI Assistant to build one for your next event."
          action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> New campaign</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((c, i) => (
            <Card key={c.id} className="flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-white/15 animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500/30 to-accent-500/20 text-brand-200">
                  <Megaphone className="size-5" />
                </span>
                <StatusBadge status={c.status} />
              </div>
              <h3 className="mt-4 font-semibold text-white">{c.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400"><Target className="size-3.5" /> {c.goal}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.platforms.map((p) => <Badge key={p}>{p}</Badge>)}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.03] p-3 text-center">
                <div>
                  <p className="text-[11px] text-slate-500">Reach</p>
                  <p className="text-sm font-semibold text-white">{c.reach ? compactNumber(c.reach) : "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Budget</p>
                  <p className="text-sm font-semibold text-white">€{c.budget}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Progress</p>
                  <p className="text-sm font-semibold text-white">{c.progress}%</p>
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400" style={{ width: `${c.progress}%` }} />
              </div>
              <div className="mt-auto flex items-center justify-between pt-4">
                <span className="flex items-center gap-1.5 text-xs text-slate-500"><Calendar className="size-3.5" /> {fmt(c.start)} – {fmt(c.end)}</span>
                {c.status === "Draft" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => changeStatus(c.id, "Scheduled", `Scheduled: ${c.name}`)}
                  >
                    Schedule
                  </Button>
                ) : c.status === "Active" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => changeStatus(c.id, "Draft", `Paused and moved to drafts: ${c.name}`)}
                  >
                    Pause
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New campaign">
        <form onSubmit={create} className="space-y-4">
          <div>
            <Label htmlFor="name">Campaign name</Label>
            <Input id="name" name="name" required placeholder="e.g. Summer Rooftop Sessions" autoFocus />
          </div>
          <div>
            <Label htmlFor="goal">Goal</Label>
            <Select id="goal" name="goal" defaultValue="Get more bookings">
              {["Get more bookings", "Sell event tickets", "Grow followers", "Launch a new menu", "Fill weekday tables"].map((g) => <option key={g}>{g}</option>)}
            </Select>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-300">Platforms</legend>
            <div className="flex flex-wrap gap-2">
              {allPlatforms.map((p) => (
                <label key={p} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 has-[:checked]:border-brand-400/60 has-[:checked]:bg-brand-500/10">
                  <input type="checkbox" name={p} defaultChecked={p === "Instagram"} className="accent-brand-500" /> {p}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="start">Start</Label>
              <Input id="start" name="start" type="date" required defaultValue={today} />
            </div>
            <div>
              <Label htmlFor="end">End</Label>
              <Input id="end" name="end" type="date" required defaultValue={today} />
            </div>
          </div>
          <div>
            <Label htmlFor="budget">Budget (€)</Label>
            <div className="relative">
              <Wallet className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input id="budget" name="budget" type="number" min={0} defaultValue={200} className="pl-9" />
            </div>
          </div>
          <div className={cn("flex justify-end gap-2 pt-2")}>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Create campaign</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default function CampaignsPage() {
  return (
    <Suspense>
      <CampaignsInner />
    </Suspense>
  );
}
