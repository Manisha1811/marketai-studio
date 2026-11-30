import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORIES,
  defaultAI,
  emptyProfile,
  type BusinessProfile,
  type Category,
  type OnboardingState,
  type Personality,
  type SocialPlatform,
  type SocialStatus,
} from "./types";

/**
 * Reads and writes the Smart Business Profile in Supabase.
 * Works in the browser AND on the server (pass in the right Supabase client).
 * Row Level Security makes sure each user only ever touches their own rows.
 */

type Loaded = { profile: BusinessProfile; businessId: string | null; onboarding: OnboardingState; fullName: string };

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw res.error;
  return res.data;
}

export async function loadProfile(sb: SupabaseClient): Promise<Loaded> {
  const [bizRes, progRes, personRes] = await Promise.all([
    sb.from("businesses").select("id, name, category, location, website, description").maybeSingle(),
    sb.from("onboarding_progress").select("current_step, completed_steps, draft, completed_at").maybeSingle(),
    sb.from("profiles").select("full_name").maybeSingle(),
  ]);
  const biz = check(bizRes) as { id: string; name: string; category: string; location: string | null; website: string | null; description: string | null } | null;
  const prog = check(progRes) as { current_step: number; completed_steps: number[]; draft: Partial<BusinessProfile>; completed_at: string | null } | null;
  const person = check(personRes) as { full_name: string | null } | null;

  const profile = emptyProfile();
  let businessId: string | null = null;

  if (biz) {
    businessId = biz.id;
    profile.business = {
      name: biz.name,
      category: (CATEGORIES as readonly string[]).includes(biz.category) ? (biz.category as Category) : "",
      location: biz.location ?? "",
      website: biz.website ?? "",
      description: biz.description ?? "",
    };
    const [brand, auds, goals, socials, ai] = await Promise.all([
      sb.from("brand_profiles").select("logo_path, primary_color, secondary_color, personality, writing_style").eq("business_id", biz.id).maybeSingle(),
      sb.from("business_audiences").select("audience, is_custom").eq("business_id", biz.id).order("created_at"),
      sb.from("marketing_goals").select("goal").eq("business_id", biz.id).order("created_at"),
      sb.from("social_accounts").select("platform, profile_url, connection_status").eq("business_id", biz.id),
      sb.from("ai_preferences").select("content_language, marketing_tone, content_types, posting_frequency, platforms").eq("business_id", biz.id).maybeSingle(),
    ]);
    const b = check(brand) as { logo_path: string | null; primary_color: string; secondary_color: string; personality: string | null; writing_style: string | null } | null;
    if (b)
      profile.brand = {
        logoPath: b.logo_path,
        logoUrl: null,
        primaryColor: b.primary_color,
        secondaryColor: b.secondary_color,
        personality: (b.personality ?? "") as Personality | "",
        writingStyle: b.writing_style ?? "",
      };
    for (const a of check(auds) as { audience: string; is_custom: boolean }[]) {
      (a.is_custom ? profile.audiences.custom : profile.audiences.selected).push(a.audience);
    }
    profile.goals = (check(goals) as { goal: string }[]).map((g) => g.goal);
    for (const s of check(socials) as { platform: SocialPlatform; profile_url: string; connection_status: SocialStatus }[]) {
      profile.socials[s.platform] = { url: s.profile_url, status: s.connection_status };
    }
    const a = check(ai) as { content_language: string; marketing_tone: string; content_types: string[]; posting_frequency: string; platforms: string[] } | null;
    if (a) profile.ai = { language: a.content_language, tone: a.marketing_tone, contentTypes: a.content_types, frequency: a.posting_frequency, platforms: a.platforms };
  }

  return {
    profile,
    businessId,
    fullName: person?.full_name ?? "",
    onboarding: {
      currentStep: prog?.current_step ?? 1,
      completedSteps: prog?.completed_steps ?? [],
      completed: Boolean(prog?.completed_at),
      draft: prog?.draft && Object.keys(prog.draft).length ? prog.draft : null,
    },
  };
}

