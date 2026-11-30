import type { AssistantMode } from "./prompts";
import type { BusinessProfile } from "@/lib/business/types";

/**
 * DEMO MODE replies.
 * Used when no ANTHROPIC_API_KEY is set, so the interface can be tested end-to-end.
 * These are templates, not real AI — the UI labels them clearly as "Demo reply".
 */

function pick(prompt: string) {
  const p = prompt.toLowerCase();
  if (/(reel|video|tiktok|cinematic)/.test(p)) return "reel";
  if (/(week|plan|calendar|schedule)/.test(p)) return "plan";
  if (/(hotel|resort|stay|room|spa)/.test(p)) return "hotel";
  if (/(festival|christmas|diwali|easter|new year|valentine|holiday)/.test(p)) return "festival";
  return "posts";
}

export function demoReply(prompt: string, mode: AssistantMode, profile?: BusinessProfile | null) {
  const name = profile?.business.name || "your business";
  const where = profile?.business.location ? ` in ${profile.business.location}` : "";
  let kind = mode === "reel" ? "reel" : mode === "content" ? "posts" : pick(prompt);
  // AI memory in demo mode: a hotel or resort gets hotel-style answers by default.
  if (kind === "posts" && mode === "chat" && ["Hotel", "Resort"].includes(profile?.business.category ?? "")) kind = "hotel";

  switch (kind) {
    case "reel":
      return `## 🎬 Cinematic Reel plan — ${name}

**Hook (0–2s):** Slow-motion close-up of the signature dish being plated, steam rising.
**On-screen text:** "The dish everyone in town is talking about…"

**Shot list (15 seconds)**
1. 0–2s — Macro shot of sauce pour (slow motion)
2. 2–5s — Chef's hands finishing the plate, warm side light
3. 5–9s — Guest's first bite and reaction, shallow depth of field
4. 9–12s — Wide shot of the dining room at golden hour
5. 12–15s — Logo + "Book your table — link in bio"

**Music mood:** Warm, modern lo-fi jazz, 90 BPM
**Caption:** Some flavours are worth the trip. ✨ Reserve tonight — link in bio.
**Hashtags:** #FoodieReels #ChefLife #DinnerGoals #LocalEats #FoodLovers

**Next step:** Upload 5–6 clips to the Media Library and I'll match them to this shot list.`;

    case "plan":
      return `## 📅 Weekly marketing plan — ${name}

| Day | Platform | Content |
|---|---|---|
| Mon | Instagram | Carousel: "This week's chef specials" |
| Tue | Facebook | Lunch offer post + booking link |
| Wed | TikTok | Behind-the-scenes kitchen reel |
| Thu | Google Business | Weekend hours & events update |
| Fri | Instagram Story | Countdown sticker for Friday night |
| Sat | Instagram Reel | Guest experience montage |
| Sun | WhatsApp | Thank-you message + next week teaser |

**Goal for the week:** +15% weekend bookings.
**Next step:** Approve this plan and I'll generate every post and add it to your calendar.`;

    case "hotel":
      return `## 🏨 Campaign for ${name}${where} — "Escape the Ordinary"

**Objective:** Increase direct weekend bookings by 25% in 4 weeks.
**Audience:** Couples 28–45 within a 3-hour drive.

**Offer:** Stay 2 nights, get a sunset dinner + late checkout.

**Content pillars**
- Room reveals with slow cinematic pans
- "A day at the resort" story series
- Guest reviews turned into quote graphics

**Sample caption:** Wake up to the sound of waves 🌊 Book 2 nights, and dinner at sunset is on us. Link in bio.

**Next step:** Set a campaign budget in the Campaign Manager and I'll build the ad set.`;

    case "festival":
      return `## 🎉 Festival promotion pack — ${name}

**1. Announcement post**
Celebrate the season with us! 🎄 Our festive menu is here — limited seats, unforgettable flavours. Book now!
#FestiveDining #HolidayFeast #CelebrateTogether

**2. Countdown story (5 days)** — Daily sneak peek of one dish with a "Book" link sticker.

**3. Early-bird offer** — 10% off bookings made before the 15th. Code: FESTIVE10

**4. Thank-you post** — Photo collage of guests + a heartfelt message from the team.

**Next step:** Choose the dates and I'll schedule all 4 pieces in your calendar.`;

    default:
      return `## 📸 3 Instagram posts — ${name}

**1. Signature dish spotlight**
Meet the plate that keeps our guests coming back. 😍 Handmade, seasonal and full of flavour. Tag someone you'd share this with!
#FoodPhotography #SignatureDish #EatLocal #Foodie
*Visual idea:* Top-down shot on a dark stone table.

**2. Meet the team**
Behind every great meal is a team that cares. 👨‍🍳 Say hello to the people who make the magic happen.
#BehindTheScenes #ChefLife #TeamWork
*Visual idea:* Candid kitchen photo, warm tones.

**3. Weekend invitation**
Your weekend plans just got delicious. 🍷 Reserve your table — link in bio.
#WeekendVibes #DinnerDate #TableForTwo
*Visual idea:* Golden-hour photo of the dining room.

**Next step:** Want me to add these to your calendar for Tue, Thu and Sat?`;
  }
}
