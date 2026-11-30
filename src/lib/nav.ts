import {
  BarChart3,
  Bot,
  CalendarDays,
  Clapperboard,
  CreditCard,
  Home,
  Images,
  Megaphone,
  Palette,
  PenSquare,
  Settings,
  Store,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  badge?: string;
};

/** Single source of truth for the dashboard sidebar. */
export const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { label: "Home", href: "/dashboard", icon: Home, description: "Your marketing overview" },
      { label: "AI Assistant", href: "/assistant", icon: Bot, description: "Chat with your AI marketer", badge: "AI" },
    ],
  },
  {
    title: "Create",
    items: [
      { label: "Content Studio", href: "/content-studio", icon: PenSquare, description: "Posts, captions & copy" },
      { label: "Video Studio", href: "/video-studio", icon: Clapperboard, description: "Reels & short videos" },
      { label: "Design Studio", href: "/design-studio", icon: Palette, description: "Branded graphics" },
    ],
  },
  {
    title: "Plan & Grow",
    items: [
      { label: "Campaigns", href: "/campaigns", icon: Megaphone, description: "Run promotions" },
      { label: "Calendar", href: "/calendar", icon: CalendarDays, description: "Schedule content" },
      { label: "Media Library", href: "/media", icon: Images, description: "Photos & videos" },
      { label: "Analytics", href: "/analytics", icon: BarChart3, description: "Performance insights" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Business Profile", href: "/brand", icon: Store, description: "Business, brand, audience, goals & AI" },
      { label: "Subscription", href: "/subscription", icon: CreditCard, description: "Plan & billing" },
      { label: "Settings", href: "/settings", icon: Settings, description: "Preferences & integrations" },
    ],
  },
];

export const allNavItems = navSections.flatMap((s) => s.items);
