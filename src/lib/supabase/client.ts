"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { applyRemember, isSupabaseConfigured, REMEMBER_COOKIE, supabaseKey, supabaseUrl } from "./config";

let client: SupabaseClient | null = null;

function readCookies() {
  if (typeof document === "undefined" || !document.cookie) return [];
  return document.cookie.split("; ").map((c) => {
    const i = c.indexOf("=");
    return { name: decodeURIComponent(c.slice(0, i)), value: decodeURIComponent(c.slice(i + 1)) };
  });
}

type Opts = { path?: string; maxAge?: number; expires?: Date; sameSite?: string | boolean; secure?: boolean; domain?: string };

function writeCookie(name: string, value: string, o: Opts) {
  let c = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=${o.path ?? "/"}`;
  if (o.maxAge !== undefined) c += `; Max-Age=${o.maxAge}`;
  if (o.expires) c += `; Expires=${o.expires.toUTCString()}`;
  if (o.domain) c += `; Domain=${o.domain}`;
  if (o.sameSite) c += `; SameSite=${o.sameSite === true ? "Strict" : o.sameSite}`;
  if (o.secure || location.protocol === "https:") c += "; Secure";
  document.cookie = c;
}

/**
 * Supabase client for the BROWSER (client components).
 * Returns null in demo mode, so callers must check before using it.
 * Uses our own cookie handling so "Remember me" can make the login a session cookie.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client)
    client = createBrowserClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => readCookies(),
        setAll: (toSet) => {
          const remember = !readCookies().some((c) => c.name === REMEMBER_COOKIE && c.value === "0");
          toSet.forEach(({ name, value, options }) => writeCookie(name, value, applyRemember(options as Opts, remember)));
        },
      },
    });
  return client;
}

/** Call before logging in. Unticked = forget the login when the browser closes. */
export function setRememberMe(remember: boolean) {
  if (remember) writeCookie(REMEMBER_COOKIE, "", { path: "/", maxAge: 0, sameSite: "lax" });
  else writeCookie(REMEMBER_COOKIE, "0", { path: "/", sameSite: "lax" }); // session cookie
}

/** The logged-in user's id, or null. */
export async function currentUserId() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Where to send someone right after logging in: onboarding first, if unfinished. */
export async function pathAfterLogin(next: string) {
  const sb = getSupabase();
  if (!sb) return next;
  const { data } = await sb.from("onboarding_progress").select("completed_at").maybeSingle();
  if (!data?.completed_at && next !== "/reset-password") return "/onboarding";
  return next;
}
