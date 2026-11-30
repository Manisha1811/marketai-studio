"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { AccountsNotConnected, authMessage, FieldError, FormMessage, PasswordChecklist, PasswordInput } from "@/components/auth/fields";
import { getSupabase } from "@/lib/supabase/client";
import { passwordIsValid } from "@/lib/supabase/config";

/** Users arrive here from the password-reset email (via /auth/callback). */
export default function ResetPasswordPage() {
  const router = useRouter();
  const sb = getSupabase();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    const errs: typeof errors = {};
    if (!passwordIsValid(password)) errs.password = "Your password doesn't meet all the requirements.";
    if (confirm !== password) errs.confirm = "The two passwords don't match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setFailure(null);
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      setFailure(/session|missing/i.test(error.message) ? "This reset link has expired. Please request a new one from “Forgot password”." : authMessage(error));
      setLoading(false);
      return;
    }
    await sb.auth.signOut();
    router.replace("/login?reset=1");
  };

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Choose a new password</h1>
      <p className="mt-2 text-slate-400">Make it something you haven&apos;t used before.</p>
      {!sb ? (
        <AccountsNotConnected />
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          <div>
            <Label htmlFor="password">New password</Label>
            <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" invalid={!!errors.password} />
            <PasswordChecklist password={password} />
            <FieldError>{errors.password}</FieldError>
          </div>
          <div>
            <Label htmlFor="confirm">Confirm new password</Label>
            <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" invalid={!!errors.confirm} />
            <FieldError>{errors.confirm}</FieldError>
          </div>
          {failure && <FormMessage tone="error">{failure}</FormMessage>}
          <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? "Saving…" : "Update password"}</Button>
        </form>
      )}
    </>
  );
}
