"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Sparkles, Wand2 } from "lucide-react";
import { suggestedActions } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

/**
 * The large "Tell MarketAI what you want to promote…" box.
 * - On the dashboard (no onSubmit): sends the user to /assistant?q=…
 * - On the assistant page: calls onSubmit directly.
 */
export function PromptBox({
  onSubmit,
  disabled,
  compact,
  showSuggestions = true,
  autoFocus,
}: {
  onSubmit?: (prompt: string) => void;
  disabled?: boolean;
  compact?: boolean;
  showSuggestions?: boolean;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");

  const submit = (text: string) => {
    const prompt = text.trim();
    if (!prompt || disabled) return;
    setValue("");
    if (onSubmit) onSubmit(prompt);
    else router.push(`/assistant?q=${encodeURIComponent(prompt)}`);
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className="group relative rounded-2xl gradient-border bg-navy-900/80 shadow-2xl shadow-brand-900/20 transition focus-within:shadow-brand-600/20"
      >
        <div className="flex items-start gap-3 p-3 sm:p-4">
          <span className="mt-1 hidden size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 sm:grid">
            <Sparkles className="size-5 text-white" aria-hidden />
          </span>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(value);
              }
            }}
            rows={compact ? 1 : 3}
            autoFocus={autoFocus}
            aria-label="Tell MarketAI what you want to promote"
            placeholder="Tell MarketAI what you want to promote…"
            className="min-h-11 flex-1 resize-none bg-transparent py-2 text-base text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!value.trim() || disabled}
            aria-label="Send to MarketAI"
            className="mt-1 grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-brand-600 to-accent-500 text-white shadow-lg shadow-brand-600/30 transition hover:brightness-110 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
        {!compact && (
          <div className="flex items-center justify-between border-t border-white/5 px-4 py-2 text-xs text-slate-500">
            <span>Press Enter to send · Shift + Enter for a new line</span>
            <span className="hidden sm:inline">Uses your Brand Profile automatically</span>
          </div>
        )}
      </form>

      {showSuggestions && (
        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
          {suggestedActions.map((s) => (
            <button
              key={s.label}
              type="button"
              disabled={disabled}
              onClick={() => submit(s.prompt)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-sm text-slate-300 transition cursor-pointer",
                "hover:border-brand-400/50 hover:bg-brand-500/10 hover:text-white disabled:opacity-50",
              )}
            >
              <Wand2 className="size-3.5 text-brand-300" aria-hidden />
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
