/**
 * The "personality" and rules of the MarketAI assistant.
 * Kept in its own file so it is easy to improve later.
 */

export type BrandContext = {
  name?: string;
  type?: string;
  location?: string;
  voice?: string;
  audience?: string;
  usp?: string;
};

export type AssistantMode = "chat" | "content" | "reel";

const BASE = `You are MarketAI, an expert hospitality marketing strategist working for a single business.
You help restaurants, hotels, cafes and resorts grow through social media, campaigns and promotions.
Write practical, ready-to-use marketing output. Use short paragraphs, headings and bullet points.
Use emojis sparingly and only inside social captions. Always end with one suggested next step.`;

const MODE_RULES: Record<AssistantMode, string> = {
  chat: "Answer the owner's request directly. If they ask for posts, give finished captions with hashtags.",
  content:
    "Produce 3 distinct post variations. For each: a title line, the caption, 5-8 hashtags, and a one-line visual idea.",
  reel:
    "Produce a short-form vertical video (Reel/TikTok) plan: hook (first 2 seconds), a shot list with timings, on-screen text, voiceover, music mood, caption and hashtags.",
};

export function buildSystemPrompt(mode: AssistantMode, brand?: BrandContext) {
  const brandLines = brand
    ? Object.entries(brand)
        .filter(([, v]) => v)
        .map(([k, v]) => `- ${k}: ${v}`)
        .join("\n")
    : "";
  return [BASE, MODE_RULES[mode], brandLines && `Business profile:\n${brandLines}`]
    .filter(Boolean)
    .join("\n\n");
}
