"use client";

import { useRef, useState } from "react";
import {
  Briefcase,
  Building2,
  Camera,
  Check,
  ChefHat,
  Coffee,
  Croissant,
  Gem,
  Globe2,
  GraduationCap,
  Heart,
  Home,
  Hotel,
  ImagePlus,
  Link2,
  Loader2,
  MapPin,
  Palmtree,
  Plane,
  Plus,
  Store,
  Upload,
  Users,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { FieldError } from "@/components/auth/fields";
import { useMedia } from "@/lib/data/media";
import {
  AI_PLATFORMS,
  AUDIENCES,
  CATEGORIES,
  CONTENT_TYPES,
  FREQUENCIES,
  GOALS,
  LANGUAGES,
  normaliseSocial,
  normaliseUrl,
  PERSONALITIES,
  SOCIAL_PLATFORMS,
  TONES,
  WRITING_STYLES,
  type BusinessProfile,
  type Category,
  type Personality,
  type SocialPlatform,
} from "@/lib/business/types";
import { cn } from "@/lib/utils";

export type Errors = Record<string, string>;
type SectionProps = { value: BusinessProfile; onChange: (p: BusinessProfile) => void; errors?: Errors };

// ---------------------------------------------------------------- validation

/** Checks one section. Returns friendly error messages keyed by field. */
export function validateSection(section: keyof BusinessProfile, p: BusinessProfile): Errors {
  const e: Errors = {};
  if (section === "business") {
    if (p.business.name.trim().length < 2) e.name = "Please enter your business name.";
    if (p.business.name.length > 120) e.name = "Please keep the name under 120 characters.";
    if (!p.business.category) e.category = "Please choose the option that fits your business best.";
    if (p.business.website && normaliseUrl(p.business.website) === null) e.website = "That doesn't look like a web address. Example: www.yourbusiness.com";
    if (p.business.description.length > 1000) e.description = "Please keep the description under 1,000 characters.";
  }
  if (section === "socials") {
    for (const s of SOCIAL_PLATFORMS) {
      const v = p.socials[s.id]?.url;
      if (v) {
        const r = normaliseSocial(s.id, v);
        if ("error" in r) e[s.id] = r.error;
      }
    }
    if (p.business.website && normaliseUrl(p.business.website) === null) e.website = "That doesn't look like a web address.";
  }
  return e;
}

/** Cleans values before saving (adds https://, trims). */
export function normaliseProfile(p: BusinessProfile): BusinessProfile {
  const socials: BusinessProfile["socials"] = {};
  for (const s of SOCIAL_PLATFORMS) {
    const cur = p.socials[s.id];
    if (!cur?.url?.trim()) continue;
    const r = normaliseSocial(s.id, cur.url);
    socials[s.id] = { url: "url" in r ? r.url : cur.url, status: cur.status ?? "url_saved" };
  }
  return {
    ...p,
    business: { ...p.business, name: p.business.name.trim(), location: p.business.location.trim(), website: normaliseUrl(p.business.website) || "", description: p.business.description.trim() },
    audiences: { selected: p.audiences.selected, custom: p.audiences.custom.map((c) => c.trim()).filter(Boolean) },
    socials,
  };
}

// ---------------------------------------------------------------- building blocks

function ChoiceCard({ selected, onClick, icon: Icon, title, text, multi }: { selected: boolean; onClick: () => void; icon: LucideIcon; title: string; text?: string; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group relative flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
        selected
          ? "border-brand-400/70 bg-gradient-to-br from-brand-500/20 to-brand-500/5 shadow-lg shadow-brand-900/30"
          : "border-white/10 bg-white/[0.02] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.04]",
      )}
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl transition", selected ? "bg-gradient-to-br from-brand-500 to-accent-500 text-white" : "bg-white/5 text-slate-300 group-hover:text-white")}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-white">{title}</span>
        {text && <span className="mt-0.5 block text-xs text-slate-400">{text}</span>}
      </span>
      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border transition", selected ? "border-brand-400 bg-brand-500 text-white" : "border-white/20")}>
        {selected && <Check className="size-3" />}
      </span>
    </button>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition cursor-pointer",
        selected ? "border-brand-400/70 bg-brand-500/20 text-white" : "border-white/10 text-slate-300 hover:border-white/25 hover:text-white",
      )}
    >
      {selected && <Check className="size-3.5 text-brand-300" />}
      {children}
    </button>
  );
}

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-xs text-slate-500">{children}</p>;
}

