"use client";

import { useCallback, useEffect, useState } from "react";
import type { BrandContext } from "@/lib/ai/prompts";
import { business } from "@/lib/mock-data";
import { getSupabase } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/data/use-live-list";

/**
 * Brand profile storage.
 * - Live mode (Supabase configured): the user's row in the `businesses` table.
 * - Demo mode: this browser's localStorage.
 * Loaded once and shared by every component that calls useBrand().
 */

export type BrandProfile = BrandContext & {
  tagline?: string;
  website?: string;
  instagram?: string;
  primaryColor?: string;
  secondaryColor?: string;
};

const KEY = "marketai.brand";
const EVENT = "marketai:brand";

export const defaultBrand: BrandProfile = {
  name: business.name,
  type: business.type,
  location: business.location,
  voice: "Warm & welcoming",
  audience: "Local food lovers, couples and tourists aged 25–50",
  usp: "Seasonal Portuguese dishes with a modern twist and a rooftop view",
  tagline: "Where every meal is golden",
  website: "goldenspoon.example",
  instagram: "@thegoldenspoon",
  primaryColor: "#8b5cf6",
  secondaryColor: "#f59e0b",
};

/** Starting point for a brand-new live account (no sample content). */
const blankBrand: BrandProfile = { name: "", type: "Restaurant", voice: "Warm & welcoming", primaryColor: "#8b5cf6", secondaryColor: "#f59e0b" };

type Row = {
  name: string; type: string; location: string | null; tagline: string | null; website: string | null; instagram: string | null;
  voice: string | null; audience: string | null; usp: string | null; primary_color: string | null; secondary_color: string | null;
};

const fromRow = (r: Row): BrandProfile => ({
  name: r.name, type: r.type, location: r.location ?? "", tagline: r.tagline ?? "", website: r.website ?? "", instagram: r.instagram ?? "",
  voice: r.voice ?? "Warm & welcoming", audience: r.audience ?? "", usp: r.usp ?? "",
  primaryColor: r.primary_color ?? "#8b5cf6", secondaryColor: r.secondary_color ?? "#f59e0b",
});

const toRow = (b: BrandProfile) => ({
  name: b.name?.trim() || "My Business", type: b.type ?? "Restaurant", location: b.location || null, tagline: b.tagline || null,
  website: b.website || null, instagram: b.instagram || null, voice: b.voice || null, audience: b.audience || null, usp: b.usp || null,
  primary_color: b.primaryColor || null, secondary_color: b.secondaryColor || null,
});

// ---- shared cache -------------------------------------------------------
let cache: BrandProfile | null = null;
let pending: Promise<BrandProfile> | null = null;

function readLocal(): BrandProfile {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...defaultBrand, ...JSON.parse(raw) } : defaultBrand;
  } catch {
    return defaultBrand;
  }
}

async function load(): Promise<BrandProfile> {
  const sb = getSupabase();
  if (!sb) return readLocal();
  const { data, error } = await sb.from("businesses").select("*").maybeSingle();
  if (error) throw error;
  return data ? fromRow(data as Row) : blankBrand;
}

function publish(b: BrandProfile) {
  cache = b;
  window.dispatchEvent(new Event(EVENT));
}

export function useBrand() {
  // Always start from the same value the server rendered (never the cache),
  // otherwise React reports a "hydration mismatch". The cache is applied in the effect below.
  const [brand, setBrand] = useState<BrandProfile>(getSupabase() ? blankBrand : defaultBrand);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onChange = () => cache && setBrand(cache);
    window.addEventListener(EVENT, onChange);
    if (cache) {
      setBrand(cache);
      setReady(true);
    } else {
      pending ??= load();
      pending
        .then((b) => {
          publish(b);
          setBrand(b);
        })
        .catch((e) => {
          pending = null; // allow retry
          setError(friendlyError(e));
        })
        .finally(() => setReady(true));
    }
    return () => window.removeEventListener(EVENT, onChange);
  }, []);

  /** Saves the profile. Throws a friendly error if the database rejects it. */
  const save = useCallback(async (next: BrandProfile) => {
    const sb = getSupabase();
    if (sb) {
      const { data: auth } = await sb.auth.getSession();
      const uid = auth.session?.user.id;
      if (!uid) throw new Error("Your session has expired. Please log in again.");
      // upsert = update the row, or create it if it doesn't exist yet
      const { error } = await sb.from("businesses").upsert({ owner_id: uid, ...toRow(next) }, { onConflict: "owner_id" });
      if (error) throw new Error(friendlyError(error));
    } else {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable (private mode) — keep in memory only */
      }
    }
    publish(next);
  }, []);

  return { brand, save, ready, error, live: Boolean(getSupabase()) };
}

/** Clears the shared cache (used on log out). */
export function resetBrandCache() {
  cache = null;
  pending = null;
}

/** The subset of the profile that is sent to the AI. */
export function brandForAI(b: BrandProfile): BrandContext {
  return { name: b.name, type: b.type, location: b.location, voice: b.voice, audience: b.audience, usp: b.usp };
}
