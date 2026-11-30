/**
 * DEMO DATA
 * Everything in this file is sample data so the UI looks realistic before
 * Supabase is connected. In a later step these will be replaced by database queries.
 */

export type Platform = "Instagram" | "Facebook" | "TikTok" | "Google" | "WhatsApp";
export type CampaignStatus = "Active" | "Scheduled" | "Draft" | "Completed";

export const business = {
  name: "The Golden Spoon",
  type: "Restaurant",
  location: "Lisbon, Portugal",
  plan: "Growth",
  owner: "Alex",
  initials: "GS",
};

export const overviewStats = [
  { label: "Total reach", value: 48230, change: 12.4, suffix: "" },
  { label: "Engagement rate", value: 6.8, change: 1.2, suffix: "%" },
  { label: "Posts published", value: 42, change: 8, suffix: "" },
  { label: "Bookings from social", value: 186, change: 23.1, suffix: "" },
];

export type Campaign = {
  id: string;
  name: string;
  goal: string;
  status: CampaignStatus;
  platforms: Platform[];
  start: string;
  end: string;
  budget: number;
  reach: number;
  progress: number;
};

export const campaigns: Campaign[] = [
  { id: "c1", name: "Christmas Eve Tasting Menu", goal: "Fill 120 seats on Dec 24", status: "Active", platforms: ["Instagram", "Facebook"], start: "2026-12-01", end: "2026-12-24", budget: 450, reach: 18400, progress: 42 },
  { id: "c2", name: "New Year's Rooftop Party", goal: "Sell 80 tickets", status: "Scheduled", platforms: ["Instagram", "TikTok"], start: "2026-12-10", end: "2026-12-31", budget: 600, reach: 0, progress: 0 },
  { id: "c3", name: "Weekday Lunch Special", goal: "+30% weekday covers", status: "Active", platforms: ["Google", "Facebook"], start: "2026-11-15", end: "2027-01-15", budget: 220, reach: 9300, progress: 58 },
  { id: "c4", name: "Valentine's Dinner for Two", goal: "60 couple bookings", status: "Draft", platforms: ["Instagram"], start: "2027-02-01", end: "2027-02-14", budget: 300, reach: 0, progress: 0 },
  { id: "c5", name: "Autumn Harvest Menu", goal: "Launch seasonal menu", status: "Completed", platforms: ["Instagram", "Facebook", "WhatsApp"], start: "2026-09-20", end: "2026-11-10", budget: 380, reach: 26100, progress: 100 },
];

export const recentActivity = [
  { id: "a1", text: "AI created 5 Instagram posts for “Christmas Eve Tasting Menu”", time: "12 min ago", kind: "ai" },
  { id: "a2", text: "Reel “Chef's Truffle Pasta” published to Instagram", time: "2 hours ago", kind: "publish" },
  { id: "a3", text: "Weekly plan approved for Dec 1 – Dec 7", time: "Yesterday", kind: "approve" },
  { id: "a4", text: "12 new photos uploaded to Media Library", time: "Yesterday", kind: "upload" },
  { id: "a5", text: "Google Business post reached 2,140 people", time: "2 days ago", kind: "insight" },
] as const;

export type PostStatus = "Draft" | "Pending" | "Scheduled" | "Published";

/** A post in the Content Calendar. status "Pending" = waiting for the owner's approval. */
export type CalendarPost = {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  title: string;
  content?: string;
  platform: Platform;
  status: PostStatus;
};