// ---------------------------------------------------------------- Step 1: business

const categoryInfo: Record<Category, { icon: LucideIcon; text: string }> = {
  Restaurant: { icon: UtensilsCrossed, text: "Dining, bistros, fine dining" },
  Cafe: { icon: Coffee, text: "Coffee shops, tea rooms" },
  Hotel: { icon: Hotel, text: "Hotels, boutique stays" },
  Resort: { icon: Palmtree, text: "Resorts, spas, retreats" },
  Bakery: { icon: Croissant, text: "Bakeries, patisseries" },
  "Cloud Kitchen": { icon: ChefHat, text: "Delivery-only kitchens" },
  "Other Hospitality Business": { icon: Store, text: "Bars, homestays, caterers…" },
};

export function BusinessInfoSection({ value, onChange, errors = {} }: SectionProps) {
  const b = value.business;
  const set = (patch: Partial<BusinessProfile["business"]>) => onChange({ ...value, business: { ...b, ...patch } });
  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="biz-name">Business name</Label>
        <Input id="biz-name" value={b.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Ganga View Retreat" maxLength={120} aria-invalid={!!errors.name} autoComplete="organization" />
        <FieldError>{errors.name}</FieldError>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">What kind of business is it?</legend>
        <div role="radiogroup" aria-label="Business category" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <ChoiceCard key={c} selected={b.category === c} onClick={() => set({ category: c })} icon={categoryInfo[c].icon} title={c === "Other Hospitality Business" ? "Other hospitality" : c} text={categoryInfo[c].text} />
          ))}
        </div>
        <FieldError>{errors.category}</FieldError>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="biz-location" hint="Optional">Location</Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input id="biz-location" value={b.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Rishikesh, Uttarakhand" className="pl-9" maxLength={120} />
          </div>
          <Hint>City and area, so the AI can mention local events and seasons.</Hint>
        </div>
        <div>
          <Label htmlFor="biz-website" hint="Optional">Website</Label>
          <div className="relative">
            <Globe2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input id="biz-website" value={b.website} onChange={(e) => set({ website: e.target.value })} onBlur={() => { const n = normaliseUrl(b.website); if (n) set({ website: n }); }} placeholder="www.yourbusiness.com" className="pl-9" inputMode="url" aria-invalid={!!errors.website} />
          </div>
          <FieldError>{errors.website}</FieldError>
        </div>
      </div>

      <div>
        <Label htmlFor="biz-desc" hint={`${b.description.length}/1000 · Optional`}>Describe your business in a few sentences</Label>
        <Textarea id="biz-desc" rows={3} value={b.description} onChange={(e) => set({ description: e.target.value })} maxLength={1000} placeholder="e.g. A riverside luxury hotel with yoga mornings, Ganga views and a rooftop café serving organic Himalayan food." aria-invalid={!!errors.description} />
        <Hint>What makes you special? Signature dishes, views, experiences — the AI uses this in every post.</Hint>
        <FieldError>{errors.description}</FieldError>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Step 2: brand

const personalityText: Record<Personality, string> = {
  Luxury: "Exclusive, refined, high-end",
  Elegant: "Graceful, sophisticated",
  Friendly: "Warm, welcoming, local",
  Modern: "Fresh, trendy, clean",
  Traditional: "Heritage, authentic, classic",
  Premium: "Quality-first, polished",
  Casual: "Relaxed, fun, easy-going",
};

const sampleLines: Record<string, string> = {
  "Short & punchy": "New on the menu. Made fresh. Book now →",
  "Warm storytelling": "Every morning our chef walks to the market before sunrise — this is what he brought back today…",
  "Clear & informative": "Our weekend brunch runs 9 AM–1 PM with vegetarian and vegan options. Reserve online.",
  "Fun with emojis": "Brunch o'clock 🥞☕ who's coming? Tag your crew 👇",
};

const PRESETS = [
  ["#8b5cf6", "#f59e0b"],
  ["#0f766e", "#fbbf24"],
  ["#1e3a8a", "#e2b04a"],
  ["#b91c1c", "#facc15"],
  ["#14532d", "#d6a75c"],
  ["#111827", "#c9a227"],
];

export function BrandSection({ value, onChange, uploadLogo, showPhotos = true }: SectionProps & { uploadLogo: (f: File) => Promise<{ path: string | null; url: string }>; showPhotos?: boolean }) {
  const br = value.brand;
  const set = (patch: Partial<BusinessProfile["brand"]>) => onChange({ ...value, brand: { ...br, ...patch } });
  const logoInput = useRef<HTMLInputElement>(null);
  const [logoBusy, setLogoBusy] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);

  const onLogo = async (file?: File) => {
    if (!file) return;
    setLogoBusy(true);
    setLogoError(null);
    try {
      const r = await uploadLogo(file);
      set({ logoPath: r.path, logoUrl: r.url });
    } catch (e) {
      setLogoError((e as Error).message);
    } finally {
      setLogoBusy(false);
      if (logoInput.current) logoInput.current.value = "";
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="space-y-7">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">Logo <span className="text-xs font-normal text-slate-500">· Optional</span></p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => logoInput.current?.click()}
              className="group grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-white/[0.03] transition hover:border-brand-400/60 cursor-pointer"
              aria-label={br.logoUrl ? "Change logo" : "Upload logo"}
            >
              {logoBusy ? (
                <Loader2 className="size-6 animate-spin text-brand-300" />
              ) : br.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={br.logoUrl} alt="Your logo" className="size-full bg-white object-contain p-1.5" />
              ) : (
                <ImagePlus className="size-6 text-slate-500 group-hover:text-brand-300" />
              )}
            </button>
            <div className="text-sm">
              <button type="button" onClick={() => logoInput.current?.click()} className="font-medium text-brand-300 hover:text-brand-200 cursor-pointer">
                {br.logoUrl ? "Change logo" : "Upload your logo"}
              </button>
              {br.logoUrl && (
                <button type="button" onClick={() => set({ logoPath: null, logoUrl: null })} className="ml-3 text-slate-500 hover:text-rose-300 cursor-pointer">Remove</button>
              )}
              <Hint>PNG, JPG, SVG or WebP · up to 5 MB · square works best</Hint>
              <FieldError>{logoError}</FieldError>
            </div>
            <input ref={logoInput} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">Brand colours</p>
          <div className="mb-3 flex flex-wrap gap-2" aria-label="Colour suggestions">
            {PRESETS.map(([a, b]) => (
              <button
                key={a + b}
                type="button"
                onClick={() => set({ primaryColor: a, secondaryColor: b })}
                aria-label={`Use colours ${a} and ${b}`}
                className={cn("flex overflow-hidden rounded-full border-2 transition cursor-pointer", br.primaryColor === a && br.secondaryColor === b ? "border-white" : "border-transparent hover:border-white/40")}
              >
                <span className="size-6" style={{ background: a }} />
                <span className="size-6" style={{ background: b }} />
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["primaryColor", "secondaryColor"] as const).map((k) => (
              <div key={k}>
                <Label htmlFor={k}>{k === "primaryColor" ? "Primary colour" : "Secondary colour"}</Label>
                <div className="flex gap-2">
                  <input id={k} type="color" value={br[k]} onChange={(e) => set({ [k]: e.target.value })} className="h-11 w-14 cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" />
                  <Input value={br[k]} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && set({ [k]: e.target.value })} aria-label={`${k === "primaryColor" ? "Primary" : "Secondary"} colour code`} maxLength={7} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-300">Brand personality</legend>
          <div role="radiogroup" aria-label="Brand personality" className="grid gap-2 sm:grid-cols-2">
            {PERSONALITIES.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={br.personality === p}
                onClick={() => set({ personality: p })}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left transition cursor-pointer",
                  br.personality === p ? "border-brand-400/70 bg-brand-500/15" : "border-white/10 hover:border-white/25",
                )}
              >
                <span className="flex items-center justify-between text-sm font-semibold text-white">
                  {p} {br.personality === p && <Check className="size-4 text-brand-300" />}
                </span>
                <span className="text-xs text-slate-400">{personalityText[p]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <Label htmlFor="writing-style">Preferred writing style</Label>
          <Select id="writing-style" value={br.writingStyle} onChange={(e) => set({ writingStyle: e.target.value })}>
            <option value="">Choose a style…</option>
            {WRITING_STYLES.map((w) => <option key={w}>{w}</option>)}
          </Select>
          {br.writingStyle && <Hint>Example: “{sampleLines[br.writingStyle]}”</Hint>}
        </div>

        {showPhotos && <PhotoUploads />}
      </div>

      <BrandPreview value={value} />
    </div>
  );
}

/** Live preview card that updates as the owner picks options. */
export function BrandPreview({ value }: { value: BusinessProfile }) {
  const { business: b, brand: br } = value;
  const line = sampleLines[br.writingStyle] ?? "Your posts will be written in your chosen style.";
  return (
    <div className="lg:sticky lg:top-6 lg:h-fit" aria-label="Live brand preview">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Live preview</p>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-2xl">
        <div className="relative h-24" style={{ background: `linear-gradient(120deg, ${br.primaryColor}, ${br.secondaryColor})` }}>
          <span className="absolute right-3 top-3 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">Instagram post</span>
        </div>
        <div className="relative -mt-8 px-4 pb-4">
          <div className="grid size-16 place-items-center overflow-hidden rounded-2xl border-4 border-navy-900 text-xl font-bold text-white" style={{ background: br.primaryColor }}>
            {br.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={br.logoUrl} alt="" className="size-full bg-white object-contain p-1" />
            ) : (
              (b.name || "?")[0].toUpperCase()
            )}
          </div>
          <p className="mt-2 font-semibold text-white">{b.name || "Your business"}</p>
          <p className="text-xs text-slate-400">{[b.category, b.location].filter(Boolean).join(" · ") || "Category · Location"}</p>
          {br.personality && <Badge tone="brand" className="mt-2">{br.personality}</Badge>}
          <p className="mt-3 rounded-xl bg-white/[0.04] p-3 text-sm text-slate-200">{line}</p>
          <span className="mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: br.secondaryColor }}>Book now</span>
        </div>
      </div>
    </div>
  );
}

const PHOTO_GROUPS = [
  { tag: "Brand", title: "Brand photos", text: "Team, exterior, ambience" },
  { tag: "Product", title: "Product photos", text: "Dishes, drinks, rooms, packages" },
  { tag: "Venue", title: "Hotel or restaurant photos", text: "Dining room, lobby, pool, views" },
];

/** Uploads straight to the Media Library, tagged so the AI and Design Studio can find them. */
export function PhotoUploads() {
  const media = useMedia();
  const input = useRef<HTMLInputElement>(null);
  const [tag, setTag] = useState("Brand");
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(tag);
    setProblem(null);
    const r = await media.upload(Array.from(files), tag);
    setBusy(null);
    if (r.problems.length) setProblem(r.problems.join(" "));
    if (input.current) input.current.value = "";
  };

  return (
    <div>
      <p className="mb-1 text-sm font-medium text-slate-300">Photos <span className="text-xs font-normal text-slate-500">· Optional — you can add more later in Media Library</span></p>
      <Hint>Real photos make AI posts far more convincing. Up to 50 MB each.</Hint>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {PHOTO_GROUPS.map((g) => {
          const items = media.items.filter((m) => m.tag === g.tag);
          return (
            <div key={g.tag} className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
              <p className="text-sm font-medium text-white">{g.title}</p>
              <p className="text-xs text-slate-500">{g.text}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {items.slice(0, 5).map((m) => (
                  <span key={m.id} className="size-10 overflow-hidden rounded-lg bg-white/5">
                    {m.url && m.type === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={m.name} className="size-full object-cover" />
                    ) : (
                      <Camera className="m-2.5 size-5 text-slate-500" />
                    )}
                  </span>
                ))}
                {items.length > 5 && <span className="grid size-10 place-items-center rounded-lg bg-white/5 text-xs text-slate-400">+{items.length - 5}</span>}
                <button
                  type="button"
                  onClick={() => {
                    setTag(g.tag);
                    setTimeout(() => input.current?.click(), 0);
                  }}
                  disabled={!!busy}
                  className="grid size-10 place-items-center rounded-lg border border-dashed border-white/20 text-slate-400 transition hover:border-brand-400/60 hover:text-brand-300 cursor-pointer disabled:opacity-50"
                  aria-label={`Add ${g.title.toLowerCase()}`}
                >
                  {busy === g.tag ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">{items.length} {items.length === 1 ? "photo" : "photos"}</p>
            </div>
          );
        })}
      </div>
      <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => add(e.target.files)} />
      <FieldError>{problem}</FieldError>
      {!media.live && <Hint><Upload className="mr-1 inline size-3" />Demo mode: photos are previewed only and not saved.</Hint>}
    </div>
  );
}

