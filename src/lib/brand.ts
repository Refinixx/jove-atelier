export const SITE = {
  name: "Jové Atelier",
  shortName: "Jové",
  legalName: "Jové Atelier",
  tagline: "...the art of giving",
  description:
    "Thoughtfully curated gift boxes, hampers and keepsakes, hand-wrapped in Port Harcourt and delivered across Nigeria and beyond.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://joveatelier.com",
  email: "hello@joveatelier.com",
  // TODO before launch: replace with the studio's live WhatsApp number in international format (no + or spaces).
  whatsapp: "2348000000000",
  whatsappDisplay: "+234 800 000 0000",
  instagram: "https://www.instagram.com/joveatelier_/",
  instagramHandle: "@joveatelier_",
  city: "Port Harcourt",
  region: "Rivers State",
  country: "Nigeria",
  hours: "Mon–Sat, 9am–6pm WAT",
  phDeliveryFee: 3500,
  nationwideDeliveryFee: 7500,
  sameDayCutoff: "12 noon WAT",
} as const;

export function whatsappLink(message: string, phone: string = SITE.whatsapp): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Jové Atelier! I'd love some help choosing a gift. Could you tell me more?";

export function mailtoLink(subject: string, body = ""): string {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString();
  return `mailto:${SITE.email}${query ? `?${query}` : ""}`;
}
