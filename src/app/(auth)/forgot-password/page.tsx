"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { AccountsNotConnected, authMessage, FieldError, FormMessage } from "@/components/auth/fields";
import { getSupabase } from "@/lib/supabase/client";

function ForgotPassword() {
  const params = useSearchParams();
  const sb = getSupabase();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("Please enter a valid email address.");
    setError(null);
    setFailure(null);
    setLoading(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
    });
    setLoading(false);
    if (error) setFailure(authMessage(error));
    else setSent(true);
  };

  if (sent)
    return (
      <div className="text-center animate-fade-up">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20">
          <MailCheck className="size-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-white">Check your email</h1>
        <p className="mt-2 text-slate-400">
          If an account exists for <span className="text-white">{email.trim()}</span>, we&apos;ve sent a link to choose a new password. The link works for one hour.
        </p>
        <Link href="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm text-brand-300 hover:text-brand-200">
          <ArrowLeft className="size-4" /> Back to log in
        </Link>
      </div>
    );

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Forgot your password?</h1>
      <p className="mt-2 text-slate-400">No problem. Enter your email and we&apos;ll send you a reset link.</p>
      {!sb ? (
        <AccountsNotConnected />
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@business.com" aria-invalid={!!error} autoFocus />
            <FieldError>{error}</FieldError>
          </div>
          {failure && <FormMessage tone="error">{failure}</FormMessage>}
          <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-slate-400">
        Remembered it? <Link href="/login" className="font-medium text-brand-300 hover:text-brand-200">Log in</Link>
      </p>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ForgotPassword />
    </Suspense>
  );
}
