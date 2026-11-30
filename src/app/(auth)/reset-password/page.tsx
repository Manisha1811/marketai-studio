"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/data/use-live-list";

/** Users arrive here from the password-reset email (via /auth/callback). */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== String(f.get("confirm"))) return setError("The two passwords don't match.");
    const sb = getSupabase();
    if (!sb) return setError("Password reset is available once Supabase is connected.");
    setLoading(true);
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      setError(/session/i.test(error.message) ? "This reset link has expired. Request a new one from the login page." : friendlyError(error));
      setLoading(false);
      return;
    }
    await sb.auth.signOut();
    router.replace("/login?reset=1");
  };

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Choose a new password</h1>
      <p className="mt-2 text-slate-400">Pick something at least 8 characters long.</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <div>
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required />
        </div>
        <div>
          <Label htmlFor="confirm">Confirm new password</Label>
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
        </div>
        {error && <p role="alert" className="flex items-start gap-2 text-sm text-rose-300"><AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>Update password</Button>
      </form>
    </>
  );
}
