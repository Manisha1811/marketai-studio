"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { currentUserId, getSupabase } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/data/use-live-list";
import { loadProfile, saveFullName, saveOnboarding, saveSection } from "./repo";
import { demoProfile, emptyProfile, type BusinessProfile, type OnboardingState } from "./types";

/**
 * Shared Business Profile store for the browser.
 * - Live mode: Supabase tables (see repo.ts).
 * - Demo mode: this browser's localStorage.
 * Loaded once and shared by every component that calls useBusiness().
 */

type State = {
  profile: BusinessProfile;
  businessId: string | null;
  onboarding: OnboardingState;
  fullName: string;
};

const KEY = "marketai.business.v2";
const EVENT = "marketai:business";
const doneOnboarding: OnboardingState = { currentStep: 6, completedSteps: [1, 2, 3, 4, 5, 6], completed: true, draft: null };

const demoDefault = (): State => ({ profile: structuredClone(demoProfile), businessId: "demo", onboarding: doneOnboarding, fullName: "Alex Fernandes" });
const liveDefault = (): State => ({ profile: emptyProfile(), businessId: null, onboarding: { currentStep: 1, completedSteps: [], completed: false, draft: null }, fullName: "" });

let cache: State | null = null;
let pending: Promise<State> | null = null;

function readLocal(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...demoDefault(), ...JSON.parse(raw) } : demoDefault();
  } catch {
    return demoDefault();
  }
}

function writeLocal(s: State) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode / storage full — keep in memory */
  }
}

async function signedLogo(path: string | null) {
  const sb = getSupabase();
  if (!sb || !path) return null;
  const { data } = await sb.storage.from("media").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

async function load(): Promise<State> {
  const sb = getSupabase();
  if (!sb) return readLocal();
  const l = await loadProfile(sb);
  l.profile.brand.logoUrl = await signedLogo(l.profile.brand.logoPath);
  return { profile: l.profile, businessId: l.businessId, onboarding: l.onboarding, fullName: l.fullName };
}

function publish(s: State) {
  cache = s;
  if (!getSupabase()) writeLocal(s);
  window.dispatchEvent(new Event(EVENT));
}

/** Forget the cached profile (used on log out / log in as someone else). */
export function resetBusinessCache() {
  cache = null;
  pending = null;
}

/** Removes display-only fields before saving a draft. */
export function draftOf(p: BusinessProfile): Partial<BusinessProfile> {
  // Signed links expire, so don't save them. (Demo logos are data: URLs and must be kept.)
  const keep = p.brand.logoUrl?.startsWith("data:") ? p.brand.logoUrl : null;
  return { ...p, brand: { ...p.brand, logoUrl: keep } };
}

/** Fresh display link for a stored logo (live mode). */
export async function logoLink(path: string | null) {
  return signedLogo(path);
}

export function useBusiness() {
  const live = Boolean(getSupabase());
  // Start from the same value the server rendered; apply cached/loaded data in the effect.
  const [state, setState] = useState<State>(live ? liveDefault() : demoDefault());
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Functions below read the latest state through this ref, so they never change identity
  // (otherwise auto-save effects that depend on them would re-run forever).
  const stateRef = useRef(state);
  stateRef.current = state;

  const fetchNow = useCallback(async (force = false) => {
    if (force) {
      cache = null;
      pending = null;
    }
    if (cache) {
      setState(cache);
      setReady(true);
      return;
    }
    pending ??= load();
    try {
      const s = await pending;
      publish(s);
      setError(null);
    } catch (e) {
      pending = null;
      setError(friendlyError(e));
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const onChange = () => cache && setState(cache);
    window.addEventListener(EVENT, onChange);
    fetchNow();
    return () => window.removeEventListener(EVENT, onChange);
  }, [fetchNow]);

  /** Save one section of the profile. Throws a friendly error on failure. */
  const save = useCallback(async (section: keyof BusinessProfile, next: BusinessProfile) => {
    const current = cache ?? stateRef.current;
    const sb = getSupabase();
    let businessId = current.businessId ?? (sb ? null : "demo");
    if (sb) {
      try {
        businessId = await saveSection(sb, current.businessId, section, next);
      } catch (e) {
        throw new Error(friendlyError(e));
      }
    }
    publish({ ...current, businessId, profile: { ...next } });
    return businessId;
  }, []);

  /** Auto-save onboarding progress (where you are + unsaved answers). */
  const saveProgress = useCallback(async (o: Omit<OnboardingState, "completed"> & { completed?: boolean }) => {
    const current = cache ?? stateRef.current;
    const onboarding: OnboardingState = { ...o, completed: o.completed ?? current.onboarding.completed };
    const sb = getSupabase();
    if (sb) {
      try {
        await saveOnboarding(sb, { ...o, completed: o.completed });
      } catch (e) {
        throw new Error(friendlyError(e));
      }
    }
    publish({ ...current, onboarding });
  }, []);

  const updateFullName = useCallback(async (name: string) => {
    const sb = getSupabase();
    if (sb) {
      try {
        await saveFullName(sb, name);
      } catch (e) {
        throw new Error(friendlyError(e));
      }
    }
    const current = cache ?? stateRef.current;
    publish({ ...current, fullName: name });
  }, []);

  /** Uploads a logo. Returns the storage path (live) and a display URL. */
  const uploadLogo = useCallback(async (file: File): Promise<{ path: string | null; url: string }> => {
    if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (PNG, JPG, SVG or WebP).");
    if (file.size > 5 * 1024 * 1024) throw new Error("Logo must be smaller than 5 MB.");
    const sb = getSupabase();
    if (!sb) {
      // Demo: keep small logos as a data URL so they survive a reload.
      const url = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("Couldn't read that file."));
        r.readAsDataURL(file);
      });
      return { path: null, url };
    }
    const uid = await currentUserId();
    if (!uid) throw new Error("Your session has expired. Please log in again.");
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "png";
    const path = `${uid}/brand/logo-${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from("media").upload(path, file, { contentType: file.type });
    if (up.error) throw new Error(friendlyError(up.error));
    return { path, url: (await signedLogo(path)) ?? URL.createObjectURL(file) };
  }, []);

  /** Demo only: start onboarding from a blank profile (used after demo signup). */
  const startFresh = useCallback((fullName: string) => {
    publish({ profile: emptyProfile(), businessId: null, onboarding: { currentStep: 1, completedSteps: [], completed: false, draft: null }, fullName });
  }, []);

  return { ...state, ready, error, live, reload: () => fetchNow(true), save, saveProgress, updateFullName, uploadLogo, startFresh };
}
