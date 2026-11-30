# MarketAI Studio

AI-powered marketing platform for restaurants, hotels, cafes and resorts.
**Stage 1: project foundation + complete frontend.**

## Start the app

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install        # 1. download dependencies (first time only)
npm run dev        # 2. start the development server
```

Open **http://localhost:3000** in your browser. Edits to files reload the page automatically.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Creates an optimised production build (also checks for errors) |
| `npm run start` | Runs the production build |
| `npm run lint` | Checks code quality |

## Demo mode vs live mode

The app works out of the box in **demo mode**: login accepts any email, data is sample data, and the AI gives template replies labelled “Demo reply”.

To turn on real services, copy `.env.example` to `.env.local` and fill in:

- `ANTHROPIC_API_KEY` → real Claude AI replies in the Assistant, Content Studio and Video Studio
- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` → reserved for the database/login step

Restart `npm run dev` after editing `.env.local`. **Settings → Integrations** shows what is connected.

## What is real vs placeholder

| Working now | Placeholder (later stages) |
|---|---|
| All 14 pages + navigation, responsive | Real user accounts (Supabase) |
| AI Assistant chat, Content & Video Studio generation (demo or live Claude) | Saving data permanently (database) |
| Campaigns, calendar, approvals, media uploads — in the current tab, reset on reload | Publishing to Instagram/Facebook/TikTok |
| Brand Profile — saved in your browser | Payments (Stripe), video rendering, image export |
| Contact page, support section, footer email/phone links | Contact form email delivery (form checks input, then offers to open the visitor's own email app) |

## Project structure

```
src/
├── app/                      Pages (each folder = a URL)
│   ├── page.tsx              Landing page  →  /
│   ├── contact/              Contact Us + customer support  →  /contact
│   ├── (auth)/               Login & signup (shared split-screen layout)
│   ├── (app)/                Dashboard area (shared sidebar + top bar)
│   │   ├── dashboard/  assistant/  content-studio/  video-studio/
│   │   ├── design-studio/  campaigns/  calendar/  media/  analytics/
│   │   ├── brand/  subscription/  settings/  reel-studio/ (→ video-studio)
│   │   └── loading.tsx       Skeleton shown while pages load
│   └── api/
│       ├── assistant/        POST: AI replies (Claude or demo)
│       └── status/           GET: which integrations are configured
├── components/
│   ├── ui/                   Reusable building blocks (Button, Card, Badge, Input, Modal, Toast…)
│   ├── layout/               Sidebar, Topbar, AppShell
│   ├── assistant/            Prompt box, chat, generator, AI reply formatter
│   ├── charts/               Bar / area charts
│   └── marketing/            Landing page pieces
└── lib/
    ├── ai/                   Claude client (server-only), prompts, demo replies
    ├── supabase/             Supabase config placeholder
    ├── nav.ts                Sidebar menu (single source of truth)
    ├── mock-data.ts          Sample data
    ├── plans.ts              Pricing plans
    ├── contact.ts            Official email & phone (edit here only)
    └── brand-store.ts        Brand profile storage
```

> Before launch: replace the example testimonial (login page) and the illustrative stats on the landing page with real customer results.
