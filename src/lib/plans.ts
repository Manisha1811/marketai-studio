export type Plan = {
  id: "starter" | "growth" | "pro";
  name: string;
  tagline: string;
  monthly: number;
  yearly: number; // price per month when billed yearly
  features: string[];
  popular?: boolean;
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For a single cafe or small restaurant",
    monthly: 29,
    yearly: 23,
    features: ["1 business location", "60 AI posts / month", "5 AI Reel scripts / month", "Content calendar", "Basic analytics"],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For busy restaurants and boutique hotels",
    monthly: 79,
    yearly: 63,
    popular: true,
    features: ["3 business locations", "Unlimited AI posts", "30 AI Reel scripts / month", "Campaign manager", "Advanced analytics", "Approval workflow"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For hotel groups, resorts and chains",
    monthly: 199,
    yearly: 159,
    features: ["Unlimited locations", "Unlimited everything", "Team seats & roles", "Priority AI models", "Dedicated success manager", "API access"],
  },
];
