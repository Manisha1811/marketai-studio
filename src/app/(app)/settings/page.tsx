"use client";

import { useState } from "react";
import { Bot, CheckCircle2, CircleDashed, Database, Globe, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { PageHeader, Tabs } from "@/components/ui/misc";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Switch } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { useIntegrationStatus } from "@/components/assistant/integration-status";
import { signOut, useUser } from "@/lib/data/user";
import { getSupabase } from "@/lib/supabase/client";

const tabs = ["Account", "Notifications", "Integrations", "Team"] as const;

const socials = ["Instagram", "Facebook", "TikTok", "Google Business Profile", "WhatsApp Business"];

export default function SettingsPage() {
  const toast = useToast();
  const status = useIntegrationStatus();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Account");
  const { user, loading: userLoading, live } = useUser();
  const [savingAccount, setSavingAccount] = useState(false);
  const [notif, setNotif] = useState({ approvals: true, weekly: true, insights: false, billing: true });

  return (
    <>
      <PageHeader title="Settings" description="Manage your account, notifications, connected services and team." />
      <Tabs tabs={tabs} value={tab} onChange={setTab} className="mb-6" />

      {tab === "Account" && (
        <Card className="max-w-3xl animate-fade-in">
          <CardHeader title="Account details" />
          <CardBody>
            {live && userLoading ? (
              <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
            ) : (
            <form
              key={user?.id ?? "demo"}
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const sb = getSupabase();
                if (!sb) {
                  toast("Not saved — demo mode", { description: "Connect Supabase to save account settings.", tone: "info" });
                  return;
                }
                const f = new FormData(e.currentTarget);
                setSavingAccount(true);
                const { error } = await sb.auth.updateUser({
                  data: { full_name: String(f.get("fname")).trim(), language: f.get("lang"), timezone: f.get("tz") },
                });
                setSavingAccount(false);
                if (error) toast("Couldn't save", { description: error.message, tone: "info" });
                else toast("Account settings saved");
              }}
            >
              <div><Label htmlFor="fname">Full name</Label><Input id="fname" name="fname" defaultValue={live ? (user?.user_metadata?.full_name ?? "") : "Alex Fernandes"} placeholder="Your name" /></div>
              <div>
                <Label htmlFor="email" hint={live ? "Login email" : undefined}>Email</Label>
                <Input id="email" type="email" value={live ? (user?.email ?? "") : "alex@goldenspoon.example"} readOnly className="opacity-70" />
              </div>
              <div>
                <Label htmlFor="lang">Language</Label>
                <Select id="lang" name="lang" defaultValue={user?.user_metadata?.language ?? "English"}>{["English", "Português", "Español", "Français", "Deutsch", "हिन्दी"].map((l) => <option key={l}>{l}</option>)}</Select>
              </div>
              <div>
                <Label htmlFor="tz">Time zone</Label>
                <Select id="tz" name="tz" defaultValue={user?.user_metadata?.timezone ?? "Asia/Kolkata"}>{["Asia/Kolkata", "Europe/Lisbon", "Europe/London", "Europe/Madrid", "America/New_York", "Asia/Dubai"].map((l) => <option key={l}>{l}</option>)}</Select>
              </div>
              <div className="flex flex-wrap justify-between gap-2 sm:col-span-2">
                <Button type="button" variant="ghost" onClick={() => signOut()}>Log out</Button>
                <Button type="submit" loading={savingAccount}>Save changes</Button>
              </div>
            </form>
            )}
          </CardBody>
        </Card>
      )}

      {tab === "Notifications" && (
        <Card className="max-w-3xl animate-fade-in">
          <CardHeader title="Email notifications" description="Choose what MarketAI emails you about." />
          <CardBody className="divide-y divide-white/5">
            {([
              ["approvals", "Content waiting for approval", "When the AI creates new posts for you to review"],
              ["weekly", "Weekly performance report", "Every Monday morning"],
              ["insights", "AI growth tips", "New opportunities spotted in your data"],
              ["billing", "Billing & invoices", "Receipts and renewal reminders"],
            ] as const).map(([k, title, desc]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="flex gap-3">
                  <Mail className="mt-0.5 size-4 text-slate-500" />
                  <div><p className="text-sm font-medium text-white">{title}</p><p className="text-xs text-slate-500">{desc}</p></div>
                </div>
                <Switch
                  label={title}
                  checked={notif[k]}
                  onChange={(v) => {
                    setNotif((n) => ({ ...n, [k]: v }));
                    toast(v ? "Notification on" : "Notification off", { description: title });
                  }}
                />
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "Integrations" && (
        <div className="grid max-w-5xl gap-6 lg:grid-cols-2 animate-fade-in">
          <Card>
            <CardHeader title="Core services" description="Status is read live from your server environment." />
            <CardBody className="space-y-3">
              {!status ? (
                <><Skeleton className="h-16" /><Skeleton className="h-16" /></>
              ) : (
                [
                  { name: "Anthropic Claude", desc: status.anthropic ? `Model: ${status.model}` : "Add ANTHROPIC_API_KEY to .env.local", ok: status.anthropic, icon: Bot },
                  { name: "Supabase", desc: status.supabase ? "Accounts, database & file storage connected" : "Add Supabase URL + publishable key to .env.local", ok: status.supabase, icon: Database },
                ].map((s) => (
                  <div key={s.name} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand-500/10 text-brand-300"><s.icon className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="truncate text-xs text-slate-500">{s.desc}</p>
                    </div>
                    {s.ok ? (
                      <Badge tone="success"><CheckCircle2 className="size-3" /> Connected</Badge>
                    ) : (
                      <Badge tone="warning"><CircleDashed className="size-3" /> Demo mode</Badge>
                    )}
                  </div>
                ))
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Social accounts" description="Publishing integrations — coming in a later step." />
            <CardBody className="space-y-2">
              {socials.map((s) => (
                <div key={s} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-slate-300"><Globe className="size-4 text-slate-500" /> {s}</span>
                  <Button size="sm" variant="outline" onClick={() => toast(`${s} connection coming soon`, { tone: "info", description: "Social publishing is part of a later development stage." })}>
                    Connect
                  </Button>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}

      {tab === "Team" && (
        <Card className="max-w-3xl animate-fade-in">
          <CardHeader
            title="Team members"
            action={<Button size="sm" onClick={() => toast("Team invites coming soon", { tone: "info", description: "Available on the Pro plan once accounts are live." })}><UserPlus className="size-3.5" /> Invite</Button>}
          />
          <CardBody className="space-y-2">
            {[
              { name: "Alex Fernandes", email: "alex@goldenspoon.example", role: "Owner" },
              { name: "Marta Silva", email: "marta@goldenspoon.example", role: "Editor" },
            ].map((m) => (
              <div key={m.email} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-xs font-bold text-white">
                  {m.name.split(" ").map((w) => w[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white">{m.name}</p>
                  <p className="truncate text-xs text-slate-500">{m.email}</p>
                </div>
                <Badge tone={m.role === "Owner" ? "brand" : "neutral"}>{m.role === "Owner" && <ShieldCheck className="size-3" />} {m.role}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </>
  );
}
