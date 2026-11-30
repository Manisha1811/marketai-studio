import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown when a list has nothing in it yet. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center", className)}>
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-300 ring-1 ring-brand-400/20">
        <Icon className="size-6" aria-hidden />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}

/** A soft notice box for helpful tips or integration status. */
export function Notice({
  icon: Icon,
  title,
  children,
  tone = "brand",
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  tone?: "brand" | "warning";
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-4 text-sm",
        tone === "brand" ? "border-brand-400/20 bg-brand-500/[0.07]" : "border-amber-400/20 bg-amber-500/[0.07]",
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", tone === "brand" ? "text-brand-300" : "text-amber-300")} aria-hidden />
      <div>
        <p className="font-medium text-white">{title}</p>
        <div className="mt-0.5 text-slate-400">{children}</div>
      </div>
    </div>
  );
}
