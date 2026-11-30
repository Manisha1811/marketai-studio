"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Toast = { id: number; title: string; description?: string; tone: "success" | "info" };
type ToastFn = (title: string, opts?: { description?: string; tone?: Toast["tone"] }) => void;

const ToastContext = createContext<ToastFn>(() => {});

/** Call `const toast = useToast(); toast("Saved!")` from any client component. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));

  const toast = useCallback<ToastFn>((title, opts) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, title, description: opts?.description, tone: opts?.tone ?? "success" }]);
    setTimeout(() => dismiss(id), 4000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6">
        {toasts.map((t) => {
          const Icon = t.tone === "success" ? CheckCircle2 : Info;
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-xl border border-white/10 bg-navy-800/95 p-4 shadow-2xl shadow-black/40 backdrop-blur"
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", t.tone === "success" ? "text-emerald-400" : "text-brand-300")} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm text-slate-400">{t.description}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-slate-500 hover:text-white cursor-pointer" aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