export const calendarPosts: CalendarPost[] = [
  { id: "k1", date: "2026-12-01", time: "12:00", title: "Christmas menu reveal", platform: "Instagram", status: "Scheduled" },
  { id: "k2", date: "2026-12-02", time: "18:30", title: "Behind the kitchen reel", platform: "TikTok", status: "Scheduled" },
  { id: "k3", date: "2026-12-04", time: "11:00", title: "Lunch special story", platform: "Facebook", status: "Draft" },
  { id: "k4", date: "2026-12-06", time: "19:00", title: "Weekend live music", platform: "Instagram", status: "Scheduled" },
  { id: "k5", date: "2026-12-10", time: "10:00", title: "NYE party tickets on sale", platform: "Instagram", status: "Draft" },
  { id: "k6", date: "2026-12-12", time: "13:00", title: "Google post: holiday hours", platform: "Google", status: "Scheduled" },
  { id: "k7", date: "2026-12-15", time: "20:00", title: "Customer review spotlight", platform: "Facebook", status: "Draft" },
  { id: "k8", date: "2026-11-27", time: "12:00", title: "Autumn menu last call", platform: "Instagram", status: "Published" },
  { id: "k9", date: "2026-11-29", time: "17:00", title: "Weekend brunch reel", platform: "TikTok", status: "Published" },
  // Waiting for approval (shown in the dashboard's "Pending approvals")
  { id: "p1", date: "2026-12-01", time: "12:00", title: "Christmas menu carousel", platform: "Instagram", status: "Pending", content: "🎄 Our Christmas Eve tasting menu is here — 7 courses, live jazz, and memories to keep. Limited seats!" },
  { id: "p2", date: "2026-12-02", time: "18:30", title: "Behind the kitchen reel", platform: "TikTok", status: "Pending", content: "From farm to fork in 15 seconds 👨‍🍳 Watch Chef Marco prepare our signature dish." },
  { id: "p3", date: "2026-12-03", time: "11:00", title: "Lunch special reminder", platform: "Facebook", status: "Pending", content: "Hungry? Our €14 weekday lunch is waiting — starter, main & coffee." },
];

export type MediaItem = {
  id: string;
  name: string;
  type: "image" | "video";
  tag: string;
  size: string;
  gradient: string;
  emoji: string;
  url?: string;
};

export const mediaItems: MediaItem[] = [
  { id: "m1", name: "truffle-pasta.jpg", type: "image", tag: "Food", size: "2.4 MB", gradient: "from-amber-500/40 to-rose-500/30", emoji: "🍝" },
  { id: "m2", name: "rooftop-sunset.jpg", type: "image", tag: "Venue", size: "3.1 MB", gradient: "from-orange-500/40 to-purple-600/40", emoji: "🌇" },
  { id: "m3", name: "chef-marco.mp4", type: "video", tag: "Team", size: "18 MB", gradient: "from-sky-500/30 to-indigo-600/40", emoji: "👨‍🍳" },
  { id: "m4", name: "cocktail-bar.jpg", type: "image", tag: "Drinks", size: "1.9 MB", gradient: "from-fuchsia-500/40 to-violet-600/40", emoji: "🍸" },
  { id: "m5", name: "dessert-plating.mp4", type: "video", tag: "Food", size: "22 MB", gradient: "from-pink-400/40 to-amber-400/30", emoji: "🍰" },
  { id: "m6", name: "dining-room.jpg", type: "image", tag: "Venue", size: "2.8 MB", gradient: "from-emerald-500/30 to-cyan-600/30", emoji: "🕯️" },
  { id: "m7", name: "coffee-latte-art.jpg", type: "image", tag: "Drinks", size: "1.2 MB", gradient: "from-yellow-700/40 to-orange-900/40", emoji: "☕" },
  { id: "m8", name: "pool-view.jpg", type: "image", tag: "Venue", size: "3.6 MB", gradient: "from-cyan-400/40 to-blue-700/40", emoji: "🏝️" },
];

export const weeklyReach = [
  { label: "Mon", value: 4200 },
  { label: "Tue", value: 5100 },
  { label: "Wed", value: 4800 },
  { label: "Thu", value: 6900 },
  { label: "Fri", value: 8800 },
  { label: "Sat", value: 10400 },
  { label: "Sun", value: 8030 },
];

export const monthlyFollowers = [
  { label: "Jun", value: 3120 },
  { label: "Jul", value: 3480 },
  { label: "Aug", value: 3910 },
  { label: "Sep", value: 4260 },
  { label: "Oct", value: 4890 },
  { label: "Nov", value: 5640 },
];

export const channelReach = [
  { label: "Instagram", value: 24100 },
  { label: "Facebook", value: 11200 },
  { label: "TikTok", value: 8400 },
  { label: "Google Business", value: 3600 },
  { label: "WhatsApp", value: 930 },
];

export const topContent = [
  { title: "Truffle pasta reel", platform: "Instagram", reach: 9420, engagement: 11.2 },
  { title: "Sunset rooftop carousel", platform: "Instagram", reach: 7310, engagement: 8.7 },
  { title: "Chef's table TikTok", platform: "TikTok", reach: 6180, engagement: 9.4 },
  { title: "Lunch special offer", platform: "Facebook", reach: 3940, engagement: 4.1 },
];
