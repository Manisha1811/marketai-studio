"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clapperboard,
  Eye,
  Heart,
  Image as ImageIcon,
  Megaphone,
  PenSquare,
  Send,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
  X,
  AlertTriangle,
} from "lucide-react";
import { PromptBox } from "@/components/assistant/prompt-box";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge, DemoBadge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Notice, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { BarChart } from "@/components/charts/bar-chart";
import { useBusiness } from "@/lib/business/store";
import { overviewStats, recentActivity, weeklyReach } from "@/lib/mock-data";
import { useCampaigns } from "@/lib/data/campaigns";
import { usePosts } from "@/lib/data/posts";
import { compactNumber, cn } from "@/lib/utils";

const quickActions = [
  { label: "Create post", href: "/content-studio", icon: PenSquare, color: "from-violet-500 to-purple-600" },
  { label: "Make a Reel", href: "/video-studio", icon: Clapperboard, color: "from-pink-500 to-rose-500" },
  { label: "New campaign", href: "/campaigns?new=1", icon: Megaphone, color: "from-blue-500 to-indigo-600" },
  { label: "Schedule", href: "/calendar", icon: CalendarDays, color: "from-amber-500 to-orange-600" },
  { label: "Upload media", href: "/media", icon: Upload, color: "from-emerald-500 to-teal-600" },
  { label: "Design graphic", href: "/design-studio", icon: ImageIcon, color: "from-cyan-500 to-sky-600" },
];

const statIcons = [Eye, Heart, Send, Users];
const activityIcons = { ai: Sparkles, publish: Send, approve: CheckCircle2, upload: Upload, insight: TrendingUp };

