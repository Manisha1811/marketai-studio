"use client";

import { useState } from "react";
import { Clapperboard, Film, Music2, Sparkles, Timer, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label, PillGroup, Select, Textarea } from "@/components/ui/input";
import { Notice } from "@/components/ui/feedback";
import { AIModeBadge } from "@/components/assistant/integration-status";
import { GeneratorResult, useGenerator } from "@/components/assistant/generator";
import { useToast } from "@/components/ui/toast";

const styles = ["Cinematic", "Behind the scenes", "Trending / fun", "Luxury tour", "Recipe / how-to"] as const;
const lengths = ["7s", "15s", "30s", "60s"] as const;

const templates = [
  { name: "Signature dish reveal", style: "Cinematic", emoji: "🍝", gradient: "from-amber-500/50 to-rose-600/50", subject: "Slow-motion reveal of our signature dish" },
  { name: "Room tour", style: "Luxury tour", emoji: "🛏️", gradient: "from-sky-500/50 to-indigo-700/50", subject: "A cinematic tour of our best suite at sunrise" },
  { name: "Barista at work", style: "Behind the scenes", emoji: "☕", gradient: "from-yellow-700/50 to-orange-900/60", subject: "Our barista making latte art at morning rush" },
  { name: "Pool day vibes", style: "Trending / fun", emoji: "🏝️", gradient: "from-cyan-400/50 to-blue-700/50", subject: "A fun day at our resort pool, trending audio style" },
] as const;

export default function VideoStudioPage() {
  const toast = useToast();
  const [style, setStyle] = useState<(typeof styles)[number]>("Cinematic");
  const [length, setLength] = useState<(typeof lengths)[number]>("15s");
  const [subject, setSubject] = useState("");
  const [platform, setPlatform] = useState("Instagram Reels");
  const gen = useGenerator("reel");

  const run = (s = subject, st: string = style) => {
    if (!s.trim()) return;
    gen.generate(`Create a ${length} ${st} ${platform} video about: ${s}.`);
  };

  return (
    <>
      <PageHeader
        title="Video Studio"
        description="Reel Studio — plan scroll-stopping Reels and TikToks with AI: hook, shot list, text, music and caption."
        badge={<AIModeBadge />}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {templates.map((t) => (
          <button
            key={t.name}
            onClick={() => {
              setSubject(t.subject);
              setStyle(t.style);
              run(t.subject, t.style);
            }}
            disabled={gen.loading}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 text-left transition hover:-translate-y-1 hover:border-white/25 cursor-pointer disabled:opacity-60 sm:aspect-[3/4]"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${t.gradient}`} />
            <div className="absolute inset-0 grid place-items-center text-6xl transition group-hover:scale-110">{t.emoji}</div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/95 to-transparent p-3 pt-10">
              <p className="text-sm font-semibold text-white">{t.name}</p>
              <p className="text-xs text-slate-400">{t.style} · Use template</p>
            </div>
            <span className="absolute right-2 top-2 rounded-md bg-navy-950/70 px-1.5 py-0.5 text-[10px] text-white">Reel</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run();
              }}
              className="space-y-5"
            >
              <div>
                <Label htmlFor="subject" hint="Required">What is the video about?</Label>
                <Textarea id="subject" rows={3} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Chef preparing our famous seafood rice" />
              </div>
              <div>
                <Label>Style</Label>
                <PillGroup label="Style" options={styles} value={style} onChange={setStyle} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Length</Label>
                  <PillGroup label="Length" options={lengths} value={length} onChange={setLength} />
                </div>
                <div>
                  <Label htmlFor="vplatform">Platform</Label>
                  <Select id="vplatform" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                    {["Instagram Reels", "TikTok", "YouTube Shorts", "Facebook Reels"].map((p) => <option key={p}>{p}</option>)}
                  </Select>
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={gen.loading} disabled={!subject.trim()}>
                {!gen.loading && <Wand2 className="size-4" />} Generate Reel plan
              </Button>
            </form>
          </Card>

          <Card>
            <CardHeader title={<span className="flex items-center gap-2">Auto video editing <Badge tone="warning">Coming soon</Badge></span>} />
            <CardBody className="space-y-3 text-sm text-slate-400">
              <p className="flex items-center gap-2"><Film className="size-4 text-brand-300" /> Auto-cut your clips to the shot list</p>
              <p className="flex items-center gap-2"><Music2 className="size-4 text-brand-300" /> Royalty-free trending music</p>
              <p className="flex items-center gap-2"><Timer className="size-4 text-brand-300" /> Captions & subtitles burned in</p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => toast("You're on the list!", { description: "We'll notify you when AI video editing launches." })}
              >
                <Sparkles className="size-3.5" /> Notify me
              </Button>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Notice icon={Clapperboard} title="How it works today">
            MarketAI writes the full Reel plan (hook, shots, on-screen text, music and caption). You film the clips on your phone — video rendering will be added in a later stage.
          </Notice>
          <GeneratorResult
            state={gen}
            platform={platform === "TikTok" ? "TikTok" : platform === "Facebook Reels" ? "Facebook" : "Instagram"}
            emptyIcon={Clapperboard}
            emptyTitle="No Reel planned yet"
            emptyText="Pick a template above or describe your video, then press Generate Reel plan."
          />
        </div>
      </div>
    </>
  );
}
