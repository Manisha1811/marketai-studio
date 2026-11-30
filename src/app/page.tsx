import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarDays,
  Clapperboard,
  Coffee,
  Hotel,
  LifeBuoy,
  Mail,
  Megaphone,
  Phone,
  MessageSquareText,
  Palmtree,
  PenSquare,
  Rocket,
  Sparkles,
  Store,
  UtensilsCrossed,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { Pricing } from "@/components/marketing/pricing";
import { ButtonLink } from "@/components/ui/button";
import { Footer } from "@/components/marketing/footer";
import { contact } from "@/lib/contact";

const features = [
  { icon: Bot, title: "AI Marketing Assistant", text: "Tell it what you want in plain English. It plans, writes and organises your marketing like a full agency team." },
  { icon: PenSquare, title: "Content Studio", text: "On-brand captions, posts, offers and ad copy for Instagram, Facebook, TikTok and Google — in seconds." },
  { icon: Clapperboard, title: "Reel & Video Studio", text: "Cinematic Reel ideas with hooks, shot lists, on-screen text and music, ready to film on your phone." },
  { icon: Megaphone, title: "Campaign Manager", text: "Launch festive menus, room offers and events with goals, budgets and progress tracking." },
  { icon: CalendarDays, title: "Content Calendar", text: "See every post across every channel. Drag your week into shape and never miss a holiday again." },
  { icon: BarChart3, title: "Analytics & Insights", text: "Know what fills tables and rooms. AI turns your numbers into clear next steps." },
];

const steps = [
  { icon: Store, title: "Tell us about your business", text: "Add your name, menu, rooms, voice and audience. Takes 3 minutes." },
  { icon: MessageSquareText, title: "Ask MarketAI for anything", text: "“Promote our Christmas menu” or “Plan next week” — just type it." },
  { icon: Wand2, title: "Review & approve", text: "AI creates posts, reels and campaigns. You approve with one click." },
  { icon: Rocket, title: "Grow your bookings", text: "Publish on schedule and watch reach, engagement and bookings climb." },
];

const industries = [
  { icon: UtensilsCrossed, title: "Restaurants", points: ["Daily specials & menu launches", "Fill quiet weekday tables", "Turn reviews into social proof"], color: "from-amber-500/30 to-rose-500/20" },
  { icon: Hotel, title: "Hotels", points: ["Drive direct bookings, skip OTA fees", "Room tours & guest stories", "Seasonal packages that sell"], color: "from-sky-500/30 to-indigo-500/20" },
  { icon: Coffee, title: "Cafes", points: ["Morning rush promos", "Loyalty & new-drink launches", "Cosy, scroll-stopping content"], color: "from-yellow-600/30 to-orange-600/20" },
  { icon: Palmtree, title: "Resorts", points: ["Dream-worthy cinematic reels", "Spa, pool & activity campaigns", "Multi-language captions"], color: "from-emerald-500/30 to-cyan-500/20" },
];

