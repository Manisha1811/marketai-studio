"use client";

import { getSupabase } from "@/lib/supabase/client";
import { campaigns as seed, type Campaign, type CampaignStatus, type Platform } from "@/lib/mock-data";
import { friendlyError, useLiveList } from "./use-live-list";

type Row = {
  id: string;
  name: string;
  goal: string;
  status: CampaignStatus;
  platforms: Platform[];
  start_date: string;
  end_date: string;
  budget: number | string;
  reach: number;
  progress: number;
};

const fromRow = (r: Row): Campaign => ({
  id: r.id,
  name: r.name,
  goal: r.goal,
  status: r.status,
  platforms: r.platforms,
  start: r.start_date,
  end: r.end_date,
  budget: Number(r.budget),
  reach: r.reach,
  progress: r.progress,
});

export type NewCampaign = Pick<Campaign, "name" | "goal" | "platforms" | "start" | "end" | "budget">;

export function useCampaigns() {
  const live = Boolean(getSupabase());
  const list = useLiveList<Campaign>(async () => {
    const sb = getSupabase();
    if (!sb) return seed;
    const { data, error } = await sb.from("campaigns").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data as Row[]).map(fromRow);
  });

  const create = async (c: NewCampaign) => {
    const sb = getSupabase();
    let created: Campaign;
    if (!sb) {
      created = { ...c, id: crypto.randomUUID(), status: "Draft", reach: 0, progress: 0 };
    } else {
      const { data, error } = await sb
        .from("campaigns")
        .insert({ name: c.name, goal: c.goal, platforms: c.platforms, start_date: c.start, end_date: c.end, budget: c.budget })
        .select()
        .single();
      if (error) throw new Error(friendlyError(error));
      created = fromRow(data as Row);
    }
    list.setItems((all) => [created, ...all]);
    return created;
  };

  const setStatus = async (id: string, status: CampaignStatus) => {
    const before = list.items;
    list.setItems((all) => all.map((x) => (x.id === id ? { ...x, status } : x)));
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from("campaigns").update({ status }).eq("id", id);
    if (error) {
      list.setItems(before);
      throw new Error(friendlyError(error));
    }
  };

  return { ...list, live, create, setStatus };
}
