/**
 * Official business contact details — the single source of truth.
 * Change them here and every page (footer, Contact page, support sections) updates.
 */
export const contact = {
  brand: "MarketAI Studio",
  phone: "8979091823",
  phoneHref: "tel:8979091823",
  email: "support@marketai.studio",
  emailHref: "mailto:support@marketai.studio",
  tagline: "The AI marketing platform for restaurants, hotels, cafes and resorts.",
} as const;

export const contactTopics = ["General question", "Sales & pricing", "Technical support", "Billing", "Partnership"] as const;

/**
 * Builds a mailto: link with the subject and message pre-filled,
 * so a visitor can send their message from their own email app.
 */
export function mailtoWith(subject: string, body: string) {
  return `${contact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
