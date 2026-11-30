"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { wait } from "@/lib/utils";
import { useBrand } from "@/lib/brand-store";
import { getSupabase } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/data/use-live-list";

/**
 * Login + Signup form.
 * - Live mode (Supabase configured): real accounts via Supabase Auth.
 * - Demo mode: any valid email + 8-character password opens the demo.
 */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const sb = getSupabase();
  const live = Boolean(sb);
  const signup = mode === "signup";
  const next = safeNext(params.get("next"));

  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);
  const { brand, save } = useBrand();

  useEffect(() => {
    if (params.get("error") === "link") setError("That link is invalid or has expired. Please try again.");
    if (params.get("reset") === "1") setInfo("Password updated. Please log in with your new password.");
  }, [params]);

  const callback = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    const businessName = String(f.get("business") ?? "").trim();
    const businessType = String(f.get("type") ?? "Restaurant");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (signup && businessName.length < 2) return setError("Please enter your business name.");
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (!sb) {
        // DEMO MODE
        await wait(800);
        if (signup) await save({ ...brand, name: businessName, type: businessType });
        router.push(signup ? "/brand" : next);
        return;
      }

      if (signup) {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            data: { business_name: businessName, business_type: businessType },
            emailRedirectTo: callback("/brand"),
          },
        });
        if (error) throw error;
        // If email confirmation is ON in Supabase, there is no session yet.
        if (!data.session) {
          setCheckEmail(email);
          setLoading(false);
          return;
        }
        router.replace("/brand");
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next);
      }
      router.refresh();
    } catch (err) {
      setError(authMessage(err));
      setLoading(false);
    }
  };

  const google = async () => {
    setError(null);
    setLoading(true);
    if (!sb) {
      await wait(600);
      router.push("/dashboard");
      return;
    }
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(next) } });
    if (error) {
      setError(authMessage(error));
      setLoading(false);
    }
  };

  const forgot = async () => {
    const email = (document.getElementById("email") as HTMLInputElement | null)?.value.trim() ?? "";
    if (!sb) return setError("Password reset is available once Supabase is connected.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Type your email address above first, then click “Forgot password?”.");
    setError(null);
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: callback("/reset-password") });
    if (error) setError(authMessage(error));
    else setInfo(`If an account exists for ${email}, we've sent a password reset link.`);
  };

  if (checkEmail)
    return (
      <div className="text-center animate-fade-up">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20">
          <MailCheck className="size-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-white">Check your email</h1>
        <p className="mt-2 text-slate-400">
          We sent a confirmation link to <span className="text-white">{checkEmail}</span>. Click it to activate your account — then you&apos;ll land straight in your Brand Profile.
        </p>
        <p className="mt-6 text-sm text-slate-500">
          Wrong address? <button onClick={() => setCheckEmail(null)} className="text-brand-300 hover:text-brand-200 cursor-pointer">Go back</button>
        </p>
      </div>
    );

  return (
    <>
      <h1 className="text-3xl font-bold text-white">{signup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-slate-400">
        {signup ? "Start your 14-day free trial. No card required." : "Log in to your marketing studio."}
      </p>

      {!live && (
        <div className="mt-6 flex gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] p-3 text-xs text-amber-200/90">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Demo mode: accounts aren&apos;t connected yet. Any email and an 8+ character password will let you in.
        </div>
      )}

      <Button type="button" variant="secondary" className="mt-6 w-full" onClick={google} disabled={loading}>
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
              <Input id="business" name="business" placeholder="The Golden Spoon" autoComplete="organization" required />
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
            <button type="button" onClick={forgot} className="text-xs text-brand-300 hover:text-brand-200 cursor-pointer">
              Forgot password?
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-300"><AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}</p>
        )}
        {info && (
          <p role="status" className="flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {info}</p>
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

/** Only allow redirects inside this website. */
function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

/** Supabase auth errors in plain English. */
function authMessage(e: unknown) {
  const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (/Invalid login credentials/i.test(msg)) return "Wrong email or password.";
  if (/Email not confirmed/i.test(msg)) return "Please confirm your email first — check your inbox for the link.";
  if (/already registered|already exists/i.test(msg)) return "An account with this email already exists. Try logging in.";
  if (/rate limit|too many/i.test(msg)) return "Too many attempts. Please wait a minute and try again.";
  if (/provider is not enabled/i.test(msg)) return "Google login isn't switched on yet. Use email and password for now.";
  return friendlyError(e);
}
