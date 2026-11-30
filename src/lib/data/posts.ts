"use client";

import { getSupabase } from "@/lib/supabase/client";
import { calendarPosts, type CalendarPost, type Platform, type PostStatus } from "@/lib/mock-data";
import { friendlyError, useLiveList } from "./use-live-list";

/** Posts = Content Calendar entries. status "Pending" = waiting for approval. */

type Row = {
  id: string;
  title: string;
  content: string | null;
  platform: Platform;
  status: PostStatus;
  scheduled_date: string;
  scheduled_time: string;
};

const fromRow = (r: Row): CalendarPost => ({
  id: r.id,
  title: r.title,
  content: r.content ?? undefined,
  platform: r.platform,
  status: r.status,
  date: r.scheduled_date,
  time: r.scheduled_time.slice(0, 5),
});

export type NewPost = Omit<CalendarPost, "id">;

const toRow = (p: Partial<NewPost>) => ({
  ...(p.title !== undefined && { title: p.title }),
  ...(p.content !== undefined && { content: p.content }),
  ...(p.platform && { platform: p.platform }),
  ...(p.status && { status: p.status }),
  ...(p.date && { scheduled_date: p.date }),
  ...(p.time && { scheduled_time: p.time }),
});

async function insertPost(p: NewPost): Promise<CalendarPost> {
  const sb = getSupabase();
  if (!sb) return { ...p, id: crypto.randomUUID() };
  const { data, error } = await sb.from("posts").insert(toRow(p)).select().single();
  if (error) throw error;
  return fromRow(data as Row);
}

export function usePosts() {
  const live = Boolean(getSupabase());
  const list = useLiveList<CalendarPost>(async () => {
    const sb = getSupabase();
    if (!sb) return calendarPosts;
    const { data, error } = await sb.from("posts").select("*").order("scheduled_date").order("scheduled_time");
    if (error) throw error;
    return (data as Row[]).map(fromRow);
  });

  const create = async (p: NewPost) => {
    const created = await insertPost(p);
    list.setItems((all) => [...all, created]);
    return created;
  };

  const setStatus = async (id: string, status: PostStatus) => {
    const before = list.items;
    list.setItems((all) => all.map((x) => (x.id === id ? { ...x, status } : x))); // instant UI
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from("posts").update({ status }).eq("id", id);
    if (error) {
      list.setItems(before); // undo on failure
      throw new Error(friendlyError(error));
    }
  };

  return { ...list, live, create, setStatus };
}

/**
 * Used by the AI tools' "Save draft" buttons.
 * Saves AI content as a post waiting for approval, scheduled for tomorrow at 12:00.
 * Returns { live: false } in demo mode (nothing is saved).
 */
export async function saveAIDraft(input: { title: string; content: string; platform?: Platform }) {
  const sb = getSupabase();
  if (!sb) return { live: false as const };
  const tomorrow = new Date(Date.now() + 86_400_000);
  const date = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
  await insertPost({
    title: input.title.slice(0, 200),
    content: input.content,
    platform: input.platform ?? "Instagram",
    status: "Pending",
    date,
    time: "12:00",
  });
  return { live: true as const };
}

/** Makes a short title from AI output: the first heading or line. */
export function titleFromAI(text: string, fallback: string) {
  const line = text.split("\n").map((l) => l.replace(/^#+\s*|[*_`]/g, "").trim()).find(Boolean);
  return (line || fallback).slice(0, 80);
}
