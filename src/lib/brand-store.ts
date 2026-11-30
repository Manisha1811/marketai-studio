"use client";

import { useCallback, useEffect, useState } from "react";
import type { BrandContext } from "@/lib/ai/prompts";
import { business } from "@/lib/mock-data";

/**
 * Brand profile storage.
 * TEMPORARY: saved in the browser (localStorage). In the Supabase step this
 * will be saved to the database so it follows the user across devices.
 */

export type BrandProfile = BrandContext & {
  tagline?: string;
  website?: string;
  instagram?: string;
  primaryColor?: string;
  secondaryColor?: string;
};

const KEY = "marketai.brand";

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

function read(): BrandProfile {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...defaultBrand, ...JSON.parse(raw) } : defaultBrand;
  } catch {
    return defaultBrand;
  }
}

export function useBrand() {
  const [brand, setBrand] = useState<BrandProfile>(defaultBrand);
  const [ready, setReady] = useState(false); // true once the saved profile has loaded

  useEffect(() => {
    setBrand(read());
    setReady(true);
    const onChange = () => setBrand(read());
    window.addEventListener("marketai:brand", onChange);
    return () => window.removeEventListener("marketai:brand", onChange);
  }, []);

  const save = useCallback((next: BrandProfile) => {
    setBrand(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable (private mode) — keep in memory only */
    }
    window.dispatchEvent(new Event("marketai:brand"));
  }, []);

  return { brand, save, ready };
}

/** The subset of the profile that is sent to the AI. */
export function brandForAI(b: BrandProfile): BrandContext {
  return { name: b.name, type: b.type, location: b.location, voice: b.voice, audience: b.audience, usp: b.usp };
}
