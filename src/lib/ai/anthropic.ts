import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt, type AssistantMode, type BrandContext } from "./prompts";

/**
 * ANTHROPIC (CLAUDE) — SERVER-SIDE ONLY
 *
 * This file only ever runs on the server, so your API key is never sent to the browser.
 * If ANTHROPIC_API_KEY is not set, the app automatically uses demo replies
 * (see `demo-responses.ts`) so every screen still works.
 */

export const AI_MODEL = "claude-opus-5-5";

export const isAnthropicConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

let client: Anthropic | null = null;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  return client;
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function generateWithClaude(opts: {
  messages: ChatTurn[];
  mode: AssistantMode;
  brand?: BrandContext;
}) {
  const response = await getClient().beta.messages.create({
    model: AI_MODEL,
    max_tokens: 16000,
    // If a safety check declines a request, the API retries on a suitable fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium" },
    system: buildSystemPrompt(opts.mode, opts.brand),
    messages: opts.messages,
  });

  if (response.stop_reason === "refusal") {
    return "I can't help with that request. Try rephrasing it as a marketing task for your business.";
  }

  return response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
}
