/**
 * SUPABASE CONFIGURATION
 *
 * Add these to `.env.local` (and to Vercel → Settings → Environment Variables):
 *   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   (or the older NEXT_PUBLIC_SUPABASE_ANON_KEY)
 *
 * When they are missing the app runs in DEMO MODE: accounts are switched off,
 * sample data is shown and nothing is saved to a server.
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** Pages that need a logged-in user (when Supabase is configured). */
export const protectedPrefixes = [
  "/dashboard",
  "/onboarding",
  "/welcome",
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

/**
 * "Remember me".
 * When unticked we set REMEMBER_COOKIE=0 and save the login as a browser-session
 * cookie (no expiry date), so it disappears when the browser is closed.
 */
export const REMEMBER_COOKIE = "ma-remember";

export function applyRemember<T extends { maxAge?: number; expires?: Date }>(options: T, remember: boolean): T {
  if (remember) return options;
  const rest = { ...options };
  // Only strip the lifetime from cookies that are being SET (maxAge 0 means "delete").
  if (rest.maxAge !== 0) {
    delete rest.maxAge;
    delete rest.expires;
  }
  return rest;
}

/** Only allow redirects inside this website. */
export function safeNext(n: string | null | undefined, fallback = "/dashboard") {
  return n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : fallback;
}

/** Password rules (shown live on the signup and reset forms). */
export const passwordRules = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "letter", label: "At least one letter", test: (p: string) => /[A-Za-z]/.test(p) },
  { id: "number", label: "At least one number", test: (p: string) => /\d/.test(p) },
] as const;

export const passwordIsValid = (p: string) => passwordRules.every((r) => r.test(p)) && p.length <= 72;
