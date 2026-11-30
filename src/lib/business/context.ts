import type { BusinessProfile } from "./types";

/**
 * AI MEMORY
 * Turns the saved business profile into a short briefing that is added to
 * every AI request, so owners never have to repeat who they are.
 * Only business information is included — never customer data, emails or passwords.
 */
export function businessBriefing(p: BusinessProfile | null | undefined): string {
  if (!p || !p.business.name) return "";
  const b = p.business;
  const audiences = [...p.audiences.selected, ...p.audiences.custom];
  const lines = [
    `Business name: ${b.name}`,
    b.category && `Business type: ${b.category}`,
    b.location && `Location: ${b.location}`,
    b.description && `About the business: ${b.description}`,
    b.website && `Website: ${b.website}`,
    p.brand.personality && `Brand personality: ${p.brand.personality}`,
    p.brand.writingStyle && `Writing style: ${p.brand.writingStyle}`,
    audiences.length > 0 && `Target customers: ${audiences.join(", ")}`,
    p.goals.length > 0 && `Marketing goals: ${p.goals.join("; ")}`,
    `Write content in: ${p.ai.language}`,
    `Marketing tone: ${p.ai.tone}`,
    p.ai.contentTypes.length > 0 && `Preferred content: ${p.ai.contentTypes.join(", ")}`,
    p.ai.frequency && `Posting frequency: ${p.ai.frequency}`,
    p.ai.platforms.length > 0 && `Main platforms: ${p.ai.platforms.join(", ")}`,
  ].filter(Boolean);
  return lines.map((l) => `- ${l}`).join("\n");
}
