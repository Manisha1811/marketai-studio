"use client";

import { currentUserId, getSupabase } from "@/lib/supabase/client";
import { mediaItems, type MediaItem } from "@/lib/mock-data";
import { friendlyError, useLiveList } from "./use-live-list";

/**
 * Media Library.
 * Live mode: files go to the private Supabase Storage bucket "media" in a folder
 * named after the user's id; the "media" table stores the file details.
 * Images are shown with short-lived signed links (valid for 1 hour).
 */

type Row = { id: string; name: string; type: "image" | "video"; tag: string; size_bytes: number; storage_path: string };

const BUCKET = "media";
const MAX_BYTES = 50 * 1024 * 1024;

const formatSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const style = { gradient: "from-brand-500/30 to-accent-500/30", emoji: "📁" };

export function useMedia() {
  const live = Boolean(getSupabase());

  const list = useLiveList<MediaItem & { path?: string }>(async () => {
    const sb = getSupabase();
    if (!sb) return mediaItems;
    const { data, error } = await sb.from("media").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    const rows = data as Row[];
    const urls: Record<string, string> = {};
    if (rows.length) {
      const { data: signed } = await sb.storage.from(BUCKET).createSignedUrls(rows.map((r) => r.storage_path), 3600);
      signed?.forEach((s) => s.path && s.signedUrl && (urls[s.path] = s.signedUrl));
    }
    return rows.map((r) => ({ id: r.id, name: r.name, type: r.type, tag: r.tag, size: formatSize(r.size_bytes), url: urls[r.storage_path], path: r.storage_path, ...style }));
  });

  /** Uploads files. Returns how many succeeded and any error messages. */
  const upload = async (files: File[], tag = "Uploads") => {
    const valid = files.filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    const problems: string[] = [];
    if (valid.length < files.length) problems.push("Some files were skipped — only images and videos are allowed.");
    const ok = valid.filter((f) => (f.size <= MAX_BYTES ? true : (problems.push(`${f.name} is larger than 50 MB.`), false)));

    const sb = getSupabase();
    const added: (MediaItem & { path?: string })[] = [];

    if (!sb) {
      ok.forEach((f) => added.push({ id: crypto.randomUUID(), name: f.name, type: f.type.startsWith("video/") ? "video" : "image", tag, size: formatSize(f.size), url: URL.createObjectURL(f), ...style }));
    } else {
      const uid = await currentUserId();
      if (!uid) return { added: 0, problems: ["Please log in again to upload files."] };
      for (const f of ok) {
        const safeName = f.name.replace(/[^\w.\-]+/g, "_").slice(-100);
        const path = `${uid}/${crypto.randomUUID()}-${safeName}`;
        const up = await sb.storage.from(BUCKET).upload(path, f, { contentType: f.type });
        if (up.error) {
          problems.push(`${f.name}: ${friendlyError(up.error)}`);
          continue;
        }
        const type = f.type.startsWith("video/") ? "video" : "image";
        const { data, error } = await sb.from("media").insert({ name: f.name, type, tag, size_bytes: f.size, storage_path: path }).select().single();
        if (error) {
          await sb.storage.from(BUCKET).remove([path]); // keep storage and table in sync
          problems.push(`${f.name}: ${friendlyError(error)}`);
          continue;
        }
        const { data: signed } = await sb.storage.from(BUCKET).createSignedUrl(path, 3600);
        const r = data as Row;
        added.push({ id: r.id, name: r.name, type: r.type, tag: r.tag, size: formatSize(r.size_bytes), url: signed?.signedUrl, path, ...style });
      }
    }
    list.setItems((all) => [...added, ...all]);
    return { added: added.length, problems };
  };

  const remove = async (item: MediaItem & { path?: string }) => {
    const sb = getSupabase();
    if (sb && item.path) {
      const { error } = await sb.from("media").delete().eq("id", item.id);
      if (error) throw new Error(friendlyError(error));
      await sb.storage.from(BUCKET).remove([item.path]);
    }
    list.setItems((all) => all.filter((x) => x.id !== item.id));
  };

  return { ...list, live, upload, remove };
}