function headline(category: string) {
  if (category === "Hotel" || category === "Resort") return "Let's fill more rooms this week.";
  if (category === "Cloud Kitchen" || category === "Bakery") return "Let's get more orders this week.";
  if (category === "Restaurant" || category === "Cafe") return "Let's fill more tables this week.";
  return "Let's bring in more customers this week.";
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  const { profile } = useBusiness();
  const brand = { name: profile.business.name, type: profile.business.category, location: profile.business.location, logo: profile.brand.logoUrl };
  const toast = useToast();
  const posts = usePosts();
  const camps = useCampaigns();
  const approvals = posts.items.filter((p) => p.status === "Pending");

  const decide = async (id: string, approved: boolean) => {
    const item = approvals.find((a) => a.id === id);
    try {
      await posts.setStatus(id, approved ? "Scheduled" : "Draft");
      toast(approved ? "Approved & scheduled" : "Moved back to drafts", { description: item?.title, tone: approved ? "success" : "info" });
    } catch (e) {
      toast("Couldn't update the post", { description: (e as Error).message, tone: "info" });
    }
  };

  const upcoming = camps.items.filter((c) => c.status === "Active" || c.status === "Scheduled");
  const activeCount = camps.items.filter((c) => c.status === "Active").length;

  return (
    <div className="space-y-6">
      {/* Welcome + AI prompt */}
      <section className="relative overflow-hidden rounded-3xl gradient-border bg-gradient-to-br from-brand-700/25 via-navy-900 to-navy-900 p-5 sm:p-8 animate-fade-up">
        <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logo} alt="" className="size-7 rounded-lg bg-white object-contain" />
            ) : (
              <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-amber-400 to-pink-500 text-[11px] font-bold text-white">
                {(brand.name || "M")[0]}
              </span>
            )}
            <span className="text-slate-200">{brand.name}</span>
            {[brand.type, brand.location].filter(Boolean).map((x) => <span key={x}>· {x}</span>)}
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            {greeting()} 👋 <span className="text-gradient">{headline(brand.type)}</span>
          </h1>
          <p className="mt-1.5 text-slate-400">{posts.loading || camps.loading
              ? "Loading your marketing…"
              : `You have ${approvals.length} ${approvals.length === 1 ? "item" : "items"} waiting for approval and ${activeCount} active ${activeCount === 1 ? "campaign" : "campaigns"}.`}</p>
          <div className="mt-6 max-w-3xl">
            <PromptBox />
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section aria-label="Quick actions" className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {quickActions.map((a, i) => (
          <Link
            key={a.label}
            href={a.href}
            style={{ animationDelay: `${i * 50}ms` }}
            className="group glass flex flex-col items-center gap-2.5 rounded-2xl p-4 text-center transition hover:-translate-y-0.5 hover:border-white/20 animate-fade-up"
          >
            <span className={cn("grid size-10 place-items-center rounded-xl bg-gradient-to-br shadow-lg transition group-hover:scale-110", a.color)}>
              <a.icon className="size-5 text-white" aria-hidden />
            </span>
            <span className="text-xs font-medium text-slate-300 group-hover:text-white sm:text-sm">{a.label}</span>
          </Link>
        ))}
      </section>

      {/* Overview cards */}
      <section aria-label="Marketing overview">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-lg font-semibold text-white">Marketing overview</h2>
          <span className="text-sm text-slate-500">Last 30 days</span>
          <DemoBadge />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overviewStats.map((s, i) => {
            const Icon = statIcons[i];
            const up = s.change >= 0;
            return (
              <Card key={s.label} className="p-5 transition hover:border-white/15">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{s.label}</span>
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-500/10 text-brand-300">
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-white">
                  {s.suffix ? s.value : compactNumber(s.value)}
                  {s.suffix}
                </p>
                <p className={cn("mt-1 flex items-center gap-1 text-xs font-medium", up ? "text-emerald-400" : "text-rose-400")}>
                  {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                  {up ? "+" : ""}
                  {s.change}% <span className="font-normal text-slate-500">vs last month</span>
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Reach chart */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Reach this week"
            description="People who saw your content, by day"
            action={<ButtonLink href="/analytics" variant="ghost" size="sm">Full analytics →</ButtonLink>}
          />
          <CardBody>
            <BarChart data={weeklyReach} height={210} />
          </CardBody>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader title="Recent activity" action={<DemoBadge label="Sample" />} />
          <CardBody>
            <ol className="relative space-y-5 before:absolute before:inset-y-1 before:left-[15px] before:w-px before:bg-white/10">
              {recentActivity.map((a) => {
                const Icon = activityIcons[a.kind];
                return (
                  <li key={a.id} className="relative flex gap-3">
                    <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-navy-850 text-brand-300">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-slate-300">{a.text}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{a.time}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming campaigns */}
        <Card>
          <CardHeader
            title="Upcoming campaigns"
            action={<ButtonLink href="/campaigns" variant="ghost" size="sm">View all →</ButtonLink>}
          />
          <CardBody className="space-y-3">
            {camps.loading && [0, 1].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            {camps.error && <Notice icon={AlertTriangle} title="Couldn't load campaigns" tone="warning">{camps.error}</Notice>}
            {!camps.loading && !camps.error && upcoming.length === 0 && (
              <EmptyState
                icon={Megaphone}
                title="No upcoming campaigns"
                description="Plan your next promotion — a seasonal menu, a room offer or an event."
                action={<ButtonLink href="/campaigns?new=1" size="sm">New campaign</ButtonLink>}
              />
            )}
            {upcoming.map((c) => (
              <Link key={c.id} href="/campaigns" className="block rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:border-brand-400/30 hover:bg-brand-500/5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{c.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{c.goal} · {c.platforms.join(", ")}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400" style={{ width: `${c.progress}%` }} />
                  </div>
                  <span className="text-xs tabular-nums text-slate-400">{c.progress}%</span>
                </div>
              </Link>
            ))}
          </CardBody>
        </Card>

        {/* Pending approvals */}
        <Card id="approvals">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                Pending approvals {approvals.length > 0 && <Badge tone="brand">{approvals.length}</Badge>}
              </span>
            }
            description="AI-created content waiting for your OK"
          />
          <CardBody className="space-y-3">
            {posts.loading ? (
              [0, 1].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)
            ) : posts.error ? (
              <Notice icon={AlertTriangle} title="Couldn't load approvals" tone="warning">{posts.error}</Notice>
            ) : approvals.length === 0 ? (
              <EmptyState
                icon={CheckCheck}
                title="All caught up!"
                description="Nothing waiting for approval. Ask the AI Assistant to create your next batch of content."
                action={<ButtonLink href="/assistant" size="sm"><Bot className="size-4" /> Open AI Assistant</ButtonLink>}
              />
            ) : (
              approvals.map((a) => (
                <div key={a.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 animate-fade-in">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-white">{a.title}</p>
                    <Badge>{a.platform}</Badge>
                  </div>
                  {a.content && <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm text-slate-400">{a.content}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      Planned for {new Date(a.date + "T00:00:00").toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}, {a.time}
                    </span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => decide(a.id, false)}>
                        <X className="size-3.5" /> Request changes
                      </Button>
                      <Button size="sm" onClick={() => decide(a.id, true)}>
                        <CheckCircle2 className="size-3.5" /> Approve
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