async function userId(sb: SupabaseClient) {
  const { data } = await sb.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Your session has expired. Please log in again.");
  return id;
}

/** Saves one section. Returns the business id (created on the first save). */
export async function saveSection(sb: SupabaseClient, businessId: string | null, section: keyof BusinessProfile, p: BusinessProfile): Promise<string> {
  if (section === "business") {
    const uid = await userId(sb);
    const row = {
      owner_id: uid,
      name: p.business.name.trim(),
      category: p.business.category || "Restaurant",
      location: p.business.location.trim() || null,
      website: p.business.website.trim() || null,
      description: p.business.description.trim() || null,
    };
    const { data, error } = await sb.from("businesses").upsert(row, { onConflict: "owner_id" }).select("id").single();
    if (error) throw error;
    return (data as { id: string }).id;
  }

  if (!businessId) throw new Error("Please complete your business information first.");

  if (section === "brand") {
    const r = await sb.from("brand_profiles").upsert(
      {
        business_id: businessId,
        logo_path: p.brand.logoPath,
        primary_color: p.brand.primaryColor,
        secondary_color: p.brand.secondaryColor,
        personality: p.brand.personality || null,
        writing_style: p.brand.writingStyle || null,
      },
      { onConflict: "business_id" },
    );
    if (r.error) throw r.error;
  }

  if (section === "audiences") {
    const items = [
      ...p.audiences.selected.map((audience) => ({ audience, is_custom: false })),
      ...p.audiences.custom.map((audience) => ({ audience, is_custom: true })),
    ];
    const r = await sb.rpc("set_business_audiences", { p_business: businessId, p_items: items });
    if (r.error) throw r.error;
  }

  if (section === "goals") {
    const r = await sb.rpc("set_marketing_goals", { p_business: businessId, p_goals: p.goals });
    if (r.error) throw r.error;
  }

  if (section === "socials") {
    for (const platform of ["instagram", "facebook", "linkedin", "youtube"] as SocialPlatform[]) {
      const s = p.socials[platform];
      const r = s?.url
        ? await sb.from("social_accounts").upsert({ business_id: businessId, platform, profile_url: s.url }, { onConflict: "business_id,platform" })
        : await sb.from("social_accounts").delete().eq("business_id", businessId).eq("platform", platform);
      if (r.error) throw r.error;
    }
  }

  if (section === "ai") {
    const r = await sb.from("ai_preferences").upsert(
      {
        business_id: businessId,
        content_language: p.ai.language || defaultAI.language,
        marketing_tone: p.ai.tone || defaultAI.tone,
        content_types: p.ai.contentTypes,
        posting_frequency: p.ai.frequency || defaultAI.frequency,
        platforms: p.ai.platforms,
      },
      { onConflict: "business_id" },
    );
    if (r.error) throw r.error;
  }

  return businessId;
}

export async function saveOnboarding(sb: SupabaseClient, o: { currentStep: number; completedSteps: number[]; draft: Partial<BusinessProfile> | null; completed?: boolean }) {
  const uid = await userId(sb);
  const row: Record<string, unknown> = {
    owner_id: uid,
    current_step: Math.min(6, Math.max(1, o.currentStep)),
    completed_steps: o.completedSteps,
    draft: o.draft ?? {},
  };
  if (o.completed) row.completed_at = new Date().toISOString();
  const { error } = await sb.from("onboarding_progress").upsert(row, { onConflict: "owner_id" });
  if (error) throw error;
}

export async function saveFullName(sb: SupabaseClient, fullName: string) {
  const uid = await userId(sb);
  const { error } = await sb.from("profiles").upsert({ id: uid, full_name: fullName.trim() || null }, { onConflict: "id" });
  if (error) throw error;
}
