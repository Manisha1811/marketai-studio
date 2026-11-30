"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { wait } from "@/lib/utils";
import { useBrand } from "@/lib/brand-store";

/**
 * Login + Signup form.
 * DEMO MODE: no real accounts yet — any valid email/password signs you in.
 * In the Supabase step this will call supabase.auth.signInWithPassword / signUp.
 */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signup = mode === "signup";
  const { brand, save } = useBrand();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setError(null);
    setLoading(true);
    await wait(800);
    if (signup) {
      const name = String(f.get("business") || "").trim();
      save({ ...brand, name: name || brand.name, type: String(f.get("type") || brand.type) });
    }
    router.push(signup ? "/brand" : "/dashboard");
  };

  return (
    <>
      <h1 className="text-3xl font-bold text-white">{signup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-slate-400">
        {signup ? "Start your 14-day free trial. No card required." : "Log in to your marketing studio."}
      </p>

      <div className="mt-6 flex gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] p-3 text-xs text-amber-200/90">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        Demo mode: accounts aren&apos;t connected yet. Any email and an 8+ character password will let you in.
      </div>

      <Button
        type="button"
        variant="secondary"
        className="mt-6 w-full"
        onClick={async () => {
          setLoading(true);
          await wait(600);
          router.push("/dashboard");
        }}
      >
        <svg className="size-4" viewBox="0 0 24 24" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" /></svg>
        Continue with Google
      </Button>

      <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-white/10" /> or with email <span className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {signup && (
          <>
            <div>
              <Label htmlFor="business">Business name</Label>
              <Input id="business" name="business" placeholder="The Golden Spoon" required />
            </div>
            <div>
              <Label htmlFor="type">Business type</Label>
              <Select id="type" name="type" defaultValue="Restaurant">
                {["Restaurant", "Hotel", "Cafe", "Resort", "Bar", "Other"].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </div>
          </>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@business.com" required />
        </div>
        <div>
          <Label htmlFor="password" hint={signup ? "8+ characters" : undefined}>Password</Label>
          <div className="relative">
            <Input id="password" name="password" type={show ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} placeholder="••••••••" required className="pr-11" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {!signup && (
          <div className="flex justify-end">
            <button type="button" onClick={() => setError("Password reset will be available once accounts are connected.")} className="text-xs text-brand-300 hover:text-brand-200 cursor-pointer">
              Forgot password?
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="flex items-center gap-2 text-sm text-rose-300"><AlertCircle className="size-4" /> {error}</p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {signup ? "Create account" : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {signup ? "Already have an account? " : "New to MarketAI? "}
        <Link href={signup ? "/login" : "/signup"} className="font-medium text-brand-300 hover:text-brand-200">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </>
  );
}
