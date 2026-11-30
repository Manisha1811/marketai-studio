"use client";

import { useRef, useState } from "react";
import { Film, ImageOff, Search, Trash2, Upload } from "lucide-react";
import { PageHeader, Tabs } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { mediaItems, type MediaItem } from "@/lib/mock-data";
import { Info } from "lucide-react";

const filters = ["All", "Images", "Videos", "Food", "Drinks", "Venue", "Team", "Uploads"] as const;

export default function MediaPage() {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>(mediaItems);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [q, setQ] = useState("");
  const [dragging, setDragging] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const added: MediaItem[] = Array.from(files)
      .filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"))
      .map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        type: f.type.startsWith("video/") ? "video" : "image",
        tag: "Uploads",
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        gradient: "from-brand-500/30 to-accent-500/30",
        emoji: "📁",
        url: URL.createObjectURL(f), // preview only — lives in this browser tab
      }));
    if (!added.length) {
      toast("Unsupported file", { description: "Please upload images or videos.", tone: "info" });
      return;
    }
    setItems((i) => [...added, ...i]);
    toast(`${added.length} file${added.length > 1 ? "s" : ""} added`, { description: "Preview only until cloud storage is connected." });
  };

  const visible = items.filter((m) => {
    const f =
      filter === "All" ||
      (filter === "Images" && m.type === "image") ||
      (filter === "Videos" && m.type === "video") ||
      m.tag === filter;
    return f && m.name.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <>
      <PageHeader
        title="Media Library"
        description="All your photos and videos, ready for the AI to use in posts and Reels."
        actions={
          <>
            <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <Button onClick={() => input.current?.click()}><Upload className="size-4" /> Upload</Button>
          </>
        }
      />

      <div className="mb-5">
        <Notice icon={Info} title="Uploads are temporary for now">
          Files you add are previewed in this browser only. Permanent storage connects in the Supabase step.
        </Notice>
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs tabs={filters} value={filter} onChange={setFilter} />
        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" className="h-10 pl-9" aria-label="Search files" />
        </div>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        className={dragging ? "rounded-2xl ring-2 ring-brand-400 ring-offset-4 ring-offset-navy-950" : ""}
      >
        {visible.length === 0 ? (
          <EmptyState
            icon={ImageOff}
            title="No media found"
            description={q ? `Nothing matches “${q}”. Try a different search.` : "Drag & drop photos or videos here, or press Upload."}
            action={<Button size="sm" onClick={() => input.current?.click()}><Upload className="size-3.5" /> Upload files</Button>}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((m) => (
              <Card key={m.id} className="group overflow-hidden animate-fade-in">
                <div className={`relative grid aspect-square place-items-center overflow-hidden bg-gradient-to-br ${m.gradient}`}>
                  {m.url && m.type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt={m.name} className="size-full object-cover" />
                  ) : m.url ? (
                    <video src={m.url} className="size-full object-cover" muted />
                  ) : (
                    <span className="text-5xl transition group-hover:scale-110">{m.emoji}</span>
                  )}
                  {m.type === "video" && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-navy-950/70 px-1.5 py-0.5 text-[10px] text-white"><Film className="size-3" /> Video</span>
                  )}
                  <button
                    onClick={() => {
                      setItems((i) => i.filter((x) => x.id !== m.id));
                      toast("File removed", { description: m.name, tone: "info" });
                    }}
                    className="absolute right-2 top-2 rounded-lg bg-navy-950/70 p-1.5 text-slate-300 opacity-0 transition hover:text-rose-300 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    aria-label={`Delete ${m.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.size}</p>
                  </div>
                  <Badge>{m.tag}</Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
