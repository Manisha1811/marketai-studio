"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Info, RotateCcw, Save, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, PillGroup, Select, Textarea } from "@/components/ui/input";
import { Notice, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { defaultBrand, useBrand, type BrandProfile } from "@/lib/brand-store";

const types = ["Restaurant", "Hotel", "Cafe", "Resort", "Bar", "Bakery"];
const voices = ["Warm & welcoming", "Luxury & elegant", "Fun & playful", "Professional"] as const;

export default function BrandPage() {
  const toast = useToast();
  const { brand, save, ready, error: loadError, live } = useBrand();
  const [form, setForm] = useState<BrandProfile>(brand);
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(brand), [brand]);

  const set = <K extends keyof BrandProfile>(k: K, v: BrandProfile[K]) => setForm((f) => ({ ...f, [k]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(brand);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      toast("Business name is required", { tone: "info" });
      return;
    }
    setSaving(true);
    try {
      await save(form);
      toast("Brand profile saved", { description: "The AI will use this in every request." });
    } catch (err) {
      toast("Couldn't save your profile", { description: (err as Error).message, tone: "info" });
    } finally {
      setSaving(false);
    }
  };

  if (!ready)
    return (
      <div aria-busy="true" aria-label="Loading brand profile">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mt-8 h-96 rounded-2xl" />
      </div>
    );

  return (
    <form onSubmit={onSave}>
      <PageHeader
        title="Brand Profile"
        description="Teach MarketAI about your business. Everything here shapes the content the AI creates."
        actions={
          <>
            <Button type="button" variant="ghost" onClick={() => setForm(live ? brand : defaultBrand)} disabled={live && !dirty}>
              <RotateCcw className="size-4" /> {live ? "Undo changes" : "Reset"}
            </Button>
            <Button type="submit" loading={saving} disabled={!dirty}>
              {!saving && <Save className="size-4" />} Save changes
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Business details" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name" hint="Required">Business name</Label>
                <Input id="name" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="type">Business type</Label>
                <Select id="type" value={form.type} onChange={(e) => set("type", e.target.value)}>
                  {types.map((t) => <option key={t}>{t}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="tagline">Tagline</Label>
                <Input id="tagline" value={form.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={form.website ?? ""} onChange={(e) => set("website", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="instagram">Instagram</Label>
                <Input id="instagram" value={form.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Voice & audience" description="How should your marketing sound, and who is it for?" />
            <CardBody className="space-y-4">
              <div>
                <Label>Brand voice</Label>
                <PillGroup label="Brand voice" options={voices} value={(form.voice as (typeof voices)[number]) ?? voices[0]} onChange={(v) => set("voice", v)} />
              </div>
              <div>
                <Label htmlFor="audience">Target audience</Label>
                <Textarea id="audience" rows={2} value={form.audience ?? ""} onChange={(e) => set("audience", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="usp">What makes you special?</Label>
                <Textarea id="usp" rows={3} value={form.usp ?? ""} onChange={(e) => set("usp", e.target.value)} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Brand colours" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              {(["primaryColor", "secondaryColor"] as const).map((k) => (
                <div key={k}>
                  <Label htmlFor={k}>{k === "primaryColor" ? "Primary colour" : "Secondary colour"}</Label>
                  <div className="flex gap-2">
                    <input id={k} type="color" value={form[k] ?? "#8b5cf6"} onChange={(e) => set(k, e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" />
                    <Input value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} aria-label={`${k} hex`} />
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <Card className="overflow-hidden">
            <div className="h-20" style={{ background: `linear-gradient(120deg, ${form.primaryColor}, ${form.secondaryColor})` }} />
            <div className="-mt-8 px-5 pb-5">
              <div className="grid size-16 place-items-center rounded-2xl border-4 border-navy-900 text-xl font-bold text-white" style={{ background: form.primaryColor }}>
                {(form.name ?? "?")[0]}
              </div>
              <h3 className="mt-3 text-lg font-semibold text-white">{form.name || "Your business"}</h3>
              <p className="text-sm text-slate-400">{form.type} · {form.location}</p>
              {form.tagline && <p className="mt-3 text-sm italic text-slate-300">“{form.tagline}”</p>}
              {(form.instagram || form.website) && (
                <p className="mt-3 text-xs text-slate-500">{[form.instagram, form.website].filter(Boolean).join(" · ")}</p>
              )}
            </div>
          </Card>
          <Notice icon={Sparkles} title="Used by the AI">
            Your name, type, location, voice, audience and USP are sent with every AI request so results sound like you.
          </Notice>
          {loadError ? (
            <Notice icon={AlertTriangle} title="Couldn't load your saved profile" tone="warning">{loadError}</Notice>
          ) : live ? (
            <Notice icon={Info} title="Saved to your account">Your profile is stored securely in your MarketAI account.</Notice>
          ) : (
            <Notice icon={Info} title="Saved in this browser" tone="warning">
              Demo mode: your profile is stored on this device only.
            </Notice>
          )}
        </div>
      </div>
    </form>
  );
}
