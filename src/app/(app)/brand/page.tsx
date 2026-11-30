"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Save, Sparkles, Undo2 } from "lucide-react";
import { PageHeader, Tabs } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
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
import { useBusiness } from "@/lib/business/store";
import { profileCompletion, type BusinessProfile } from "@/lib/business/types";

const TABS = [
  { id: "business", label: "Business information", sections: ["business"] },
  { id: "brand", label: "Brand identity", sections: ["brand"] },
  { id: "audience", label: "Target audience", sections: ["audiences"] },
  { id: "goals", label: "Marketing goals", sections: ["goals"] },
  { id: "social", label: "Social accounts", sections: ["socials", "business"] },
  { id: "ai", label: "AI preferences", sections: ["ai"] },
] as const satisfies readonly { id: string; label: string; sections: readonly (keyof BusinessProfile)[] }[];

type TabLabel = (typeof TABS)[number]["label"];

function BusinessProfileSettings() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const biz = useBusiness();
  const [form, setForm] = useState<BusinessProfile | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const tab = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];

  // Load the saved profile into the form (and again after a save from elsewhere).
  useEffect(() => {
    if (biz.ready) setForm(structuredClone(biz.profile));
  }, [biz.ready, biz.profile]);

  const dirty = useMemo(() => form && JSON.stringify(form) !== JSON.stringify(biz.profile), [form, biz.profile]);

  const switchTab = (label: TabLabel) => {
    if (dirty && !window.confirm("You have unsaved changes. Leave this tab without saving?")) return;
    setForm(structuredClone(biz.profile));
    setErrors({});
    setFailure(null);
    const t = TABS.find((x) => x.label === label)!;
    router.replace(`/brand?tab=${t.id}`, { scroll: false });
  };

  const cancel = () => {
    setForm(structuredClone(biz.profile));
    setErrors({});
    setFailure(null);
    toast("Changes discarded", { tone: "info" });
  };

  const save = async () => {
    if (!form) return;
    const errs = tab.sections.reduce<Errors>((acc, s) => ({ ...acc, ...validateSection(s, form) }), {});
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFailure("Please fix the highlighted fields.");
      return;
    }
    setFailure(null);
    setSaving(true);
    try {
      const clean = normaliseProfile(form);
      if (!biz.businessId && tab.id !== "business") throw new Error("Please save your Business information first.");
      for (const s of tab.sections) await biz.save(s, clean);
      setForm(clean);
      toast("Changes saved", { description: "MarketAI will use your updated profile from your next request." });
    } catch (e) {
      setFailure((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (biz.error)
    return (
      <Notice icon={AlertTriangle} title="Couldn't load your Business Profile" tone="warning">
        {biz.error} <button className="ml-1 text-brand-300 underline cursor-pointer" onClick={() => biz.reload()}>Try again</button>
      </Notice>
    );

  if (!form)
    return (
      <div aria-busy="true" aria-label="Loading business profile">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-6 h-10 w-full max-w-3xl" />
        <Skeleton className="mt-6 h-96 rounded-2xl" />
      </div>
    );

  const { percent } = profileCompletion(biz.profile);
  const props = { value: form, onChange: setForm, errors };

  return (
    <>
      <PageHeader
        title="Business Profile"
        description="Everything MarketAI knows about your business. Update it any time — the AI uses the latest version automatically."
        actions={
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <span className="text-xs text-slate-400">Profile complete</span>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400" style={{ width: `${percent}%` }} /></span>
            <span className="text-sm font-semibold text-white">{percent}%</span>
          </div>
        }
      />

      {!biz.live && (
        <div className="mb-5">
          <Notice icon={Sparkles} title="Demo mode">Your profile is saved in this browser only. Connect Supabase to save it to your account.</Notice>
        </div>
      )}

      <Tabs tabs={TABS.map((t) => t.label)} value={tab.label} onChange={switchTab} className="mb-6" />

      <Card className="p-5 sm:p-8 animate-fade-in" key={tab.id}>
        {tab.id === "business" && <BusinessInfoSection {...props} />}
        {tab.id === "brand" && <BrandSection {...props} uploadLogo={biz.uploadLogo} />}
        {tab.id === "audience" && <AudienceSection {...props} />}
        {tab.id === "goals" && <GoalsSection {...props} />}
        {tab.id === "social" && <SocialSection {...props} />}
        {tab.id === "ai" && <AISection {...props} />}
      </Card>

      {failure && <div className="mt-4"><FormMessage tone="error">{failure}</FormMessage></div>}

      {/* Sticky action bar */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-white/5 bg-navy-950/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400">{dirty ? "You have unsaved changes." : "All changes saved."}</p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={cancel} disabled={!dirty || saving}>
              <Undo2 className="size-4" /> Cancel
            </Button>
            <Button onClick={save} loading={saving} disabled={!dirty}>
              {!saving && <Save className="size-4" />} Save changes
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function BusinessProfilePage() {
  return (
    <Suspense>
      <BusinessProfileSettings />
    </Suspense>
  );
}