// ---------------------------------------------------------------- Step 3: audience

const audienceIcons: Record<string, LucideIcon> = {
  Families: Users,
  Couples: Heart,
  Tourists: Plane,
  "Business travellers": Briefcase,
  Students: GraduationCap,
  "Local customers": Home,
  "Luxury travellers": Gem,
  "International visitors": Globe2,
};

export function AudienceSection({ value, onChange }: SectionProps) {
  const a = value.audiences;
  const [custom, setCustom] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const set = (patch: Partial<BusinessProfile["audiences"]>) => onChange({ ...value, audiences: { ...a, ...patch } });
  const addCustom = () => {
    const v = custom.trim();
    if (!v) return;
    if (v.length > 60) return setErr("Please keep it under 60 characters.");
    const all = [...a.selected, ...a.custom].map((x) => x.toLowerCase());
    if (all.includes(v.toLowerCase())) return setErr("You've already added that one.");
    if (a.custom.length >= 10) return setErr("You can add up to 10 custom audiences.");
    set({ custom: [...a.custom, v] });
    setCustom("");
    setErr(null);
  };

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Ideal customers" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {AUDIENCES.map((x) => (
          <ChoiceCard key={x} multi selected={a.selected.includes(x)} onClick={() => set({ selected: toggle(a.selected, x) })} icon={audienceIcons[x] ?? Users} title={x} />
        ))}
      </div>
      <div>
        <Label htmlFor="custom-audience" hint="Optional">Add your own</Label>
        <div className="flex gap-2">
          <Input
            id="custom-audience"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="e.g. Yoga retreat guests, Office lunch crowd"
            maxLength={60}
          />
          <button type="button" onClick={addCustom} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-medium text-white hover:bg-white/15 cursor-pointer">
            <Plus className="size-4" /> Add
          </button>
        </div>
        <FieldError>{err}</FieldError>
        {a.custom.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {a.custom.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/50 bg-brand-500/15 py-1.5 pl-3.5 pr-2 text-sm text-white">
                {c}
                <button type="button" onClick={() => set({ custom: a.custom.filter((x) => x !== c) })} aria-label={`Remove ${c}`} className="rounded-full p-0.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer">
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Step 4: goals

const goalIcons: LucideIcon[] = [UtensilsCrossed, Hotel, Store, Heart, Gem, Users, Croissant, Globe2];

export function GoalsSection({ value, onChange }: SectionProps) {
  return (
    <div role="group" aria-label="Marketing goals" className="grid gap-3 sm:grid-cols-2">
      {GOALS.map((g, i) => (
        <ChoiceCard key={g} multi selected={value.goals.includes(g)} onClick={() => onChange({ ...value, goals: toggle(value.goals, g) })} icon={goalIcons[i]} title={g} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Step 5: social accounts

export function SocialSection({ value, onChange, errors = {} }: SectionProps) {
  const set = (platform: SocialPlatform, url: string) => {
    const socials = { ...value.socials };
    if (url) socials[platform] = { url, status: socials[platform]?.status ?? "url_saved" };
    else delete socials[platform];
    onChange({ ...value, socials });
  };
  const websiteOk = Boolean(value.business.website && normaliseUrl(value.business.website));

  return (
    <div className="space-y-3">
      {SOCIAL_PLATFORMS.map((p) => {
        const s = value.socials[p.id];
        const status = s?.status === "connected" ? "connected" : s?.url ? "saved" : "none";
        return (
          <div key={p.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor={`social-${p.id}`} className="flex items-center gap-2 text-sm font-semibold text-white">
                <Link2 className="size-4 text-brand-300" /> {p.label}
              </label>
              <StatusPill status={status} />
            </div>
            <Input
              id={`social-${p.id}`}
              value={s?.url ?? ""}
              onChange={(e) => set(p.id, e.target.value)}
              onBlur={() => {
                const r = s?.url ? normaliseSocial(p.id, s.url) : null;
                if (r && "url" in r && r.url) set(p.id, r.url);
              }}
              placeholder={p.id === "instagram" ? "https://instagram.com/yourbusiness or @yourbusiness" : p.example}
              inputMode="url"
              aria-invalid={!!errors[p.id]}
            />
            <FieldError>{errors[p.id]}</FieldError>
          </div>
        );
      })}

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="social-website" className="flex items-center gap-2 text-sm font-semibold text-white">
            <Building2 className="size-4 text-brand-300" /> Website
          </label>
          <StatusPill status={websiteOk ? "saved" : "none"} />
        </div>
        <Input
          id="social-website"
          value={value.business.website}
          onChange={(e) => onChange({ ...value, business: { ...value.business, website: e.target.value } })}
          placeholder="www.yourbusiness.com"
          inputMode="url"
          aria-invalid={!!errors.website}
        />
        <Hint>Same website as in Business information — changing it here updates it there.</Hint>
        <FieldError>{errors.website}</FieldError>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: "none" | "saved" | "connected" }) {
  if (status === "connected") return <Badge tone="success">● Connected</Badge>;
  if (status === "saved") return <Badge tone="info">Link saved · not connected</Badge>;
  return <Badge>Not added</Badge>;
}

// ---------------------------------------------------------------- Step 6: AI personalisation

export function AISection({ value, onChange }: SectionProps) {
  const ai = value.ai;
  const set = (patch: Partial<BusinessProfile["ai"]>) => onChange({ ...value, ai: { ...ai, ...patch } });
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="ai-language">Content language</Label>
          <Select id="ai-language" value={ai.language} onChange={(e) => set({ language: e.target.value })}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="ai-frequency">How often do you want to post?</Label>
          <Select id="ai-frequency" value={ai.frequency} onChange={(e) => set({ frequency: e.target.value })}>
            {FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
          </Select>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">Marketing tone</legend>
        <div role="radiogroup" aria-label="Marketing tone" className="grid gap-2 sm:grid-cols-3">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={ai.tone === t}
              onClick={() => set({ tone: t })}
              className={cn("rounded-xl border px-4 py-3 text-left transition cursor-pointer", ai.tone === t ? "border-brand-400/70 bg-brand-500/15" : "border-white/10 hover:border-white/25")}
            >
              <span className="block text-sm font-semibold text-white">{t}</span>
              <span className="text-xs text-slate-400">
                {t === "Soft & subtle" ? "Inspire first, sell gently" : t === "Balanced" ? "Story + a clear invitation" : "Offers, urgency, “Book now”"}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">What kind of content do you like? <span className="text-xs font-normal text-slate-500">· pick any</span></legend>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPES.map((c) => <Chip key={c} selected={ai.contentTypes.includes(c)} onClick={() => set({ contentTypes: toggle(ai.contentTypes, c) })}>{c}</Chip>)}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">Where do you post?</legend>
        <div className="flex flex-wrap gap-2">
          {AI_PLATFORMS.map((c) => <Chip key={c} selected={ai.platforms.includes(c)} onClick={() => set({ platforms: toggle(ai.platforms, c) })}>{c}</Chip>)}
        </div>
      </fieldset>
    </div>
  );
}
