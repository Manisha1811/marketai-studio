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

With no settings, the app runs in **demo mode**: no login needed, sample data, nothing saved permanently.
Add keys to `.env.local` (copy `.env.example`) to go live. **Settings → Integrations** shows what is connected.

| Key | What it switches on |
|---|---|
| `ANTHROPIC_API_KEY` | Real Claude replies in the Assistant, Content Studio and Video Studio |
| `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Real accounts, saved data and file storage |

Restart `npm run dev` after editing `.env.local`.

## Connect Supabase (step by step)

1. **Create a project** at [supabase.com](https://supabase.com) → *New project*. Pick a region close to your customers and save the database password somewhere safe.
2. **Create the tables.** Open *SQL Editor* → *New query*, paste everything from `supabase/migrations/0001_init.sql`, click **Run**. You should see "Success. No rows returned".
3. **Copy your keys.** *Project Settings → API Keys*: copy the **Project URL** and the **Publishable key** into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcd1234.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Never use the *secret* / *service_role* key in this app.
4. **Set the website address.** *Authentication → URL Configuration*:
   - **Site URL**: `http://localhost:3000` while developing (your Vercel address later).
   - **Redirect URLs**: add `http://localhost:3000/**` and `https://YOUR-SITE.vercel.app/**`.
5. **Restart** `npm run dev`, open http://localhost:3000/signup and create an account. Supabase emails you a confirmation link.
6. **On Vercel:** add the same two variables under *Project → Settings → Environment Variables*, then redeploy.

Optional: *Authentication → Sign In / Providers → Google* to switch on "Continue with Google" (needs a Google Cloud OAuth client).

### What gets saved

| Data | Where |
|---|---|
| Accounts, login, password reset | Supabase Auth |
| Brand Profile (created automatically at signup) | `businesses` table |
| Campaigns | `campaigns` table |
| Calendar posts + Pending approvals (AI "Save draft" lands here) | `posts` table |
| Media Library files | private `media` storage bucket + `media` table |

Every table has Row Level Security: each user can only read and change their own data.

## What is real vs placeholder

| Working now | Placeholder (later stages) |
|---|---|
| All pages, navigation, responsive design | Publishing to Instagram/Facebook/TikTok |
| Accounts + saved data (with Supabase) | Analytics numbers (need social media connections) |
| AI Assistant, Content & Video Studio (demo or live Claude) | Payments (Stripe), video rendering, image export |
| Contact page, support section, footer email/phone links | Contact form email delivery (offers the visitor's own email app instead) |

## Project structure

```
supabase/migrations/          Database setup SQL (run once in Supabase)
src/
├── app/                      Pages (each folder = a URL)
│   ├── page.tsx              Landing page  →  /
│   ├── contact/              Contact Us + customer support  →  /contact
│   ├── (auth)/               Login, signup, reset-password (split-screen layout)
│   ├── (app)/                Dashboard area (shared sidebar + top bar)
│   │   ├── dashboard/  assistant/  content-studio/  video-studio/
│   │   ├── design-studio/  campaigns/  calendar/  media/  analytics/
│   │   ├── brand/  subscription/  settings/  reel-studio/ (→ video-studio)
│   │   └── loading.tsx       Skeleton shown while pages load
│   ├── auth/callback/        Finishes email confirmation, Google login, password reset
│   └── api/
│       ├── contact/          POST: checks contact form (email delivery not connected)
│       ├── assistant/        POST: AI replies (Claude or demo; login required when live)
│       └── status/           GET: which integrations are configured
├── components/
│   ├── ui/                   Reusable building blocks (Button, Card, Badge, Input, Modal, Toast…)
│   ├── layout/               Sidebar, Topbar, AppShell
│   ├── assistant/            Prompt box, chat, generator, AI reply formatter
│   ├── charts/               Bar / area charts
│   └── marketing/            Landing page pieces
├── middleware.ts             Login protection for dashboard pages
└── lib/
    ├── ai/                   Claude client (server-only), prompts, demo replies
    ├── supabase/             Supabase config + browser/server clients
    ├── data/                 Data hooks: campaigns, posts, media, user (Supabase or demo)
    ├── nav.ts                Sidebar menu (single source of truth)
    ├── mock-data.ts          Sample data
    ├── plans.ts              Pricing plans
    ├── contact.ts            Official email & phone (edit here only)
    └── brand-store.ts        Brand profile storage
```

> Before launch: replace the example testimonial (login page) and the illustrative stats on the landing page with real customer results.
