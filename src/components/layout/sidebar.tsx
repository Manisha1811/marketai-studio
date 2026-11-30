"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { navSections } from "@/lib/nav";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn("fixed inset-0 z-40 bg-navy-950/70 backdrop-blur-sm lg:hidden transition-opacity", open ? "opacity-100" : "pointer-events-none opacity-0")}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/5 bg-navy-900/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo href="/dashboard" />
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 lg:hidden cursor-pointer" aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {navSections.map((section) => (
            <div key={section.title} className="mt-5 first:mt-2">
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{section.title}</p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all",
                          active
                            ? "bg-gradient-to-r from-brand-500/20 to-brand-500/5 text-white"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100",
                        )}
                      >
                        {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand-400" />}
                        <Icon className={cn("size-[18px] shrink-0 transition", active ? "text-brand-300" : "text-slate-500 group-hover:text-slate-300")} aria-hidden />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-md bg-gradient-to-r from-brand-500 to-accent-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Upgrade card */}
        <div className="m-3 rounded-2xl gradient-border bg-gradient-to-br from-brand-600/20 via-navy-800 to-accent-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="size-4 text-brand-300" aria-hidden /> Growth plan
          </div>
          <p className="mt-1 text-xs text-slate-400">18 of 30 Reel scripts used this month.</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-brand-500 to-accent-400" />
          </div>
          <Link href="/subscription" onClick={onClose} className="mt-3 inline-block text-xs font-medium text-brand-300 hover:text-brand-200">
            Manage plan →
          </Link>
        </div>
      </aside>
    </>
  );
}
