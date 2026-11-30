"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CloudCheck, CloudOff, Info, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { FormMessage } from "@/components/auth/fields";
import {
  AISection,
  AudienceSection,
  BrandSection,
  BusinessInfoSection,
  GoalsSection,
  normaliseProfile,
  SocialSection,
  validateSection,
  type Errors,
} from "@/components/business/sections";
import { draftOf, logoLink, useBusiness } from "@/lib/business/store";
import type { BusinessProfile } from "@/lib/business/types";
import { cn } from "@/lib/utils";

const STEPS: { title: string; short: string; intro: string; sections: (keyof BusinessProfile)[]; optional: boolean }[] = [
  { title: "Tell us about your business", short: "Business", intro: "The basics. The AI uses this in every post it writes for you.", sections: ["business"], optional: false },
  { title: "Your brand identity", short: "Brand", intro: "Add your logo, colours and personality so every post looks and sounds like you.", sections: ["brand"], optional: true },
  { title: "Who are your ideal customers?", short: "Audience", intro: "Pick everyone you'd love to welcome. Choose as many as you like.", sections: ["audiences"], optional: true },
  { title: "What do you want to achieve?", short: "Goals", intro: "Your goals shape every strategy and campaign the AI suggests.", sections: ["goals"], optional: true },
  { title: "Your social media & website", short: "Social", intro: "Add your public profile links. We never ask for passwords.", sections: ["socials", "business"], optional: true },
  { title: "Personalise your AI", short: "AI style", intro: "We've picked sensible defaults — change anything you like, or skip.", sections: ["ai"], optional: true },
];

type SaveState = "idle" | "saving" | "saved" | "error";

