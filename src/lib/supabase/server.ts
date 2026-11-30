import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { applyRemember, isSupabaseConfigured, REMEMBER_COOKIE, supabaseKey, supabaseUrl } from "./config";

/**
 * Supabase client for the SERVER (route handlers, server components).
 * Create a new one for every request. Returns null in demo mode.
 */
export async function createSupabaseServer() {
  if (!isSupabaseConfigured) return null;
  const cookieStore = await cookies();
  const remember = cookieStore.get(REMEMBER_COOKIE)?.value !== "0";
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, applyRemember(options, remember)));
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The middleware refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

/** Returns the verified user id on the server, or null if not logged in. */
export async function getServerUserId() {
  const sb = await createSupabaseServer();
  if (!sb) return null;
  const { data } = await sb.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
}
