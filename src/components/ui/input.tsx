import { cn } from "@/lib/utils";

const field =
  "w-full rounded-xl bg-navy-900/70 border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 transition focus:outline-none focus:border-brand-400/70 focus:ring-4 focus:ring-brand-500/15 disabled:opacity-60";

export function Label({ children, htmlFor, hint }: { children: React.ReactNode; htmlFor?: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-slate-300">
      <span>{children}</span>
      {hint && <span className="text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(field, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(field, "py-3 leading-relaxed resize-none", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(field, "h-11 cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
}

/** A row of selectable pills (used for platform / tone pickers). */
export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          role="radio"
          aria-checked={value === opt}
          onClick={() => onChange(opt)}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-sm transition cursor-pointer",
            value === opt
              ? "border-brand-400/60 bg-brand-500/15 text-white"
              : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200",
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer",
        checked ? "bg-brand-500" : "bg-white/15",
      )}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition", checked ? "translate-x-5.5" : "translate-x-0.5")} />
    </button>
  );
}
