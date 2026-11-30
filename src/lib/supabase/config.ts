/**
 * SUPABASE CONFIGURATION
 *
 * Add these to `.env.local` (and to Vercel → Settings → Environment Variables):
 *   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   (or the older NEXT_PUBLIC_SUPABASE_ANON_KEY)
 *
 * When they are missing the app runs in DEMO MODE: no login required, sample data,
 * and nothing is saved permanently.
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** Pages that need a logged-in user (when Supabase is configured). */
export const protectedPrefixes = [
  "/dashboard",
  "/assistant",
  "/content-studio",
  "/video-studio",
  "/reel-studio",
  "/design-studio",
  "/campaigns",
  "/calendar",
  "/media",
  "/analytics",
  "/brand",
  "/subscription",
  "/settings",
];

export const isProtectedPath = (path: string) =>
  protectedPrefixes.some((p) => path === p || path.startsWith(p + "/"));
