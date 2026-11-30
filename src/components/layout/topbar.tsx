"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, LifeBuoy, LogOut, Menu, Search, Settings, Sparkles, Store } from "lucide-react";
import { allNavItems } from "@/lib/nav";
import { useBusiness } from "@/lib/business/store";
import { signOut } from "@/lib/data/user";
import { cn } from "@/lib/utils";

const notifications = [
  { id: 1, text: "3 posts are waiting for your approval", href: "/dashboard#approvals" },
  { id: 2, text: "Your Christmas campaign reached 18.4K people", href: "/campaigns" },
  { id: 3, text: "New AI insight: post reels at 18:30 for +22% reach", href: "/analytics" },
];

/** Closes a dropdown when the user clicks outside of it. */
function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onOutside();
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);
  return ref;
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const router = useRouter();
  const { profile } = useBusiness();
  const brand = { name: profile.business.name || "Your business", type: profile.business.category, logo: profile.brand.logoUrl };
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<null | "bell" | "profile">(null);
  const close = () => setMenu(null);
  const bellRef = useClickOutside<HTMLDivElement>(() => menu === "bell" && close());
  const profileRef = useClickOutside<HTMLDivElement>(() => menu === "profile" && close());

  const results = query.trim()
    ? allNavItems.filter((i) => (i.label + i.description).toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : [];

  const initials = (brand.name ?? "MA")
    .split(" ")
    .filter((w) => w.length > 2 || /^[A-Z]/.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/5 bg-navy-950/75 px-4 backdrop-blur-xl sm:px-6">
      <button onClick={onMenu} className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden cursor-pointer" aria-label="Open menu">
        <Menu className="size-5" />
      </button>

      {/* Quick search across pages */}
      <div className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) {
              router.push(results[0].href);
              setQuery("");
            }
          }}
          placeholder="Search pages, tools…"
          aria-label="Search"
          className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-400/60 focus:outline-none"
        />
        {query && (
          <div className="absolute inset-x-0 top-12 overflow-hidden rounded-xl border border-white/10 bg-navy-850 shadow-2xl animate-fade-in">
            {results.length ? (
              results.map((r) => (
                <Link key={r.href} href={r.href} onClick={() => setQuery("")} className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-white/5">
                  <r.icon className="size-4 text-brand-300" aria-hidden />
                  <span className="text-white">{r.label}</span>
                  <span className="truncate text-slate-500">{r.description}</span>
                </Link>
              ))
            ) : (
              <p className="px-3 py-3 text-sm text-slate-400">No pages match “{query}”.</p>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Link
          href="/assistant"
          className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-500 px-3.5 py-2 text-sm font-medium text-white shadow-lg shadow-brand-600/25 transition hover:brightness-110 sm:inline-flex"
        >
          <Sparkles className="size-4" aria-hidden /> Ask AI
        </Link>

        <div ref={bellRef} className="relative">
          <button
            onClick={() => setMenu(menu === "bell" ? null : "bell")}
            className="relative rounded-xl p-2.5 text-slate-300 hover:bg-white/5 cursor-pointer"
            aria-label="Notifications"
            aria-expanded={menu === "bell"}
          >
            <Bell className="size-5" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-pink-400 ring-2 ring-navy-950" />
          </button>
          {menu === "bell" && (
            <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl border border-white/10 bg-navy-850 shadow-2xl animate-fade-in">
              <p className="border-b border-white/5 px-4 py-3 text-sm font-semibold text-white">Notifications</p>
              {notifications.map((n) => (
                <Link key={n.id} href={n.href} onClick={close} className="block px-4 py-3 text-sm text-slate-300 hover:bg-white/5">
                  {n.text}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button
            onClick={() => setMenu(menu === "profile" ? null : "profile")}
            className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-white/5 cursor-pointer"
            aria-label="Account menu"
            aria-expanded={menu === "profile"}
          >
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logo} alt="" className="size-8 rounded-lg bg-white object-contain" />
            ) : (
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-amber-400 to-pink-500 text-xs font-bold text-white">{initials || "MA"}</span>
            )}
            <span className="hidden text-left md:block">
              <span className="block max-w-36 truncate text-sm font-medium text-white">{brand.name}</span>
              <span className="block text-xs text-slate-500">{brand.type}</span>
            </span>
            <ChevronDown className={cn("hidden size-4 text-slate-500 transition md:block", menu === "profile" && "rotate-180")} aria-hidden />
          </button>
          {menu === "profile" && (
            <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-white/10 bg-navy-850 py-1 shadow-2xl animate-fade-in">
              {[
                { href: "/brand", label: "Business profile", icon: Store },
                { href: "/settings", label: "Settings", icon: Settings },
                { href: "/contact#support", label: "Help & support", icon: LifeBuoy },
              ].map((i) => (
                <Link key={i.href} href={i.href} onClick={close} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                  <i.icon className="size-4" aria-hidden /> {i.label}
                </Link>
              ))}
              <button
                onClick={() => {
                  close();
                  signOut();
                }}
                className="flex w-full items-center gap-2.5 border-t border-white/5 px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <LogOut className="size-4" aria-hidden /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
