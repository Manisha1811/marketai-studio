"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { passwordRules, supabaseKey, supabaseUrl } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

/** Password box with a show / hide button. */
export function PasswordInput({ id, name, autoComplete, invalid, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} aria-invalid={invalid} className="pr-11" maxLength={72} {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

/** Live checklist of password requirements. */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-3" aria-label="Password requirements">
      {passwordRules.map((r) => {
        const ok = r.test(password);
        return (
          <li key={r.id} className={cn("flex items-center gap-1.5 transition", ok ? "text-emerald-300" : "text-slate-500")}>
            <span className={cn("grid size-4 place-items-center rounded-full", ok ? "bg-emerald-500/20" : "bg-white/5")}>
              {ok && <Check className="size-3" />}
            </span>
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"><AlertCircle className="size-3.5 shrink-0" /> {children}</p>;
}

export function FormMessage({ tone, children }: { tone: "error" | "success" | "info"; children: React.ReactNode }) {
  const Icon = tone === "error" ? AlertCircle : tone === "success" ? CheckCircle2 : Info;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-xl border p-3 text-sm",
        tone === "error" && "border-rose-400/25 bg-rose-500/[0.08] text-rose-200",
        tone === "success" && "border-emerald-400/25 bg-emerald-500/[0.08] text-emerald-200",
        tone === "info" && "border-brand-400/25 bg-brand-500/[0.08] text-slate-200",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/** Shown instead of a fake login when Supabase isn't configured. */
export function AccountsNotConnected() {
  return (
    <div className="mt-6 space-y-4">
      <FormMessage tone="info">
        <p className="font-medium text-white">Accounts aren&apos;t switched on yet</p>
        <p className="mt-1 text-slate-300">
          This copy of MarketAI Studio isn&apos;t connected to Supabase, so real sign-up and login are turned off. Follow
          “Connect Supabase” in the README to enable them.
        </p>
      </FormMessage>
      <div className="grid gap-2 sm:grid-cols-2">
        <Link href="/dashboard" className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 px-4 text-sm font-medium text-white shadow-lg shadow-brand-600/25 hover:brightness-110">
          Explore the demo
        </Link>
        <Link href="/onboarding" className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-medium text-white hover:bg-white/15">
          Try onboarding (demo)
        </Link>
      </div>
      <p className="text-center text-xs text-slate-500">The demo saves only in this browser.</p>
    </div>
  );
}

/** True when Google sign-in is switched on in the Supabase project. */
export function useGoogleEnabled() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!supabaseUrl) return;
    fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => setEnabled(Boolean(s?.external?.google)))
      .catch(() => setEnabled(false));
  }, []);
  return enabled;
}

export function GoogleIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  );
}

/** Supabase auth errors in plain English. */
export function authMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (/Invalid login credentials/i.test(msg)) return "Wrong email or password. Please try again.";
  if (/Email not confirmed/i.test(msg)) return "EMAIL_NOT_CONFIRMED";
  if (/already registered|already exists|user_already_exists/i.test(msg)) return "An account with this email already exists. Please log in instead.";
  if (/rate limit|too many|security purposes/i.test(msg)) return "Too many attempts. Please wait a minute and try again.";
  if (/provider is not enabled/i.test(msg)) return "Google sign-in isn't switched on. Please use email and password.";
  if (/weak|password should/i.test(msg)) return "Please choose a stronger password (8+ characters with letters and numbers).";
  if (/fetch|network/i.test(msg)) return "Can't reach the server. Check your internet connection and try again.";
  return msg || "Something went wrong. Please try again.";
}
