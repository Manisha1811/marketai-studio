import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "success" | "warning" | "info" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-white/8 text-slate-300 ring-white/10",
  brand: "bg-brand-500/15 text-brand-300 ring-brand-400/25",
  success: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
  warning: "bg-amber-500/15 text-amber-300 ring-amber-400/25",
  info: "bg-sky-500/15 text-sky-300 ring-sky-400/25",
  danger: "bg-rose-500/15 text-rose-300 ring-rose-400/25",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Maps common status words to a badge colour. */
export function StatusBadge({ status }: { status: string }) {
  const tone: Tone =
    status === "Active" || status === "Published"
      ? "success"
      : status === "Scheduled"
        ? "info"
        : status === "Draft"
          ? "warning"
          : status === "Pending"
            ? "brand"
            : "neutral";
  return <Badge tone={tone}>{status === "Pending" ? "Needs approval" : status}</Badge>;
}

/** Marks something as not yet connected to a real service. */
export function DemoBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <Badge tone="warning" className="uppercase tracking-wide">
      {label}
    </Badge>
  );
}
