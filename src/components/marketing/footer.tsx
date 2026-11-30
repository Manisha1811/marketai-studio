import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { contact } from "@/lib/contact";

const columns = [
  { title: "Product", links: [["Features", "/#features"], ["Pricing", "/#pricing"], ["How it works", "/#how-it-works"], ["Demo dashboard", "/dashboard"]] },
  { title: "Industries", links: [["Restaurants", "/#industries"], ["Hotels", "/#industries"], ["Cafes", "/#industries"], ["Resorts", "/#industries"]] },
  { title: "Support", links: [["Contact us", "/contact"], ["Customer support", "/contact#support"], ["FAQ", "/#faq"], ["Log in", "/login"]] },
];

export function Footer() {
  return (
    <footer className="border-t border-white/5 px-4 py-14 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate-400">{contact.tagline}</p>
          <address className="mt-6 space-y-3 text-sm not-italic">
            <a href={contact.emailHref} className="flex items-center gap-3 text-slate-300 transition hover:text-white">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-500/10 text-brand-300"><Mail className="size-4" aria-hidden /></span>
              <span>
                <span className="block text-xs text-slate-500">Email</span>
                {contact.email}
              </span>
            </a>
            <a href={contact.phoneHref} className="flex items-center gap-3 text-slate-300 transition hover:text-white">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-500/10 text-brand-300"><Phone className="size-4" aria-hidden /></span>
              <span>
                <span className="block text-xs text-slate-500">Phone</span>
                {contact.phone}
              </span>
            </a>
          </address>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-white">{col.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-slate-400 transition hover:text-white">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/5 pt-8 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
        <p>© {new Date().getFullYear()} {contact.brand}. All rights reserved.</p>
        <p>
          <a href={contact.emailHref} className="hover:text-slate-300">{contact.email}</a>
          <span className="mx-2">·</span>
          <a href={contact.phoneHref} className="hover:text-slate-300">{contact.phone}</a>
        </p>
      </div>
    </footer>
  );
}
