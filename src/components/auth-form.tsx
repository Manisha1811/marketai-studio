"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { getSupabase, pathAfterLogin, setRememberMe } from "@/lib/supabase/client";
import { passwordIsValid, safeNext } from "@/lib/supabase/config";
import { resetBusinessCache } from "@/lib/business/store";
import {
  AccountsNotConnected,
  authMessage,
  FieldError,
  FormMessage,
  GoogleIcon,
  PasswordChecklist,
  PasswordInput,
  useGoogleEnabled,
} from "@/components/auth/fields";

type Errors = Partial<Record<"fullName" | "email" | "password" | "confirm", string>>;
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

/**
 * Login + Signup with Supabase Auth.
 * If Supabase isn't configured, accounts are switched off (no fake logins).
 */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const sb = getSupabase();
  const signup = mode === "signup";
  const next = safeNext(params.get("next"));
  const googleEnabled = useGoogleEnabled();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success" | "info"; text: string } | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);

  useEffect(() => {
    if (params.get("error") === "link") setMessage({ tone: "error", text: "That link is invalid or has expired. Please try again." });
    if (params.get("reset") === "1") setMessage({ tone: "success", text: "Password updated. Please log in with your new password." });
    if (params.get("verified") === "1") setMessage({ tone: "success", text: "Email verified! Please log in to continue." });
  }, [params]);

  const callback = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  const validate = (): boolean => {
    const e: Errors = {};
    if (signup && fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!emailOk(email.trim())) e.email = "Please enter a valid email address, like you@business.com.";
    if (signup) {
      if (!passwordIsValid(password)) e.password = "Your password doesn't meet all the requirements below.";
      if (confirm !== password) e.confirm = "The two passwords don't match.";
    } else if (!password) e.password = "Please enter your password.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!sb) return;
    setMessage(null);
    setUnconfirmed(false);
    if (!validate()) return;
    setLoading(true);
    resetBusinessCache();

    try {
      if (signup) {
        const { data, error } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: callback("/onboarding") },
        });
        if (error) throw error;
        // Supabase hides whether an email exists; an empty identities list means "already registered".
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setErrors({ email: "An account with this email already exists. Please log in instead." });
          setLoading(false);
          return;
        }
        if (!data.session) {
          setCheckEmail(email.trim()); // email verification is switched on
          setLoading(false);
          return;
        }
        router.replace("/onboarding");
      } else {
        setRememberMe(remember);
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.replace(await pathAfterLogin(next));
      }
      router.refresh();
    } catch (err) {
      const m = authMessage(err);
      if (m === "EMAIL_NOT_CONFIRMED") {
        setUnconfirmed(true);
        setMessage({ tone: "info", text: "Please verify your email first — we sent you a link when you signed up." });
      } else if (/already exists/.test(m)) {
        setErrors({ email: m });
      } else {
        setMessage({ tone: "error", text: m });
      }
      setLoading(false);
    }
  };

  const google = async () => {
    if (!sb) return;
    setMessage(null);
    setLoading(true);
    setRememberMe(true);
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(signup ? "/onboarding" : next) } });
    if (error) {
      setMessage({ tone: "error", text: authMessage(error) });
      setLoading(false);
    }
  };

  if (checkEmail) return <CheckEmail email={checkEmail} onBack={() => setCheckEmail(null)} redirectTo={callback("/onboarding")} />;

  return (
    <>
      <h1 className="text-3xl font-bold text-white">{signup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-slate-400">
        {signup ? "Start your 14-day free trial. No card required." : "Log in to your marketing studio."}
      </p>

      {!sb ? (
        <AccountsNotConnected />
      ) : (
        <>
          {googleEnabled && (
            <>
              <Button type="button" variant="secondary" className="mt-6 w-full" onClick={google} disabled={loading}>
                <GoogleIcon /> Continue with Google
              </Button>
              <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
                <span className="h-px flex-1 bg-white/10" /> or with email <span className="h-px flex-1 bg-white/10" />
              </div>
            </>
          )}

          <form onSubmit={submit} className={googleEnabled ? "space-y-4" : "mt-8 space-y-4"} noValidate>
            {signup && (
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" placeholder="Priya Sharma" maxLength={120} aria-invalid={!!errors.fullName} />
                <FieldError>{errors.fullName}</FieldError>
              </div>
            )}
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@business.com" aria-invalid={!!errors.email} />
              <FieldError>
                {errors.email}
                {errors.email?.includes("already exists") && (
                  <>
                    {" "}
                    <Link href={`/login?email=${encodeURIComponent(email)}`} className="underline">Log in</Link>
                  </>
                )}
              </FieldError>
            </div>
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <label htmlFor="password" className="text-sm font-medium text-slate-300">Password</label>
                {!signup && (
                  <Link href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`} className="text-xs text-brand-300 hover:text-brand-200">
                    Forgot password?
                  </Link>
                )}
              </div>
              <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={signup ? "new-password" : "current-password"} placeholder="••••••••" invalid={!!errors.password} />
              {signup && <PasswordChecklist password={password} />}
              <FieldError>{errors.password}</FieldError>
            </div>
            {signup && (
              <div>
                <Label htmlFor="confirm">Confirm password</Label>
                <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Type it again" invalid={!!errors.confirm} />
                <FieldError>{errors.confirm}</FieldError>
              </div>
            )}

            {!signup && (
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-brand-500" />
                Remember me <span className="text-xs text-slate-500">(stay logged in on this device)</span>
              </label>
            )}

            {message && (
              <FormMessage tone={message.tone}>
                {message.text}
                {unconfirmed && <ResendButton email={email.trim()} redirectTo={callback("/onboarding")} />}
              </FormMessage>
            )}

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              {loading ? (signup ? "Creating your account…" : "Logging in…") : signup ? "Create account" : "Log in"}
            </Button>
            {signup && <p className="text-center text-xs text-slate-500">Next, we&apos;ll set up your business in about 3 minutes.</p>}
          </form>
        </>
      )}

      <p className="mt-6 text-center text-sm text-slate-400">
        {signup ? "Already have an account? " : "New to MarketAI? "}
        <Link href={signup ? "/login" : "/signup"} className="font-medium text-brand-300 hover:text-brand-200">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </>
  );
}

function ResendButton({ email, redirectTo }: { email: string; redirectTo: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  const resend = async () => {
    const sb = getSupabase();
    if (!sb || !email) return;
    setState("sending");
    const { error } = await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: redirectTo } });
    setState(error ? "error" : "sent");
    if (!error) setCooldown(60);
  };
  return (
    <span className="mt-2 block">
      <button type="button" onClick={resend} disabled={state === "sending" || cooldown > 0} className="font-medium text-brand-300 underline disabled:no-underline disabled:opacity-60 cursor-pointer">
        {state === "sending" ? "Sending…" : cooldown > 0 ? `Email sent — resend in ${cooldown}s` : "Resend verification email"}
      </button>
      {state === "error" && <span className="ml-2 text-rose-300">Couldn&apos;t send. Please try again shortly.</span>}
    </span>
  );
}

function CheckEmail({ email, onBack, redirectTo }: { email: string; onBack: () => void; redirectTo: string }) {
  return (
    <div className="text-center animate-fade-up">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20">
        <MailCheck className="size-7" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-white">Check your email</h1>
      <p className="mt-2 text-slate-400">
        We sent a verification link to <span className="text-white">{email}</span>. Click it and we&apos;ll take you straight to your business setup.
      </p>
      <ol className="mx-auto mt-6 max-w-xs space-y-2 text-left text-sm text-slate-300">
        <li>1. Open your inbox (check spam too)</li>
        <li>2. Click “Confirm your email”</li>
        <li>3. Set up your business — about 3 minutes</li>
      </ol>
      <div className="mt-6 text-sm text-slate-400">
        Didn&apos;t get it? <ResendButton email={email} redirectTo={redirectTo} />
      </div>
      <button onClick={onBack} className="mt-4 text-sm text-slate-500 hover:text-slate-300 cursor-pointer">Used the wrong email? Go back</button>
    </div>
  );
}
