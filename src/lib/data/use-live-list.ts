"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Shared list state used by the data hooks:
 * loads once, exposes loading / error / reload, and lets hooks update items locally.
 */
export function useLiveList<T>(load: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await load());
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, setItems, loading, error, reload };
}

/** Turns technical errors into short messages a business owner understands. */
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  if (/fetch|network|Failed to fetch/i.test(msg)) return "Can't reach the database. Check your internet connection and try again.";
  if (/JWT|not authenticated|session/i.test(msg)) return "Your session has expired. Please log in again.";
  if (/relation .* does not exist|schema cache/i.test(msg)) return "The database tables are missing. Run supabase/migrations/0001_init.sql in the Supabase SQL Editor.";
  return msg || "Something went wrong. Please try again.";
}
