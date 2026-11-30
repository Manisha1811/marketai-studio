"use client";

import { useState } from "react";
import { PenSquare, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label, PillGroup, Select, Textarea } from "@/components/ui/input";
import { AIModeBadge } from "@/components/assistant/integration-status";
import { GeneratorResult, useGenerator } from "@/components/assistant/generator";

const platforms = ["Instagram", "Facebook", "TikTok", "Google Business", "WhatsApp"] as const;
const formats = ["Post", "Carousel", "Story", "Ad copy", "Offer"] as const;
const tones = ["Warm & welcoming", "Luxury & elegant", "Fun & playful", "Professional"] as const;
const ideas = [
  "Our new weekend brunch menu with bottomless mimosas",
  "Happy hour 5–7pm: 2-for-1 cocktails on the rooftop",
  "Spa day package for hotel guests this winter",
  "Our coffee beans now come from a local roaster",
];

export default function ContentStudioPage() {
  const [platform, setPlatform] = useState<(typeof platforms)[number]>("Instagram");
  const [format, setFormat] = useState<(typeof formats)[number]>("Post");
  const [tone, setTone] = useState<(typeof tones)[number]>("Warm & welcoming");
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("Get more bookings");
  const gen = useGenerator("content");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    gen.generate(`Create a ${platform} ${format.toLowerCase()} about: ${topic}. Tone: ${tone}. Goal: ${goal}.`);
  };

  return (
    <>
      <PageHeader
        title="Content Studio"
        description="Generate captions, posts and ad copy that sound like your brand."
        badge={<AIModeBadge />}
      />
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <Card className="h-fit p-5 lg:sticky lg:top-24">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <Label>Platform</Label>
              <PillGroup label="Platform" options={platforms} value={platform} onChange={setPlatform} />
            </div>
            <div>
              <Label>Format</Label>
              <PillGroup label="Format" options={formats} value={format} onChange={setFormat} />
            </div>
            <div>
              <Label htmlFor="topic" hint="Required">What do you want to promote?</Label>
              <Textarea id="topic" rows={4} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Our new truffle pasta, available from Friday" />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ideas.map((i) => (
                  <button key={i} type="button" onClick={() => setTopic(i)} className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer">
                    {i.length > 34 ? i.slice(0, 34) + "…" : i}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <Label htmlFor="tone">Tone of voice</Label>
                <Select id="tone" value={tone} onChange={(e) => setTone(e.target.value as typeof tone)}>
                  {tones.map((t) => <option key={t}>{t}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="goal">Goal</Label>
                <Select id="goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
                  {["Get more bookings", "Grow followers", "Promote an offer", "Announce news", "Collect reviews"].map((g) => <option key={g}>{g}</option>)}
                </Select>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" loading={gen.loading} disabled={!topic.trim()}>
              {!gen.loading && <Sparkles className="size-4" />} Generate 3 variations
            </Button>
          </form>
        </Card>

        <GeneratorResult
          state={gen}
          platform={platform === "Google Business" ? "Google" : platform}
          emptyIcon={PenSquare}
          emptyTitle="Your content will appear here"
          emptyText="Choose a platform, describe what you want to promote and press Generate. Try one of the quick ideas to start."
        />
      </div>
    </>
  );
}
