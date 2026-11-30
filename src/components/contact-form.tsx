"use client";

import { useState } from "react";
import { AlertCircle, Copy, Info, Mail, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { contact, contactTopics, mailtoWith } from "@/lib/contact";

type Fields = { name: string; email: string; business: string; topic: string; message: string };
const empty: Fields = { name: "", email: "", business: "", topic: contactTopics[0], message: "" };

/**
 * Contact form.
 * Email delivery is NOT connected yet, so after checking the form we tell the visitor
 * plainly that it wasn't sent, and offer to open it in their own email app instead.
 */
export function ContactForm() {
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [loading, setLoading] = useState(false);
  const [notSent, setNotSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const subject = `[${f.topic}] Message from ${f.name || "website visitor"}`;
  const body = `${f.message}\n\n—\nName: ${f.name}\nEmail: ${f.email}${f.business ? `\nBusiness: ${f.business}` : ""}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) setErrors(data.errors ?? {});
      else if (data.sent) setNotSent(false); // future: show a real "sent" confirmation
      else setNotSent(true);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  if (notSent)
    return (
      <div className="animate-fade-up" role="status">
        <div className="flex gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.08] p-5">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden />
          <div>
            <p className="font-semibold text-white">Your message has not been sent yet</p>
            <p className="mt-1 text-sm text-slate-300">
              Our website email service isn&apos;t connected yet, so this form can&apos;t deliver messages. Your message is ready below — send it from your own email app, or call us.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-navy-900/60 p-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-slate-500">To: {contact.email}</p>
          <p className="mt-1 font-medium text-white">{subject}</p>
          <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap text-slate-400">{body}</p>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <a
            href={mailtoWith(subject, body)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 px-4 text-sm font-medium text-white shadow-lg shadow-brand-600/25 transition hover:brightness-110"
          >
            <Mail className="size-4" aria-hidden /> Open in my email app
          </a>
          <a
            href={contact.phoneHref}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/15"
          >
            <Phone className="size-4" aria-hidden /> Call {contact.phone}
          </a>
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`To: ${contact.email}\nSubject: ${subject}\n\n${body}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              } catch {
                /* clipboard blocked — the text is visible above to copy manually */
              }
            }}
          >
            <Copy className="size-3.5" /> {copied ? "Copied!" : "Copy message"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setNotSent(false)}>
            Edit message
          </Button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" id="c-name" error={errors.name}>
          <Input id="c-name" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} />
        </Field>
        <Field label="Email" id="c-email" error={errors.email}>
          <Input id="c-email" type="email" value={f.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} />
        </Field>
        <Field label="Business name" id="c-business" hint="Optional">
          <Input id="c-business" value={f.business} onChange={set("business")} autoComplete="organization" />
        </Field>
        <Field label="Topic" id="c-topic" error={errors.topic}>
          <Select id="c-topic" value={f.topic} onChange={set("topic")}>
            {contactTopics.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Message" id="c-message" error={errors.message}>
        <Textarea id="c-message" rows={5} value={f.message} onChange={set("message")} placeholder="How can we help?" aria-invalid={!!errors.message} />
      </Field>

      {failed && (
        <p role="alert" className="flex items-center gap-2 text-sm text-rose-300">
          <AlertCircle className="size-4" /> Couldn&apos;t reach the server. Please email {contact.email} directly.
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" loading={loading}>
        {!loading && <Send className="size-4" />} Continue
      </Button>
      <p className="text-center text-xs text-slate-500">
        Website email delivery is not connected yet — we&apos;ll help you send this from your own email app.
      </p>
    </form>
  );
}

function Field({ label, id, error, hint, children }: { label: string; id: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={id} hint={hint}>{label}</Label>
      {children}
      {error && <p className="mt-1.5 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
