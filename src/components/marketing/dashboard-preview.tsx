import { BarChart3, Bot, CalendarDays, Clapperboard, Home, Megaphone, PenSquare, Sparkles } from "lucide-react";

/** A static, decorative mock-up of the dashboard for the landing page hero. */
export function DashboardPreview() {
  const bars = [38, 52, 46, 68, 84, 100, 78];
  return (
    <div className="relative mx-auto max-w-6xl" aria-hidden>
      <div className="absolute -inset-x-10 -top-10 bottom-0 rounded-[40px] bg-gradient-to-r from-brand-600/30 via-accent-500/20 to-pink-500/20 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl gradient-border bg-navy-900/90 shadow-2xl shadow-black/50 sm:rounded-3xl">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <span className="size-3 rounded-full bg-rose-400/70" />
          <span className="size-3 rounded-full bg-amber-400/70" />
          <span className="size-3 rounded-full bg-emerald-400/70" />
          <span className="ml-4 hidden h-6 w-72 rounded-md bg-white/5 text-center text-[11px] leading-6 text-slate-500 sm:block">app.marketai.studio/dashboard</span>
        </div>
        <div className="flex">
          <div className="hidden w-48 shrink-0 space-y-1 border-r border-white/5 p-3 md:block">
            {[Home, Bot, PenSquare, Clapperboard, Megaphone, CalendarDays, BarChart3].map((I, i) => (
              <div key={i} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 ${i === 1 ? "bg-brand-500/15" : ""}`}>
                <I className={`size-3.5 ${i === 1 ? "text-brand-300" : "text-slate-600"}`} />
                <span className={`h-2 rounded-full ${i === 1 ? "w-16 bg-brand-300/60" : "w-20 bg-white/10"}`} />
              </div>
            ))}
          </div>
          <div className="flex-1 space-y-4 p-4 sm:p-6">
            <div className="rounded-xl gradient-border bg-gradient-to-br from-brand-700/30 to-transparent p-4">
              <p className="text-sm font-semibold text-white sm:text-base">Good evening, Alex 👋</p>
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-navy-950/60 p-3">
                <Sparkles className="size-4 shrink-0 text-brand-300" />
                <span className="truncate text-xs text-slate-300 sm:text-sm">Create a Christmas campaign for our rooftop restaurant…</span>
                <span className="ml-auto hidden rounded-lg bg-gradient-to-r from-brand-600 to-accent-500 px-3 py-1 text-xs text-white sm:block">Generate</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[["Reach", "48.2K", "+12%"], ["Engagement", "6.8%", "+1.2%"], ["Posts", "42", "+8"], ["Bookings", "186", "+23%"]].map(([l, v, c]) => (
                <div key={l} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] text-slate-500">{l}</p>
                  <p className="mt-1 text-lg font-bold text-white sm:text-xl">{v}</p>
                  <p className="text-[11px] text-emerald-400">{c}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4 lg:col-span-2">
                <p className="text-xs text-slate-400">Reach this week</p>
                <div className="mt-4 flex h-28 items-end gap-2 sm:h-36">
                  {bars.map((h, i) => (
                    <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-600 to-brand-400" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
              <div className="hidden space-y-2 rounded-xl border border-white/5 bg-white/[0.03] p-4 lg:block">
                <p className="text-xs text-slate-400">Pending approvals</p>
                {["Christmas carousel", "Kitchen reel", "Lunch story"].map((t) => (
                  <div key={t} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                    <span className="text-xs text-slate-300">{t}</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 text-[10px] text-emerald-300">Approve</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating cards */}
      <div className="absolute -left-4 top-1/3 hidden w-56 rounded-2xl glass p-3 shadow-2xl animate-float xl:block" style={{ animationDelay: "-2s" }}>
        <p className="flex items-center gap-1.5 text-[11px] text-brand-300"><Clapperboard className="size-3" /> Reel generated</p>
        <p className="mt-1.5 text-xs text-white">“Chef&apos;s truffle pasta” · 15s cinematic</p>
      </div>
      <div className="absolute -right-6 bottom-16 hidden w-52 rounded-2xl glass p-3 shadow-2xl animate-float xl:block">
        <p className="text-[11px] text-slate-400">Weekend bookings</p>
        <p className="mt-1 text-2xl font-bold text-white">+38%</p>
      </div>
    </div>
  );
}