const faqs = [
  { q: "Do I need any marketing experience?", a: "Not at all. MarketAI was built for busy owners. You describe what you want in normal words and the AI does the strategy, writing and planning for you." },
  { q: "Will the content sound like my business?", a: "Yes. Your Brand Profile — voice, audience, what makes you special — is used in every request, so posts sound like you, not like a robot." },
  { q: "Which platforms are supported?", a: "Instagram, Facebook, TikTok, Google Business Profile and WhatsApp. Direct publishing to each platform is on our roadmap." },
  { q: "Can I manage more than one location?", a: "Yes. The Growth plan includes 3 locations and Pro includes unlimited locations — perfect for hotel groups and restaurant chains." },
  { q: "Is there a free trial?", a: "Every plan starts with a 14-day free trial. No credit card required, cancel anytime." },
  { q: "Who owns the content the AI creates?", a: "You do. Everything MarketAI creates for your business is yours to use however you like." },
];

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300">
        <Sparkles className="size-3" /> {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">{title}</h2>
      <p className="mt-4 text-base text-slate-400 sm:text-lg">{text}</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <Navbar />

      {/* HERO */}
      <section className="relative pt-32 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[140px] animate-pulse-glow" />
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <a href="#features" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-xs text-slate-300 transition hover:border-brand-400/40 sm:text-sm animate-fade-up">
            <span className="rounded-full bg-gradient-to-r from-brand-500 to-accent-500 px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
            AI Reel Studio for hospitality <ArrowRight className="size-3.5" />
          </a>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-7xl animate-fade-up [animation-delay:80ms]">
            Your Entire Marketing Team. <span className="text-gradient">Powered by AI.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-xl animate-fade-up [animation-delay:160ms]">
            MarketAI Studio plans, writes and organises all the marketing for your restaurant, hotel, cafe or resort — posts, reels, campaigns and calendars — from one intelligent assistant.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-up [animation-delay:240ms]">
            <ButtonLink href="/signup" size="lg" className="w-full sm:w-auto">
              Get Started Free <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="/dashboard" size="lg" variant="secondary" className="w-full sm:w-auto">
              View live demo
            </ButtonLink>
          </div>
          <p className="mt-4 text-xs text-slate-500 animate-fade-up [animation-delay:300ms]">14-day free trial · No credit card required</p>
        </div>

        <div className="mt-16 px-4 sm:mt-20 sm:px-6 animate-fade-up [animation-delay:380ms]">
          <DashboardPreview />
        </div>

        <div className="mx-auto mt-16 max-w-5xl px-4 text-center sm:px-6">
          <p className="text-sm text-slate-500">Built for every kind of hospitality business</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-slate-500">
            {[["Fine dining", UtensilsCrossed], ["Boutique hotels", Hotel], ["Coffee shops", Coffee], ["Beach resorts", Palmtree], ["Bars & lounges", Sparkles]].map(([label, Icon]) => {
              const I = Icon as typeof Hotel;
              return <span key={label as string} className="flex items-center gap-2 text-sm font-medium"><I className="size-4" /> {label as string}</span>;
            })}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Features"
            title={<>Everything an agency does. <span className="text-gradient">In one app.</span></>}
            text="Replace scattered tools, freelancers and guesswork with one AI that understands hospitality."
          />
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="group glass relative overflow-hidden rounded-2xl p-7 transition duration-300 hover:-translate-y-1 hover:border-brand-400/30">
                <div aria-hidden className="absolute -right-10 -top-10 size-32 rounded-full bg-brand-500/0 blur-2xl transition group-hover:bg-brand-500/20" />
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/25 to-accent-500/15 text-brand-200 ring-1 ring-brand-400/20">
                  <f.icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-white/5 bg-navy-900/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="How it works" title="From idea to booked tables in 4 steps" text="No learning curve. If you can send a text message, you can run your marketing with MarketAI." />
          <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div aria-hidden className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-brand-400/40 to-transparent lg:block" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-xl shadow-brand-700/40 lg:mx-0">
                  <s.icon className="size-7 text-white" />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border border-white/10 bg-navy-900 text-xs font-bold text-white">{i + 1}</span>
                </div>
                <h3 className="mt-6 text-center text-lg font-semibold text-white lg:text-left">{s.title}</h3>
                <p className="mt-2 text-center text-sm text-slate-400 lg:text-left">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section id="industries" className="scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Built for hospitality" title={<>Made for restaurants, hotels <span className="text-gradient">& everything in between</span></>} text="MarketAI speaks your industry's language — covers, occupancy, seasons, festivals and guests." />
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((ind) => (
              <div key={ind.title} className="glass overflow-hidden rounded-2xl transition hover:-translate-y-1">
                <div className={`grid h-28 place-items-center bg-gradient-to-br ${ind.color}`}>
                  <ind.icon className="size-10 text-white/90" />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-white">{ind.title}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-400">
                    {ind.points.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-brand-400" /> {p}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 grid gap-5 rounded-3xl gradient-border bg-gradient-to-r from-brand-700/20 via-navy-900 to-accent-500/10 p-8 text-center sm:grid-cols-3">
            {[["10+ hrs", "saved every week on content"], ["3×", "more posts, with less effort"], ["24/7", "an AI marketer that never sleeps"]].map(([n, l]) => (
              <div key={n}>
                <p className="font-display text-4xl font-extrabold text-gradient">{n}</p>
                <p className="mt-1 text-sm text-slate-400">{l}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-slate-600">Illustrative targets — replace with real customer results before launch.</p>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-20 border-t border-white/5 bg-navy-900/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Pricing" title="Simple pricing. Cheaper than one freelancer." text="Start free for 14 days. Upgrade, downgrade or cancel anytime." />
          <Pricing />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions? Answered." text="Can't find what you need? Contact our support team by email or phone." />
          <div className="mt-12 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group glass rounded-2xl px-6 py-5 open:border-brand-400/30">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/5 text-lg leading-none text-brand-300 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER SUPPORT */}
      <section aria-labelledby="support-heading" className="px-4 pb-16 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 rounded-3xl glass p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20"><LifeBuoy className="size-6" aria-hidden /></span>
            <div>
              <h2 id="support-heading" className="text-xl font-semibold text-white">Customer support</h2>
              <p className="mt-1 text-sm text-slate-400">Questions before you start, or help with your account? Talk to the {contact.brand} team.</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
            <a href={contact.emailHref} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/15">
              <Mail className="size-4" aria-hidden /> {contact.email}
            </a>
            <a href={contact.phoneHref} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/15">
              <Phone className="size-4" aria-hidden /> {contact.phone}
            </a>
            <ButtonLink href="/contact">Contact us</ButtonLink>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-600 p-10 text-center sm:p-16">
          <div aria-hidden className="absolute inset-0 bg-grid opacity-30" />
          <div aria-hidden className="absolute -top-24 left-1/2 size-96 -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-5xl">Ready to hire your AI marketing team?</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80">Join hospitality businesses creating a month of marketing in an afternoon.</p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/signup" size="lg" variant="secondary" className="bg-white text-navy-900 hover:bg-white/90">Get Started Free <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink href="/dashboard" size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Explore the demo</ButtonLink>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
