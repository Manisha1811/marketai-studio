"use client";

import { useState } from "react";
import { AlertTriangle, CalendarPlus, Check, Copy, RefreshCw, Sparkles, type LucideIcon } from "lucide-react";
import { askAssistant } from "@/lib/ai/client";
import type { AssistantMode } from "@/lib/ai/prompts";
import { useBusiness } from "@/lib/business/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { RichText } from "./rich-text";
import { saveAIDraft, titleFromAI } from "@/lib/data/posts";
import type { Platform } from "@/lib/mock-data";

/**
 * Shared "generate with AI" logic for Content Studio and Video Studio.
 * Returns the state + a ready-made result panel.
 */
export function useGenerator(mode: AssistantMode) {
  const biz = useBusiness();
  const [result, setResult] = useState<{ text: string; demo: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastPrompt, setLastPrompt] = useState("");

  const generate = async (prompt: string) => {
    setLastPrompt(prompt);
    setLoading(true);
    setError(null);
    try {
      const { reply, demo } = await askAssistant({ messages: [{ role: "user", content: prompt }], mode, business: biz.live ? undefined : biz.profile });
      setResult({ text: reply, demo });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return { result, error, loading, generate, regenerate: () => lastPrompt && generate(lastPrompt) };
}

export function GeneratorResult({
  state,
  emptyIcon,
  emptyTitle,
  emptyText,
  platform,
}: {
  platform?: Platform;
  state: ReturnType<typeof useGenerator>;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyText: string;
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const { result, error, loading } = state;

  const saveDraft = async (text: string) => {
    setSaving(true);
    try {
      const r = await saveAIDraft({ title: titleFromAI(text, "AI content"), content: text, platform });
      if (r.live) toast("Saved for approval", { description: "Find it in Pending approvals on your dashboard, and in the Calendar." });
      else toast("Not saved — demo mode", { description: "Connect Supabase to save drafts to your calendar.", tone: "info" });
    } catch (e) {
      toast("Couldn't save the draft", { description: (e as Error).message, tone: "info" });
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <Card className="p-6" aria-busy="true">
        <div className="mb-5 flex items-center gap-2 text-sm text-brand-300">
          <Sparkles className="size-4 animate-pulse" aria-hidden /> MarketAI is writing…
        </div>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-11/12" />
        <Skeleton className="mt-2 h-4 w-4/5" />
        <Skeleton className="mt-6 h-5 w-1/2" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-3/4" />
      </Card>
    );

  if (error)
    return (
      <Card className="p-6">
        <div className="flex items-start gap-3 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-medium">Generation failed</p>
            <p className="mt-1 text-rose-200/80">{error}</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={state.regenerate}>
              <RefreshCw className="size-3.5" /> Try again
            </Button>
          </div>
        </div>
      </Card>
    );

  if (!result) return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyText} className="h-full min-h-80" />;

  return (
    <Card className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-5 py-3">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Sparkles className="size-4 text-brand-300" aria-hidden /> Result
          {result.demo && <Badge tone="warning">Demo reply · not real AI yet</Badge>}
        </div>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(result.text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              } catch {
                toast("Couldn't copy", { tone: "info" });
              }
            }}
          >
            {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </Button>
          <Button size="sm" variant="ghost" onClick={state.regenerate}>
            <RefreshCw className="size-3.5" /> Regenerate
          </Button>
          <Button size="sm" variant="secondary" loading={saving} onClick={() => saveDraft(result.text)}>
            {!saving && <CalendarPlus className="size-3.5" />} Save draft
          </Button>
        </div>
      </div>
      <div className="p-5">
        <RichText text={result.text} />
      </div>
    </Card>
  );
}
