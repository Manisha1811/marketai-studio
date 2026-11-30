"use client";

import { useState } from "react";
import { Download, LayoutTemplate, Palette, RectangleHorizontal, Smartphone, Square } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, PillGroup } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useBusiness } from "@/lib/business/store";
import { cn } from "@/lib/utils";

const templates = [
  { id: "offer", name: "Special offer", bg: "from-brand-700 via-brand-600 to-pink-500", emoji: "🔥", headline: "2-for-1 Cocktails", sub: "Every Friday · 5–7 PM" },
  { id: "menu", name: "New menu", bg: "from-amber-600 via-orange-600 to-rose-700", emoji: "🍽️", headline: "Our Winter Menu", sub: "Now serving · Book your table" },
  { id: "event", name: "Event", bg: "from-indigo-800 via-blue-700 to-cyan-500", emoji: "🎷", headline: "Live Jazz Night", sub: "Saturday · 8 PM · Free entry" },
  { id: "stay", name: "Hotel stay", bg: "from-teal-700 via-cyan-700 to-sky-500", emoji: "🌴", headline: "Escape for 2 Nights", sub: "Sunset dinner included" },
  { id: "review", name: "Review", bg: "from-slate-800 via-navy-700 to-brand-700", emoji: "⭐", headline: "“Best brunch in town!”", sub: "— Sofia, Google review" },
  { id: "festive", name: "Festival", bg: "from-red-700 via-rose-600 to-amber-500", emoji: "🎄", headline: "Christmas Eve Feast", sub: "7 courses · Limited seats" },
] as const;

const sizes = { "Square 1:1": "aspect-square", "Story 9:16": "aspect-[9/16]", "Landscape 16:9": "aspect-video" } as const;
type SizeKey = keyof typeof sizes;
const sizeIcons = { "Square 1:1": Square, "Story 9:16": Smartphone, "Landscape 16:9": RectangleHorizontal };

export default function DesignStudioPage() {
  const toast = useToast();
  const { profile } = useBusiness();
  const brand = { name: profile.business.name };
  const [tplId, setTplId] = useState<string>(templates[0].id);
  const tpl = templates.find((t) => t.id === tplId)!;
  const [headline, setHeadline] = useState<string>(tpl.headline);
  const [sub, setSub] = useState<string>(tpl.sub);
  const [cta, setCta] = useState("Book now");
  const [size, setSize] = useState<SizeKey>("Square 1:1");

  const choose = (id: string) => {
    const t = templates.find((x) => x.id === id)!;
    setTplId(id);
    setHeadline(t.headline);
    setSub(t.sub);
  };

  return (
    <>
      <PageHeader
        title="Design Studio"
        description="Create on-brand graphics in seconds. Pick a template, edit the text and see it update live."
        badge={<Badge tone="brand">Live preview</Badge>}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Templates" description="Choose a starting point" />
            <CardBody className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => choose(t.id)}
                  aria-pressed={tplId === t.id}
                  className={cn(
                    "group overflow-hidden rounded-xl border text-left transition cursor-pointer",
                    tplId === t.id ? "border-brand-400 ring-2 ring-brand-500/30" : "border-white/10 hover:border-white/25",
                  )}
                >
                  <div className={cn("grid aspect-[4/3] place-items-center bg-gradient-to-br text-4xl transition group-hover:scale-105", t.bg)}>{t.emoji}</div>
                  <p className="px-3 py-2 text-sm text-slate-300">{t.name}</p>
                </button>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Edit content" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="headline">Headline</Label>
                <Input id="headline" value={headline} maxLength={40} onChange={(e) => setHeadline(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="sub">Subtitle</Label>
                <Input id="sub" value={sub} maxLength={50} onChange={(e) => setSub(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="cta">Button text</Label>
                <Input id="cta" value={cta} maxLength={20} onChange={(e) => setCta(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Label>Size</Label>
                <PillGroup label="Size" options={Object.keys(sizes) as SizeKey[]} value={size} onChange={setSize} />
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="xl:sticky xl:top-24 xl:h-fit">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-medium text-white">
                <LayoutTemplate className="size-4 text-brand-300" /> Preview
              </p>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                {(() => {
                  const I = sizeIcons[size];
                  return <I className="size-3.5" />;
                })()}
                {size}
              </span>
            </div>
            <div className={cn("mx-auto w-full overflow-hidden rounded-xl shadow-2xl transition-all", size === "Story 9:16" ? "max-w-[240px]" : "max-w-sm")}>
              <div className={cn("relative flex flex-col items-center justify-center bg-gradient-to-br p-6 text-center", tpl.bg, sizes[size])}>
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_50%)]" />
                <span className="relative text-5xl drop-shadow-lg">{tpl.emoji}</span>
                <h3 className="relative mt-3 text-2xl font-extrabold leading-tight text-white drop-shadow sm:text-3xl">{headline || "Your headline"}</h3>
                <p className="relative mt-2 text-sm text-white/85">{sub}</p>
                {cta && <span className="relative mt-4 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-navy-900">{cta}</span>}
                <span className="absolute bottom-3 text-[10px] font-semibold uppercase tracking-widest text-white/70">{brand.name}</span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => toast("Design saved to Media Library (demo)", { tone: "info", description: "Real file saving arrives with Supabase Storage." })}>
                <Palette className="size-4" /> Save
              </Button>
              <Button onClick={() => toast("Export coming soon", { tone: "info", description: "PNG/JPG export will be added in the design step." })}>
                <Download className="size-4" /> Export
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