export default function OnboardingPage() {
  const router = useRouter();
  const biz = useBusiness();
  const [form, setForm] = useState<BusinessProfile | null>(null);
  const [step, setStep] = useState(1);
  const [done, setDone] = useState<number[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const topRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  // Start from saved data + any unsaved draft, at the step where the user left off.
  useEffect(() => {
    if (!biz.ready || started.current) return;
    started.current = true;
    const d = biz.onboarding.draft;
    const merged: BusinessProfile = d
      ? {
          ...biz.profile,
          ...d,
          business: { ...biz.profile.business, ...d.business },
          brand: {
            ...biz.profile.brand,
            ...d.brand,
            logoUrl: d.brand?.logoUrl || ((d.brand?.logoPath ?? null) === biz.profile.brand.logoPath ? biz.profile.brand.logoUrl : null),
          },
          audiences: { ...biz.profile.audiences, ...d.audiences },
          ai: { ...biz.profile.ai, ...d.ai },
        }
      : biz.profile;
    setForm(merged);
    // A logo uploaded earlier but not yet confirmed needs a fresh display link.
    if (merged.brand.logoPath && !merged.brand.logoUrl) {
      logoLink(merged.brand.logoPath).then((url) => url && setForm((f) => (f ? { ...f, brand: { ...f.brand, logoUrl: url } } : f)));
    }
    setDone(biz.onboarding.completedSteps);
    // Never resume past a step whose prerequisites aren't saved yet.
    setStep(biz.businessId || !biz.live ? Math.min(6, Math.max(1, biz.onboarding.completed ? 1 : biz.onboarding.currentStep)) : 1);
  }, [biz.ready, biz.onboarding, biz.profile, biz.businessId, biz.live]);

  // Auto-save progress about a second after the user stops typing.
  const { saveProgress } = biz;
  const persistDraft = useCallback(
    async (f: BusinessProfile, s: number, completed: number[]) => {
      setSaveState("saving");
      try {
        await saveProgress({ currentStep: s, completedSteps: completed, draft: draftOf(f) });
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    },
    [saveProgress],
  );
  useEffect(() => {
    if (!form || !started.current) return;
    setSaveState("saving"); // be honest: changes aren't saved until the timer below fires
    const t = setTimeout(() => persistDraft(form, step, done), 700);
    return () => clearTimeout(t);
  }, [form, step, done, persistDraft]);

  // Warn before closing the tab only while a save is in flight.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (saveState === "saving") e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState]);

  if (biz.error && !form)
    return (
      <div className="mx-auto max-w-lg pt-16">
        <FormMessage tone="error">
          {biz.error}{" "}
          <button className="underline cursor-pointer" onClick={() => biz.reload()}>Try again</button>
        </FormMessage>
      </div>
    );

  if (!form)
    return (
      <div className="mx-auto max-w-3xl pt-6" aria-busy="true" aria-label="Loading your setup">
        <Skeleton className="h-2 w-full" />
        <Skeleton className="mt-10 h-9 w-2/3" />
        <Skeleton className="mt-3 h-4 w-1/2" />
        <Skeleton className="mt-8 h-80 rounded-3xl" />
      </div>
    );

  const meta = STEPS[step - 1];
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const goTo = (s: number) => {
    setErrors({});
    setFailure(null);
    setStep(s);
    scrollTop();
  };

  /** Validate + save this step to the real tables, then move on. */
  const next = async (skip = false) => {
    setFailure(null);
    let clean = form;
    if (!skip) {
      const errs = meta.sections.reduce<Errors>((acc, s) => ({ ...acc, ...validateSection(s, form) }), {});
      setErrors(errs);
      if (Object.keys(errs).length) {
        setFailure("Please fix the highlighted fields.");
        return;
      }
      clean = normaliseProfile(form);
      setForm(clean);
    }
    setBusy(true);
    try {
      if (!skip) for (const s of meta.sections) await biz.save(s, clean);
      else if (step === 6) await biz.save("ai", clean); // skipping = keep the sensible defaults
      const completed = Array.from(new Set([...done, step])).sort();
      setDone(completed);
      if (step === 6) {
        await biz.saveProgress({ currentStep: 6, completedSteps: completed, draft: null, completed: true });
        router.push("/welcome");
        return;
      }
      await biz.saveProgress({ currentStep: step + 1, completedSteps: completed, draft: draftOf(clean) });
      setSaveState("saved");
      goTo(step + 1);
    } catch (e) {
      setFailure((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const sectionProps = { value: form, onChange: setForm, errors };

  return (
    <div ref={topRef} className="scroll-mt-6">
      {biz.onboarding.completed && (
        <div className="mb-4">
          <FormMessage tone="info">Your setup is already complete — changes you save here update your Business Profile.</FormMessage>
        </div>
      )}
      {!biz.live && (
        <div className="mb-4">
          <FormMessage tone="info">Demo mode: your answers are saved in this browser only.</FormMessage>
        </div>
      )}

      {/* Progress */}
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">Step {step} of {STEPS.length}</span>
          <SaveIndicator state={saveState} />
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={step} aria-label="Setup progress">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400 transition-all duration-500" style={{ width: `${(step / STEPS.length) * 100}%` }} />
        </div>
        <ol className="mt-4 hidden grid-cols-6 gap-2 sm:grid">
          {STEPS.map((s, i) => {
            const n = i + 1;
            const reachable = n === 1 || done.includes(n - 1) || done.includes(n) || n < step;
            return (
              <li key={s.short}>
                <button
                  type="button"
                  disabled={!reachable || busy}
                  onClick={() => goTo(n)}
                  aria-current={n === step ? "step" : undefined}
                  className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition", reachable ? "cursor-pointer hover:bg-white/5" : "cursor-not-allowed opacity-40", n === step && "bg-white/5")}
                >
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold", done.includes(n) ? "bg-emerald-500 text-white" : n === step ? "bg-brand-500 text-white" : "bg-white/10 text-slate-400")}>
                    {done.includes(n) ? <Check className="size-3" /> : n}
                  </span>
                  <span className={n === step ? "text-white" : "text-slate-400"}>{s.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step */}
      <div key={step} className="animate-fade-up">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{meta.title}</h1>
        <p className="mt-1.5 text-slate-400">{meta.intro}</p>

        <div className="mt-8 rounded-3xl gradient-border bg-navy-900/70 p-5 shadow-2xl shadow-black/20 sm:p-8">
          {step === 1 && <BusinessInfoSection {...sectionProps} />}
          {step === 2 && <BrandSection {...sectionProps} uploadLogo={biz.uploadLogo} />}
          {step === 3 && <AudienceSection {...sectionProps} />}
          {step === 4 && <GoalsSection {...sectionProps} />}
          {step === 5 && <SocialSection {...sectionProps} />}
          {step === 6 && <AISection {...sectionProps} />}

          {step === 5 && (
            <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
              <Info className="mt-0.5 size-3.5 shrink-0" /> Direct posting needs an official, secure connection to each platform. That will arrive in a future update — your saved links will be ready for it.
            </p>
          )}
        </div>

        {failure && <div className="mt-4"><FormMessage tone="error">{failure}</FormMessage></div>}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {step > 1 && (
              <Button variant="ghost" onClick={() => goTo(step - 1)} disabled={busy}>
                <ArrowLeft className="size-4" /> Back
              </Button>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {meta.optional && (
              <Button variant="outline" onClick={() => next(true)} disabled={busy}>
                {step === 6 ? "Skip & use defaults" : "Skip for now"}
              </Button>
            )}
            <Button size="lg" onClick={() => next(false)} loading={busy}>
              {step === 6 ? (
                <>{!busy && <Sparkles className="size-4" />} Finish setup</>
              ) : (
                <>Continue {!busy && <ArrowRight className="size-4" />}</>
              )}
            </Button>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-slate-500 sm:text-right">
          {step < 6 ? `Next: ${STEPS[step].short}` : "Next: your personalised dashboard"} · You can change everything later in Business Profile.
        </p>
      </div>
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === "saving") return <span className="flex items-center gap-1.5 text-slate-400"><Loader2 className="size-3.5 animate-spin" /> Saving…</span>;
  if (state === "saved") return <span className="flex items-center gap-1.5 text-emerald-300"><CloudCheck className="size-3.5" /> Progress saved</span>;
  if (state === "error") return <span className="flex items-center gap-1.5 text-amber-300"><CloudOff className="size-3.5" /> Couldn&apos;t save — check your connection</span>;
  return <span className="text-slate-500">Your progress saves automatically</span>;
}
