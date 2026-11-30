"use client";

import { useEffect, useState } from "react";
import { KeyRound, LogOut, UserRound } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FieldError, FormMessage, PasswordChecklist, PasswordInput } from "@/components/auth/fields";
import { useBusiness } from "@/lib/business/store";
import { signOut, useUser } from "@/lib/data/user";
import { getSupabase } from "@/lib/supabase/client";
import { passwordIsValid } from "@/lib/supabase/config";

/** Settings → Account: personal details, password and log out. */
export function AccountSettings() {
  const toast = useToast();
  const { user, loading, live } = useUser();
  const biz = useBusiness();
  const [name, setName] = useState("");
  const [tz, setTz] = useState("Asia/Kolkata");
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (biz.ready) setName(biz.fullName || (user?.user_metadata?.full_name as string | undefined) || "");
    if (user?.user_metadata?.timezone) setTz(user.user_metadata.timezone as string);
  }, [biz.ready, biz.fullName, user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setNameError("Please enter your full name.");
    setNameError(null);
    setSaving(true);
    try {
      await biz.updateFullName(name.trim());
      const sb = getSupabase();
      if (sb) await sb.auth.updateUser({ data: { full_name: name.trim(), timezone: tz } });
      toast(live ? "Profile saved" : "Saved in this browser (demo)");
    } catch (err) {
      toast("Couldn't save your profile", { description: (err as Error).message, tone: "info" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2 animate-fade-in">
      <Card>
        <CardHeader title={<span className="flex items-center gap-2"><UserRound className="size-4 text-brand-300" /> Your profile</span>} description="Your personal details (your business details live in Business Profile)." />
        <CardBody>
          {live && (loading || !biz.ready) ? (
            <div className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
          ) : (
            <form onSubmit={saveProfile} noValidate className="space-y-4">
              <div>
                <Label htmlFor="fname">Full name</Label>
                <Input id="fname" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} aria-invalid={!!nameError} />
                <FieldError>{nameError}</FieldError>
              </div>
              <div>
                <Label htmlFor="acc-email" hint="Used to log in">Email</Label>
                <Input id="acc-email" type="email" value={live ? (user?.email ?? "") : "demo@marketai.studio"} readOnly className="opacity-70" />
              </div>
              <div>
                <Label htmlFor="tz">Time zone</Label>
                <Select id="tz" value={tz} onChange={(e) => setTz(e.target.value)}>
                  {["Asia/Kolkata", "Asia/Dubai", "Europe/London", "Europe/Lisbon", "Europe/Madrid", "America/New_York"].map((l) => <option key={l}>{l}</option>)}
                </Select>
              </div>
              <div className="flex justify-end">
                <Button type="submit" loading={saving}>Save changes</Button>
              </div>
            </form>
          )}
        </CardBody>
      </Card>

      <div className="space-y-6">
        <ChangePassword live={live} />
        <Card>
          <CardHeader title={<span className="flex items-center gap-2"><LogOut className="size-4 text-brand-300" /> Log out</span>} description="Sign out of MarketAI Studio on this device." />
          <CardBody>
            <Button variant="outline" onClick={() => signOut()}>Log out</Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function ChangePassword({ live }: { live: boolean }) {
  const toast = useToast();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ pw?: string; confirm?: string }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!passwordIsValid(pw)) errs.pw = "Your new password doesn't meet all the requirements.";
    if (pw !== confirm) errs.confirm = "The two passwords don't match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const sb = getSupabase();
    if (!sb) return setFailure("Password changes need Supabase to be connected.");
    setBusy(true);
    setFailure(null);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) {
      setFailure(/reauth|recent/i.test(error.message) ? "For your security, please log out and log in again, then change your password." : error.message);
      return;
    }
    setPw("");
    setConfirm("");
    toast("Password changed", { description: "Use your new password next time you log in." });
  };

  return (
    <Card>
      <CardHeader title={<span className="flex items-center gap-2"><KeyRound className="size-4 text-brand-300" /> Change password</span>} />
      <CardBody>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Label htmlFor="new-pw">New password</Label>
            <PasswordInput id="new-pw" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" invalid={!!errors.pw} disabled={!live} />
            <PasswordChecklist password={pw} />
            <FieldError>{errors.pw}</FieldError>
          </div>
          <div>
            <Label htmlFor="confirm-pw">Confirm new password</Label>
            <PasswordInput id="confirm-pw" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" invalid={!!errors.confirm} disabled={!live} />
            <FieldError>{errors.confirm}</FieldError>
          </div>
          {!live && <FormMessage tone="info">Password changes are available once accounts are connected (Supabase).</FormMessage>}
          {failure && <FormMessage tone="error">{failure}</FormMessage>}
          <div className="flex justify-end">
            <Button type="submit" loading={busy} disabled={!live}>Update password</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
