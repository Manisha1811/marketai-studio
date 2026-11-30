import { Quote, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative flex flex-col px-4 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm animate-fade-up">{children}</div>
        </div>
        <p className="text-center text-xs text-slate-600">© {new Date().getFullYear()} MarketAI Studio</p>
      </div>

      {/* Visual panel (desktop) */}
      <div className="relative hidden overflow-hidden border-l border-white/5 bg-navy-900 lg:block">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute -left-20 top-10 size-96 rounded-full bg-brand-600/30 blur-[100px] animate-pulse-glow" />
        <div className="absolute bottom-0 right-0 size-80 rounded-full bg-accent-500/20 blur-[100px]" />
        <div className="relative flex h-full flex-col justify-center p-14">
          <div className="glass max-w-md rounded-2xl p-5 animate-float">
            <div className="flex items-center gap-2 text-sm text-brand-300"><Sparkles className="size-4" /> MarketAI just created</div>
            <p className="mt-3 text-white">🎄 Our Christmas Eve tasting menu is here — 7 courses, live jazz, and memories to keep.</p>
            <p className="mt-2 text-sm text-slate-400">#FestiveDining #LisbonEats #ChristmasEve</p>
          </div>
          <div className="mt-12 max-w-md">
            <Quote className="size-8 text-brand-400/60" />
            <p className="mt-3 text-2xl font-semibold leading-snug text-white">
              “We stopped paying an agency. Our bookings from Instagram doubled in two months.”
            </p>
            <p className="mt-4 text-slate-400">Example testimonial — replace with a real customer before launch</p>
          </div>
        </div>
      </div>
    </div>
  );
}
