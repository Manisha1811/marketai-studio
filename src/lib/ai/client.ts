"use client";

import type { AssistantMode } from "./prompts";
import type { BusinessProfile } from "@/lib/business/types";

export type ChatMessage = { id: string; role: "user" | "assistant"; content: string; demo?: boolean; error?: boolean };

/** Browser-side helper that calls our own /api/assistant route (never Anthropic directly). */
export async function askAssistant(opts: {
  messages: { role: "user" | "assistant"; content: string }[];
  mode?: AssistantMode;
  /** Demo mode only — in live mode the server loads the saved profile itself. */
  business?: BusinessProfile;
}): Promise<{ reply: string; demo: boolean }> {
  const res = await fetch("/api/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}

export const suggestedActions = [
  { label: "Create Instagram posts", prompt: "Create 3 Instagram posts to promote our signature dishes this week." },
  { label: "Plan my weekly marketing", prompt: "Plan my marketing for next week across Instagram, Facebook and TikTok." },
  { label: "Promote my restaurant", prompt: "Give me a strategy to promote my restaurant and get more weekday bookings." },
  { label: "Create a hotel campaign", prompt: "Create a hotel campaign to increase direct weekend bookings." },
  { label: "Generate a cinematic Reel", prompt: "Generate a cinematic Reel concept for our most popular dish." },
  { label: "Create festival promotions", prompt: "Create festival promotions for Christmas and New Year." },
] as const;
