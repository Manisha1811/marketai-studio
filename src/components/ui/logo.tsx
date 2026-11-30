import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className, compact }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5", className)} aria-label="MarketAI Studio home">
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500 shadow-lg shadow-brand-600/30 transition group-hover:scale-105">
        <Sparkles className="size-5 text-white" aria-hidden />
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-white">
          MarketAI<span className="text-gradient"> Studio</span>
        </span>
      )}
    </Link>
  );
}
