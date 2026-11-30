"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";
import { resetBusinessCache } from "@/lib/business/store";

/** The logged-in Supabase user (null in demo mode or when logged out). */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(getSupabase()));

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  return { user, loading, live: Boolean(getSupabase()) };
}

/** Logs out (live mode) and returns to the login page. */
export async function signOut() {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
  resetBusinessCache();
  window.location.assign("/login");
}
