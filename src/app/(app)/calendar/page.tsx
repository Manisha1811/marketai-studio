"use client";

import { useMemo, useState } from "react";
import { usePosts } from "@/lib/data/posts";
import { AlertTriangle, CalendarPlus, ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";
import { PageHeader, Modal } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Badge, DemoBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/feedback";
import { Input, Label, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { type CalendarPost, type Platform } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const platformDot: Record<Platform, string> = {
  Instagram: "bg-pink-400",
  Facebook: "bg-blue-400",
  TikTok: "bg-cyan-300",
  Google: "bg-amber-400",
  WhatsApp: "bg-emerald-400",
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function CalendarPage() {
  const toast = useToast();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const postsData = usePosts();
  const posts = postsData.items;
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(iso(today));
  const [open, setOpen] = useState(false);

  // Build a 6-week grid starting on Monday
  const days = useMemo(() => {
    const start = new Date(cursor);
    start.setDate(1 - ((cursor.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);

  const byDate = useMemo(() => {
    const m: Record<string, CalendarPost[]> = {};
    for (const p of posts) (m[p.date] ??= []).push(p);
    return m;
  }, [posts]);

  const dayPosts = [...(byDate[selected] ?? [])].sort((a, b) => a.time.localeCompare(b.time));
  const move = (n: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSaving(true);
    try {
      const p = await postsData.create({
        title: String(f.get("title")).trim(),
        date: String(f.get("date")),
        time: String(f.get("time")),
        platform: f.get("platform") as Platform,
        status: "Scheduled",
      });
      setSelected(p.date);
      setOpen(false);
      toast(postsData.live ? "Post scheduled" : "Post scheduled (demo)", { description: `${p.title} · ${p.date} ${p.time}` });
    } catch (err) {
      toast("Couldn't schedule the post", { description: (err as Error).message, tone: "info" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Content Calendar"
        description="See everything that's planned, scheduled and published — in one place."
        badge={postsData.live ? undefined : <DemoBadge />}
        actions={<Button onClick={() => setOpen(true)}><Plus className="size-4" /> Schedule post</Button>}
      />

      {postsData.error && (
        <div className="mb-4">
          <Notice icon={AlertTriangle} title="Couldn't load your posts" tone="warning">
            {postsData.error} <button onClick={postsData.reload} className="ml-1 text-brand-300 underline cursor-pointer">Try again</button>
          </Notice>
        </div>
      )}
      <div className={cn("grid gap-6 xl:grid-cols-[1fr_340px]", postsData.loading && "animate-pulse opacity-60")} aria-busy={postsData.loading}>
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {cursor.toLocaleDateString("en", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" onClick={() => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(iso(today)); }}>Today</Button>
              <Button size="sm" variant="secondary" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="size-4" /></Button>
              <Button size="sm" variant="secondary" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="size-4" /></Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {weekdays.map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const key = iso(d);
              const inMonth = d.getMonth() === cursor.getMonth();
              const list = byDate[key] ?? [];
              const isToday = key === iso(today);
              return (
                <button
                  key={key}
                  onClick={() => setSelected(key)}
                  aria-label={`${d.toDateString()}, ${list.length} posts`}
                  aria-pressed={selected === key}
                  className={cn(
                    "flex min-h-14 flex-col rounded-lg border p-1.5 text-left transition cursor-pointer sm:min-h-24 sm:p-2",
                    selected === key ? "border-brand-400/70 bg-brand-500/10" : "border-white/5 hover:border-white/15 hover:bg-white/[0.03]",
                    !inMonth && "opacity-35",
                  )}
                >
                  <span className={cn("grid size-6 place-items-center rounded-full text-xs", isToday ? "bg-brand-500 font-bold text-white" : "text-slate-300")}>
                    {d.getDate()}
                  </span>
                  {/* Mobile: dots. Desktop: titles */}
                  <span className="mt-1 flex gap-0.5 sm:hidden">
                    {list.slice(0, 3).map((p) => <span key={p.id} className={cn("size-1.5 rounded-full", platformDot[p.platform])} />)}
                  </span>
                  <span className="mt-1 hidden space-y-1 sm:block">
                    {list.slice(0, 2).map((p) => (
                      <span key={p.id} className="flex items-center gap-1 truncate rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                        <span className={cn("size-1.5 shrink-0 rounded-full", platformDot[p.platform])} />
                        <span className="truncate">{p.title}</span>
                      </span>
                    ))}
                    {list.length > 2 && <span className="block text-[10px] text-slate-500">+{list.length - 2} more</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
            {(Object.keys(platformDot) as Platform[]).map((p) => (
              <span key={p} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", platformDot[p])} />{p}</span>
            ))}
          </div>
        </Card>

        <Card className="h-fit p-5">
          <h3 className="font-semibold text-white">
            {new Date(selected + "T00:00:00").toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
          </h3>
          <p className="text-sm text-slate-500">{dayPosts.length} {dayPosts.length === 1 ? "post" : "posts"}</p>
          <div className="mt-4 space-y-3">
            {dayPosts.length === 0 ? (
              <EmptyState
                icon={CalendarPlus}
                title="Nothing planned"
                description="This day is free. Schedule a post or let AI fill your week."
                action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-3.5" /> Add post</Button>}
                className="py-8"
              />
            ) : (
              dayPosts.map((p) => (
                <div key={p.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white">{p.title}</p>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock className="size-3" /> {p.time}</span>
                    <Badge><span className={cn("size-1.5 rounded-full", platformDot[p.platform])} /> {p.platform}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule a post">
        <form onSubmit={add} className="space-y-4">
          <div>
            <Label htmlFor="title">Post title</Label>
            <Input id="title" name="title" required placeholder="e.g. Friday cocktail special" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="date">Date</Label>
              <Input id="date" name="date" type="date" required defaultValue={selected} />
            </div>
            <div>
              <Label htmlFor="time">Time</Label>
              <Input id="time" name="time" type="time" required defaultValue="12:00" />
            </div>
          </div>
          <div>
            <Label htmlFor="platform">Platform</Label>
            <Select id="platform" name="platform">
              {(Object.keys(platformDot) as Platform[]).map((p) => <option key={p}>{p}</option>)}
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Schedule</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
