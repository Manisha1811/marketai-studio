import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CreditCard, LifeBuoy, Mail, MessageCircleQuestion, Phone, Wrench } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { ContactForm } from "@/components/contact-form";
import { contact } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${contact.brand} — email ${contact.email} or call ${contact.phone}.`,
};

const channels = [
  { icon: Mail, label: "Email us", value: contact.email, href: contact.emailHref, note: "Best for detailed questions and screenshots" },
  { icon: Phone, label: "Call us", value: contact.phone, href: contact.phoneHref, note: "Speak with the MarketAI Studio team" },
];

const supportTopics = [
  { icon: LifeBuoy, title: "Getting started", text: "Help setting up your Brand Profile, first campaign or content calendar.", subject: "Getting started help" },
  { icon: Wrench, title: "Technical support", text: "Something not working as expected? Tell us what happened and on which page.", subject: "Technical support request" },
  { icon: CreditCard, title: "Billing & plans", text: "Questions about plans, upgrades, invoices or cancelling your subscription.", subject: "Billing question" },
  { icon: MessageCircleQuestion, title: "Sales & demos", text: "Running a hotel group, chain or resort? Ask about the Pro plan and team features.", subject: "Sales enquiry" },
];

export default function ContactPage() {
  return (
    <div className="overflow-x-clip">
      <Navbar />

      <section className="relative px-4 pb-16 pt-32 sm:px-6 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[130px]" />
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300">
            <Mail className="size-3" /> Contact us
          </p>
          <h1 className="mt-4 text-4xl font-extrabold text-white sm:text-5xl">
            Let&apos;s talk about <span className="text-gradient">your marketing</span>
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Questions about {contact.brand}, pricing or your account? Reach our team by email or phone.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.35fr]">
          {/* Contact details */}
          <div className="space-y-4">
            {channels.map((c) => (
              <a key={c.label} href={c.href} className="group glass flex items-center gap-4 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-brand-400/30">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-700/30">
                  <c.icon className="size-5 text-white" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-slate-400">{c.label}</span>
                  <span className="block truncate text-lg font-semibold text-white">{c.value}</span>
                  <span className="block text-xs text-slate-500">{c.note}</span>
                </span>
                <ArrowRight className="size-4 text-slate-500 transition group-hover:translate-x-1 group-hover:text-brand-300" aria-hidden />
              </a>
            ))}

            <div className="glass rounded-2xl p-5">
              <p className="text-sm font-semibold text-white">Business information</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Company</dt><dd className="text-right text-slate-200">{contact.brand}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Service</dt><dd className="text-right text-slate-200">AI marketing software for hospitality</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Email</dt><dd className="text-right"><a href={contact.emailHref} className="text-brand-300 hover:text-brand-200">{contact.email}</a></dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Phone</dt><dd className="text-right"><a href={contact.phoneHref} className="text-brand-300 hover:text-brand-200">{contact.phone}</a></dd></div>
              </dl>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-3xl gradient-border bg-navy-900/80 p-6 shadow-2xl shadow-brand-900/20 sm:p-8">
            <h2 className="text-xl font-semibold text-white">Send us a message</h2>
            <p className="mt-1 mb-6 text-sm text-slate-400">Fill in the form and we&apos;ll prepare your message for {contact.email}.</p>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Customer support */}
      <section id="support" className="scroll-mt-24 border-t border-white/5 bg-navy-900/50 px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300">
              <LifeBuoy className="size-3" /> Customer support
            </p>
            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">How can we help?</h2>
            <p className="mt-3 text-slate-400">Pick a topic to start an email to our support team, already labelled so it reaches the right person faster.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {supportTopics.map((t) => (
              <a
                key={t.title}
                href={`${contact.emailHref}?subject=${encodeURIComponent(t.subject)}`}
                className="group glass flex flex-col rounded-2xl p-6 transition hover:-translate-y-1 hover:border-brand-400/30"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20"><t.icon className="size-5" aria-hidden /></span>
                <h3 className="mt-4 font-semibold text-white">{t.title}</h3>
                <p className="mt-2 flex-1 text-sm text-slate-400">{t.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-300">Email support <ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></span>
              </a>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl glass p-6 sm:flex-row">
            <div className="flex items-center gap-3">
              <BookOpen className="size-5 text-brand-300" aria-hidden />
              <p className="text-sm text-slate-300">Looking for quick answers? Check our frequently asked questions.</p>
            </div>
            <Link href="/#faq" className="inline-flex items-center gap-1 text-sm font-medium text-brand-300 hover:text-brand-200">
              Read the FAQ <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
