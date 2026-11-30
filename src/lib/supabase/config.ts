/**
 * SUPABASE — INTEGRATION PLACEHOLDER
 *
 * This file is where Supabase (database + login) will be connected in a later step.
 * Right now the app runs in "demo mode": login/signup simulate success and data
 * comes from `src/lib/mock-data.ts`.
 *
 * Next step (Prompt 2): `npm install @supabase/supabase-js @supabase/ssr`
 * and create browser/server clients here using the two variables below.
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
