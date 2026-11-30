import { NextResponse } from "next/server";
import { generateWithClaude, isAnthropicConfigured, type ChatTurn } from "@/lib/ai/anthropic";
import { demoReply } from "@/lib/ai/demo-responses";
import type { AssistantMode, BrandContext } from "@/lib/ai/prompts";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getServerUserId } from "@/lib/supabase/server";

/**
 * POST /api/assistant
 * Body: { messages: ChatTurn[], mode?: "chat" | "content" | "reel", brand?: BrandContext }
 * Returns: { reply: string, demo: boolean }
 */
export async function POST(req: Request) {
  let body: { messages?: ChatTurn[]; mode?: AssistantMode; brand?: BrandContext };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = (body.messages ?? []).filter(
    (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim(),
  );
  const last = messages.at(-1);
  if (!last || last.role !== "user") {
    return NextResponse.json({ error: "Please send a message to MarketAI." }, { status: 400 });
  }

  const mode: AssistantMode = body.mode ?? "chat";

  // When accounts are switched on, only logged-in users may use the AI
  // (stops strangers from spending your Anthropic credits).
  if (isSupabaseConfigured && !(await getServerUserId())) {
    return NextResponse.json({ error: "Please log in to use MarketAI." }, { status: 401 });
  }

  // DEMO MODE: no API key configured yet.
  if (!isAnthropicConfigured) {
    await new Promise((r) => setTimeout(r, 900)); // feel like a real request
    return NextResponse.json({ reply: demoReply(last.content, mode, body.brand), demo: true });
  }

  // LIVE MODE: real Claude response.
  try {
    const reply = await generateWithClaude({ messages, mode, brand: body.brand });
    return NextResponse.json({ reply, demo: false });
  } catch (error) {
    console.error("[assistant] Anthropic request failed:", error);
    return NextResponse.json(
      { error: "The AI service is temporarily unavailable. Please try again in a moment." },
      { status: 502 },
    );
  }
}
