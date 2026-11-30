import { NextResponse } from "next/server";
import { generateWithClaude, isAnthropicConfigured, type ChatTurn } from "@/lib/ai/anthropic";
import { demoReply } from "@/lib/ai/demo-responses";
import type { AssistantMode } from "@/lib/ai/prompts";
import { businessBriefing } from "@/lib/business/context";
import { loadProfile } from "@/lib/business/repo";
import type { BusinessProfile } from "@/lib/business/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * POST /api/assistant
 * Body: { messages: ChatTurn[], mode?: "chat" | "content" | "reel", business?: BusinessProfile (demo mode only) }
 * Returns: { reply: string, demo: boolean }
 *
 * AI MEMORY: in live mode the business profile is loaded here, on the server,
 * from Supabase for the logged-in user — so it is always the latest version
 * and the browser can't swap in someone else's business.
 */
export async function POST(req: Request) {
  let body: { messages?: ChatTurn[]; mode?: AssistantMode; business?: BusinessProfile };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-30) // keep requests a sensible size
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
  const last = messages.at(-1);
  if (!last || last.role !== "user") {
    return NextResponse.json({ error: "Please send a message to MarketAI." }, { status: 400 });
  }

  const mode: AssistantMode = body.mode === "content" || body.mode === "reel" ? body.mode : "chat";

  let profile: BusinessProfile | null = null;
  if (isSupabaseConfigured) {
    // Only logged-in users may use the AI (stops strangers spending your Anthropic credits).
    const sb = await createSupabaseServer();
    const { data } = (await sb?.auth.getClaims()) ?? { data: null };
    if (!sb || !data?.claims?.sub) {
      return NextResponse.json({ error: "Please log in to use MarketAI." }, { status: 401 });
    }
    try {
      profile = (await loadProfile(sb)).profile;
    } catch (e) {
      console.error("[assistant] couldn't load business profile:", e);
      // Carry on without memory rather than failing the request.
    }
  } else {
    profile = body.business ?? null; // demo mode: profile kept in the browser
  }

  const briefing = businessBriefing(profile);

  // DEMO MODE: no Anthropic key yet.
  if (!isAnthropicConfigured) {
    await new Promise((r) => setTimeout(r, 900));
    return NextResponse.json({ reply: demoReply(last.content, mode, profile), demo: true });
  }

  // LIVE MODE: real Claude response, with the business briefing in the system prompt.
  try {
    const reply = await generateWithClaude({ messages, mode, briefing });
    return NextResponse.json({ reply, demo: false });
  } catch (error) {
    console.error("[assistant] Anthropic request failed:", error);
    return NextResponse.json(
      { error: "The AI service is temporarily unavailable. Please try again in a moment." },
      { status: 502 },
    );
  }
}
