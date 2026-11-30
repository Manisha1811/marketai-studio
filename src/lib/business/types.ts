/**
 * The Smart Business Profile: everything MarketAI knows about a business.
 * Used by onboarding, the Business Profile settings page and the AI.
 */

export const CATEGORIES = ["Restaurant", "Cafe", "Hotel", "Resort", "Bakery", "Cloud Kitchen", "Other Hospitality Business"] as const;
export type Category = (typeof CATEGORIES)[number];

export const PERSONALITIES = ["Luxury", "Elegant", "Friendly", "Modern", "Traditional", "Premium", "Casual"] as const;
export type Personality = (typeof PERSONALITIES)[number];

export const WRITING_STYLES = ["Short & punchy", "Warm storytelling", "Clear & informative", "Fun with emojis"] as const;

export const AUDIENCES = ["Families", "Couples", "Tourists", "Business travellers", "Students", "Local customers", "Luxury travellers", "International visitors"] as const;

export const GOALS = [
  "Increase restaurant reservations",
  "Increase hotel bookings",
  "Promote special offers",
  "Increase social media followers",
  "Improve brand awareness",
  "Attract new customers",
  "Promote new products",
  "Increase website visits",
] as const;

export const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", host: "instagram.com", example: "https://instagram.com/yourbusiness" },
  { id: "facebook", label: "Facebook", host: "facebook.com", example: "https://facebook.com/yourbusiness" },
  { id: "linkedin", label: "LinkedIn", host: "linkedin.com", example: "https://linkedin.com/company/yourbusiness" },
  { id: "youtube", label: "YouTube", host: "youtube.com", example: "https://youtube.com/@yourbusiness" },
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]["id"];
export type SocialStatus = "url_saved" | "connected";

export const LANGUAGES = ["English", "Hindi", "Hinglish (Hindi + English)", "Portuguese", "Spanish", "French", "Arabic"] as const;
export const TONES = ["Soft & subtle", "Balanced", "Strong call-to-action"] as const;
export const CONTENT_TYPES = ["Food & drink photos", "Rooms & spaces", "Behind the scenes", "Offers & discounts", "Customer reviews", "Events & festivals", "Tips & stories"] as const;
export const FREQUENCIES = ["2 posts a week", "3 posts a week", "5 posts a week", "Daily"] as const;
export const AI_PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "YouTube", "WhatsApp", "Google Business"] as const;

export type BusinessProfile = {
  business: { name: string; category: Category | ""; location: string; website: string; description: string };
  brand: {
    logoPath: string | null;
    logoUrl: string | null; // short-lived display link (never saved)
    primaryColor: string;
    secondaryColor: string;
    personality: Personality | "";
    writingStyle: string;
  };
  audiences: { selected: string[]; custom: string[] };
  goals: string[];
  socials: Partial<Record<SocialPlatform, { url: string; status: SocialStatus }>>;
  ai: { language: string; tone: string; contentTypes: string[]; frequency: string; platforms: string[] };
};

export type Section = "business" | "brand" | "audiences" | "goals" | "socials" | "ai";

export type OnboardingState = {
  currentStep: number; // 1..6
  completedSteps: number[];
  completed: boolean;
  draft: Partial<BusinessProfile> | null;
};

export const defaultAI: BusinessProfile["ai"] = {
  language: "English",
  tone: "Balanced",
  contentTypes: [],
  frequency: "3 posts a week",
  platforms: ["Instagram", "Facebook"],
};

export function emptyProfile(): BusinessProfile {
  return {
    business: { name: "", category: "", location: "", website: "", description: "" },
    brand: { logoPath: null, logoUrl: null, primaryColor: "#8b5cf6", secondaryColor: "#f59e0b", personality: "", writingStyle: "" },
    audiences: { selected: [], custom: [] },
    goals: [],
    socials: {},
    ai: { ...defaultAI, platforms: [...defaultAI.platforms] },
  };
}

/** Sample business used in demo mode (no Supabase). */
export const demoProfile: BusinessProfile = {
  business: {
    name: "The Golden Spoon",
    category: "Restaurant",
    location: "Lisbon, Portugal",
    website: "https://goldenspoon.example",
    description: "Seasonal Portuguese dishes with a modern twist and a rooftop view.",
  },
  brand: { logoPath: null, logoUrl: null, primaryColor: "#8b5cf6", secondaryColor: "#f59e0b", personality: "Friendly", writingStyle: "Warm storytelling" },
  audiences: { selected: ["Couples", "Tourists", "Local customers"], custom: [] },
  goals: ["Increase restaurant reservations", "Promote special offers"],
  socials: { instagram: { url: "https://instagram.com/thegoldenspoon", status: "url_saved" } },
  ai: { language: "English", tone: "Balanced", contentTypes: ["Food & drink photos", "Offers & discounts"], frequency: "3 posts a week", platforms: ["Instagram", "Facebook"] },
};

/** How complete the profile is (0–100) and what's missing, for the welcome screen. */
export function profileCompletion(p: BusinessProfile) {
  const checks: [boolean, string][] = [
    [Boolean(p.business.name && p.business.category), "Business name & category"],
    [Boolean(p.business.location), "Location"],
    [Boolean(p.business.description), "Business description"],
    [Boolean(p.brand.logoPath || p.brand.logoUrl), "Logo"],
    [Boolean(p.brand.personality), "Brand personality"],
    [p.audiences.selected.length + p.audiences.custom.length > 0, "Target audience"],
    [p.goals.length > 0, "Marketing goals"],
    [Object.keys(p.socials).length > 0 || Boolean(p.business.website), "Website or social profile"],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return { percent: Math.round((done / checks.length) * 100), missing: checks.filter(([ok]) => !ok).map(([, label]) => label) };
}

// ---------- validation helpers (shared by onboarding + settings) ----------

/** Adds https:// if missing; returns null when it isn't a valid web address. */
export function normaliseUrl(input: string): string | null {
  const v = input.trim();
  if (!v) return "";
  const withProto = /^https?:\/\//i.test(v) ? v.replace(/^http:\/\//i, "https://") : `https://${v}`;
  try {
    const u = new URL(withProto);
    return u.hostname.includes(".") ? u.toString().replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

/** Accepts a full link, a link without https, or an @handle. Checks it's on the right website. */
export function normaliseSocial(platform: SocialPlatform, input: string): { url: string } | { error: string } {
  const p = SOCIAL_PLATFORMS.find((x) => x.id === platform)!;
  let v = input.trim();
  if (!v) return { url: "" };
  if (v.startsWith("@") && !v.includes("/")) {
    v = platform === "youtube" ? `https://youtube.com/${v}` : `https://${p.host}/${v.slice(1)}`;
  }
  const url = normaliseUrl(v);
  if (!url) return { error: `That doesn't look like a link. Example: ${p.example}` };
  const host = new URL(url).hostname.replace(/^www\.|^m\./, "");
  const ok = host === p.host || (platform === "youtube" && host === "youtu.be") || (platform === "facebook" && host === "fb.com");
  if (!ok) return { error: `This should be a ${p.label} link, like ${p.example}` };
  return { url };
}
