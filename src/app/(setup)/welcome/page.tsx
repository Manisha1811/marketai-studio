"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Pencil, Rocket, Sparkles, Target, Wand2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/feedback";
import { useBusiness } from "@/lib/business/store";
import { profileCompletion, type BusinessProfile } from "@/lib/business/types";

/** Picks a useful first task from the owner's goals and business type. */
function firstAction(p: BusinessProfile): { title: string; text: string; prompt: string } {
  const g = p.goals;
  const where = p.business.location ? ` in ${p.business.location}` : "";
  if (g.includes("Increase hotel bookings") || ["Hotel", "Resort"].includes(p.business.category))
    return { title: "Create a weekend getaway campaign", text: "A 2-week campaign with posts, a Reel and an offer to drive direct bookings.", prompt: `Create a weekend getaway campaign to increase direct bookings for our ${p.business.category.toLowerCase() || "hotel"}${where}.` };
  if (g.includes("Promote special offers"))
    return { title: "Launch your first special offer", text: "An offer idea, 3 posts and a story sequence to promote it.", prompt: "Suggest a special offer for this month and create 3 posts and a story sequence to promote it." };
  if (g.includes("Increase social media followers"))
    return { title: "Generate a scroll-stopping Reel", text: "A cinematic Reel plan with hook, shots, music and caption.", prompt: "Generate a cinematic Reel concept that will help us gain new followers." };
  if (g.includes("Increase restaurant reservations"))
    return { title: "Plan a week that fills your tables", text: "7 days of posts designed to bring in more reservations.", prompt: "Plan my marketing for next week to increase table reservations." };
  return { title: "Create your first 3 Instagram posts", text: "Ready-to-post captions with hashtags and photo ideas.", prompt: "Create 3 Instagram posts introducing our business to new customers." };
}

export default function WelcomePage() {
  const router = useRouter();
  const biz = useBusiness();

  // Someone who hasn't finished setup belongs in onboarding.
  useEffect(() => {
    if (biz.ready && !biz.onboarding.completed) router.replace("/onboarding");
  }, [biz.ready, biz.onboarding.completed, router]);

  if (!biz.ready || !biz.onboarding.completed)
    return (
      <div className="mx-auto max-w-2xl pt-10" aria-busy="true">
        <Skeleton className="mx-auto size-20 rounded-3xl" />
        <Skeleton className="mx-auto mt-6 h-9 w-3/4" />
        <Skeleton className="mt-10 h-72 rounded-3xl" />
      </div>
    );

  const p = biz.profile;
  const { percent, missing } = profileCompletion(p);
  const action = firstAction(p);
  const audiences = [...p.audiences.selected, ...p.audiences.custom];

  return (
    <div className="mx-auto max-w-3xl pt-4 text-center sm:pt-8">
      <div className="relative mx-auto w-fit animate-fade-up">
        <div className="absolute inset-0 rounded-3xl bg-brand-500/40 blur-2xl animate-pulse-glow" />
        <div className="relative grid size-24 place-items-center overflow-hidden rounded-3xl border-4 border-navy-900 text-3xl font-bold text-white shadow-2xl" style={{ background: p.brand.primaryColor }}>
          {p.brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.brand.logoUrl} alt={`${p.business.name} logo`} className="size-full bg-white object-contain p-2" />
          ) : (
            (p.business.name || "M")[0].toUpperCase()
          )}
        </div>
      </div>

      <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 animate-fade-up">
        <CheckCircle2 className="size-3.5" /> Setup complete
      </p>
      <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-5xl animate-fade-up [animation-delay:80ms]">
        Your business is ready for <span className="text-gradient">AI marketing!</span>
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-400 animate-fade-up [animation-delay:140ms]">
        MarketAI now knows <span className="text-white">{p.business.name}</span>. Every post, Reel and campaign will be written for your business — you never need to repeat yourself.
      </p>

      <div className="mt-10 grid gap-4 text-left sm:grid-cols-2 animate-fade-up [animation-delay:200ms]">
        <div className="glass rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">Your business</p>
          <p className="mt-1 text-lg font-semibold text-white">{p.business.name}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {p.business.category && <Badge tone="brand">{p.business.category}</Badge>}
            {p.brand.personality && <Badge>{p.brand.personality}</Badge>}
            {p.business.location && <Badge>{p.business.location}</Badge>}
          </div>
          {audiences.length > 0 && <p className="mt-3 text-sm text-slate-400">For: {audiences.slice(0, 4).join(", ")}{audiences.length > 4 ? "…" : ""}</p>}
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wide text-slate-500">Profile completion</p>
            <span className="font-display text-lg font-bold text-white">{percent}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400" style={{ width: `${percent}%` }} />
          </div>
          {missing.length ? (
            <p className="mt-3 text-sm text-slate-400">
              Add {missing.slice(0, 2).join(" and ").toLowerCase()} for better results.{" "}
              <Link href="/brand" className="inline-flex items-center gap-1 text-brand-300 hover:text-brand-200"><Pencil className="size-3" /> Complete profile</Link>
            </p>
          ) : (
            <p className="mt-3 text-sm text-emerald-300">Perfect — your profile is complete.</p>
          )}
        </div>

        <div className="glass rounded-2xl p-5 sm:col-span-2">
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-slate-500"><Target className="size-3.5" /> Your marketing goals</p>
          {p.goals.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {p.goals.map((g) => <span key={g} className="rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-sm text-slate-200">{g}</span>)}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-400">No goals yet — <Link href="/brand?tab=goals" className="text-brand-300">add them</Link> so the AI can plan around them.</p>
          )}
        </div>

        <Link
          href={`/assistant?q=${encodeURIComponent(action.prompt)}`}
          className="group rounded-2xl gradient-border bg-gradient-to-br from-brand-700/30 to-navy-900 p-5 transition hover:-translate-y-0.5 sm:col-span-2"
        >
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-brand-300"><Wand2 className="size-3.5" /> Suggested first action</p>
          <p className="mt-1.5 text-lg font-semibold text-white">{action.title}</p>
          <p className="text-sm text-slate-400">{action.text}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-300">
            Do it with AI <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </span>
        </Link>
      </div>

      <div className="mt-10 animate-fade-up [animation-delay:260ms]">
        <ButtonLink href="/dashboard" size="lg" className="px-8">
          <Rocket className="size-5" /> Start My AI Marketing
        </ButtonLink>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <Sparkles className="size-3.5" /> Change anything later in Business Profile
        </p>
      </div>
    </div>
  );
}
