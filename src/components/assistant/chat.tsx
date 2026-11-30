"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertTriangle, Bot, CalendarPlus, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { askAssistant, type ChatMessage } from "@/lib/ai/client";
import { useBusiness } from "@/lib/business/store";
import { PromptBox } from "./prompt-box";
import { RichText } from "./rich-text";
import { Badge } from "@/components/ui/badge";
import { saveAIDraft, titleFromAI } from "@/lib/data/posts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const uid = () => Math.random().toString(36).slice(2);

export function AssistantChat() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const biz = useBusiness();
  const businessName = biz.profile.business.name;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const startedFromQuery = useRef(false);

  const send = async (prompt: string, history = messages) => {
    const userMsg: ChatMessage = { id: uid(), role: "user", content: prompt };
    const next = [...history.filter((m) => !m.error), userMsg];
    setMessages(next);
    setLoading(true);
    try {
      const { reply, demo } = await askAssistant({
        messages: next.map(({ role, content }) => ({ role, content })),
        business: biz.live ? undefined : biz.profile,
      });
      setMessages((m) => [...m, { id: uid(), role: "assistant", content: reply, demo }]);
    } catch (err) {
      setMessages((m) => [...m, { id: uid(), role: "assistant", content: (err as Error).message, error: true }]);
    } finally {
      setLoading(false);
    }
  };

  // If we arrived from the dashboard prompt box (?q=...), send it automatically once.
  useEffect(() => {
    const q = params.get("q");
    if (q && !startedFromQuery.current) {
      startedFromQuery.current = true;
      router.replace("/assistant");
      send(q, []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const copy = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(m.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast("Couldn't copy", { description: "Your browser blocked clipboard access.", tone: "info" });
    }
  };

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    const idx = messages.lastIndexOf(lastUser);
    send(lastUser.content, messages.slice(0, idx));
  };

  const empty = messages.length === 0;

  return (
    <div className="flex min-h-[calc(100dvh-13rem)] flex-col">
      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center animate-fade-up">
          <div className="relative mb-6">
            <div className="absolute inset-0 rounded-3xl bg-brand-500/40 blur-2xl animate-pulse-glow" />
            <div className="relative grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500">
              <Bot className="size-8 text-white" aria-hidden />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            What should we <span className="text-gradient">promote today?</span>
          </h2>
          <p className="mt-2 max-w-lg text-slate-400">
            I already know {businessName ? <span className="text-slate-200">{businessName}</span> : "your business"} from your Business Profile — no need to repeat yourself. Ask for posts, reels, campaigns or a full weekly plan.
          </p>
          <div className="mt-8 w-full max-w-3xl text-left">
            <PromptBox onSubmit={(p) => send(p)} disabled={loading} autoFocus />
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-6 pb-6" aria-live="polite">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end animate-fade-up">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-brand-600 to-brand-700 px-4 py-3 text-sm text-white shadow-lg shadow-brand-900/30">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={m.id} className="flex gap-3 animate-fade-up">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500">
                    <Sparkles className="size-4 text-white" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={`glass rounded-2xl rounded-tl-md p-4 sm:p-5 ${m.error ? "border-rose-400/30" : ""}`}>
                      {m.error ? (
                        <div className="flex items-start gap-2 text-sm text-rose-200">
                          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {m.content}
                        </div>
                      ) : (
                        <RichText text={m.content} />
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {m.error ? (
                        <Button size="sm" variant="ghost" onClick={retry}>
                          <RotateCcw className="size-3.5" /> Try again
                        </Button>
                      ) : (
                        <>
                          {m.demo && <Badge tone="warning">Demo reply · not real AI yet</Badge>}
                          <Button size="sm" variant="ghost" onClick={() => copy(m)}>
                            {copied === m.id ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                            {copied === m.id ? "Copied" : "Copy"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={async () => {
                              try {
                                const r = await saveAIDraft({ title: titleFromAI(m.content, "AI Assistant idea"), content: m.content });
                                if (r.live) toast("Saved for approval", { description: "Find it in Pending approvals and in your Calendar." });
                                else toast("Not saved — demo mode", { description: "Connect Supabase to save drafts to your calendar.", tone: "info" });
                              } catch (e) {
                                toast("Couldn't save", { description: (e as Error).message, tone: "info" });
                              }
                            }}
                          >
                            <CalendarPlus className="size-3.5" /> Save to calendar
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ),
            )}
            {loading && (
              <div className="flex gap-3" role="status">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500">
                  <Sparkles className="size-4 animate-pulse text-white" aria-hidden />
                </span>
                <div className="glass flex items-center gap-2 rounded-2xl rounded-tl-md px-4 py-3 text-sm text-slate-400">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-1.5 animate-bounce rounded-full bg-brand-300" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                  MarketAI is thinking…
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="sticky bottom-0 -mx-4 bg-gradient-to-t from-navy-950 via-navy-950/95 to-transparent px-4 pb-2 pt-6 sm:-mx-6 sm:px-6">
            <div className="mb-2 flex justify-end">
              <Button size="sm" variant="ghost" onClick={() => setMessages([])} disabled={loading}>
                <RotateCcw className="size-3.5" /> New chat
              </Button>
            </div>
            <PromptBox onSubmit={(p) => send(p)} disabled={loading} compact showSuggestions={false} />
          </div>
        </>
      )}
    </div>
  );
}
