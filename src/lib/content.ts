export interface BentoCategory {
  key: string;
  eyebrow: string;
  title: string;
  blurb: string;
  href: string;
  image: string;
  cta: string;
}

export const BENTO_CATEGORIES: BentoCategory[] = [
  {
    key: "her",
    eyebrow: "Curated for her",
    title: "For Her",
    blurb: "Soft, scent-filled boxes for the women who make life warmer.",
    href: "/shop?recipient=For+Her",
    image: "/images/cat-her.webp",
    cta: "Shop for her",
  },
  {
    key: "him",
    eyebrow: "Curated for him",
    title: "For Him",
    blurb: "Considered, useful things he'll actually keep.",
    href: "/shop?recipient=For+Him",
    image: "/images/cat-him.webp",
    cta: "Shop for him",
  },
  {
    key: "celebrate",
    eyebrow: "Big moments",
    title: "Celebrations",
    blurb: "Birthdays, weddings, new homes and every milestone between.",
    href: "/shop?occasion=Birthday",
    image: "/images/cat-celebrate.webp",
    cta: "Shop celebrations",
  },
  {
    key: "corporate",
    eyebrow: "For teams & clients",
    title: "Corporate",
    blurb: "Client-ready gifts, branded if you like, delivered at scale.",
    href: "/corporate",
    image: "/images/cat-corporate.webp",
    cta: "Explore corporate",
  },
  {
    key: "just-because",
    eyebrow: "No occasion needed",
    title: "Just Because",
    blurb: "Small surprises that turn an ordinary Tuesday around.",
    href: "/shop?occasion=Just+Because",
    image: "/images/cat-just-because.webp",
    cta: "Send a surprise",
  },
  {
    key: "under-50",
    eyebrow: "Thoughtful, not expensive",
    title: "Gifts under ₦50k",
    blurb: "Beautifully wrapped picks that feel far from small.",
    href: "/shop?collection=under-50k",
    image: "/images/cat-keepsake.webp",
    cta: "Shop under ₦50k",
  },
];

export const TRUST_POINTS = [
  {
    icon: "truck",
    title: "Same-day in Port Harcourt",
    text: "Order before 12 noon, Monday to Saturday.",
  },
  {
    icon: "map",
    title: "Nationwide & international",
    text: "Tracked delivery to all 36 states and beyond.",
  },
  {
    icon: "pen",
    title: "Hand-written gift notes",
    text: "Complimentary on every single order.",
  },
  {
    icon: "building",
    title: "Corporate & bulk gifting",
    text: "Branding, multi-address delivery and one friendly contact.",
  },
] as const;

export const BRAND_VALUES = [
  {
    icon: "sparkles",
    title: "Considered first",
    text: "Every item earns its place. We choose things that are useful, beautiful and genuinely a pleasure to receive — never filler.",
  },
  {
    icon: "gift",
    title: "Beautifully wrapped",
    text: "A Jové box is an event in itself: tissue, satin ribbon, a handwritten note and a weight that says someone thought about this.",
  },
  {
    icon: "clock",
    title: "On time, every time",
    text: "Birthdays don't wait, and neither should your gift. We set honest delivery windows and keep you updated from wrap to handover.",
  },
  {
    icon: "heart",
    title: "People, not tickets",
    text: "Message us and a real person answers. We'll help you choose, chase a rider, or add one more note — whatever the moment needs.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Tell us the moment",
    text: "A birthday, a client thank-you, a team win, a quiet apology. Share who it's for, the occasion and your budget.",
  },
  {
    number: "02",
    title: "We curate & quote",
    text: "Choose a ready-to-gift box or let us build something bespoke. We confirm every item, personalisation and delivery detail before you pay.",
  },
  {
    number: "03",
    title: "We wrap it by hand",
    text: "Your gifts are checked, nestled in tissue, tied with ribbon and finished with a note written in our Port Harcourt studio.",
  },
  {
    number: "04",
    title: "We hand it over",
    text: "Our rider or courier partner delivers to their door — or thirty doors — and we send you confirmation when it arrives.",
  },
];

export const CORPORATE_FEATURES = [
  {
    icon: "palette",
    title: "Branding that feels considered",
    text: "Logo sleeves, ribbon, custom cards and inserts — designed to sit beautifully beside your brand, not shout over it.",
  },
  {
    icon: "layers",
    title: "Curated for your budget",
    text: "From ₦35,000 to ₦200,000+ per box, we'll build a tier that impresses without straining the budget.",
  },
  {
    icon: "map",
    title: "One office or thirty homes",
    text: "We handle multi-address delivery nationwide and send you a simple delivery report when it's done.",
  },
  {
    icon: "user",
    title: "One person, start to finish",
    text: "A dedicated gifting concierge owns your order — quotes, mock-ups, delivery updates and aftercare, all in one place.",
  },
  {
    icon: "file",
    title: "Easy for finance",
    text: "Proper quotes, proforma invoices and receipts in your company's name, with clear delivery costs upfront.",
  },
  {
    icon: "clock",
    title: "Lead times you can plan around",
    text: "Stock boxes with branded cards in 48–72 hours; fully custom-branded orders in 7–10 working days.",
  },
] as const;

export const CORPORATE_PROCESS = [
  {
    number: "01",
    title: "Share the brief",
    text: "Tell us the occasion, quantity, budget per box, delivery cities and any branding you'd like.",
  },
  {
    number: "02",
    title: "Receive a proposal",
    text: "Within 48 hours we'll send curated options, a digital mock-up and a clear quote — no hidden costs.",
  },
  {
    number: "03",
    title: "Approve & personalise",
    text: "We finalise names, notes, ribbon and branding, then confirm your delivery schedule and invoice.",
  },
  {
    number: "04",
    title: "We wrap & deliver",
    text: "Your gifts are packed by hand, delivered on schedule and confirmed with a delivery report.",
  },
];

export const CORPORATE_FAQS = [
  {
    question: "What is the minimum order for corporate gifting?",
    answer:
      "Branded packaging starts from 10 boxes. You can order stock boxes with branded cards from 5 units, and fully bespoke gifts usually start from 20 boxes. Tell us your quantity and we'll recommend the best route.",
  },
  {
    question: "How quickly can you turn around a corporate order?",
    answer:
      "Stock boxes with branded cards can be ready in 48–72 hours. Fully branded boxes with custom sleeves, ribbon or inserts need 7–10 working days. Around Christmas and end-of-year, we recommend booking 3–4 weeks ahead.",
  },
  {
    question: "Can you deliver to multiple office locations?",
    answer:
      "Yes. We deliver to one office or to individual home addresses nationwide. Share your delivery list and we'll coordinate the schedule, confirm each delivery and send you a report at the end.",
  },
  {
    question: "Do you provide samples before a bulk order?",
    answer:
      "For orders over 30 boxes we can arrange a physical sample box for approval (sample cost is credited against your final order). For smaller orders we share a detailed mock-up and photos before dispatch.",
  },
  {
    question: "How do invoicing and payment work?",
    answer:
      "We issue a proforma invoice in your company's name for approval. Production begins once payment is confirmed; for established corporate clients we can discuss milestone payments. A final receipt is issued after delivery.",
  },
];

export interface BuilderBox {
  id: string;
  name: string;
  price: number;
  slots: number;
  minPicks: number;
  description: string;
  tag: string;
}

export const BUILDER_BOXES: BuilderBox[] = [
  {
    id: "petite",
    name: "The Petite",
    price: 13500,
    slots: 3,
    minPicks: 3,
    description: "A sweet little surprise for a friend, a thank-you or a just-because moment.",
    tag: "3 picks · up to 3",
  },
  {
    id: "signature",
    name: "The Signature",
    price: 22000,
    slots: 5,
    minPicks: 4,
    description: "Our most-loved size — generous enough for a proper unboxing without going overboard.",
    tag: "From 4 picks · up to 5",
  },
  {
    id: "grand",
    name: "The Grand",
    price: 32000,
    slots: 8,
    minPicks: 5,
    description: "An abundant box for milestone moments, shared celebrations and grand gestures.",
    tag: "From 5 picks · up to 8",
  },
];

export interface BuilderGift {
  id: string;
  name: string;
  price: number;
  slots: number;
  note: string;
  image: string;
}

export const BUILDER_GIFTS: BuilderGift[] = [
  { id: "candle", name: "Amber & Fig Candle", price: 24000, slots: 1, note: "120g · 45-hour burn", image: "/images/product-amber-fig-candle.webp" },
  { id: "mug", name: "Hand-thrown Stoneware Mug", price: 12000, slots: 1, note: "Glazed in warm cream", image: "/images/product-new-nest.webp" },
  { id: "journal", name: "Linen Pocket Journal", price: 9500, slots: 1, note: "160 pages, lay-flat", image: "/images/cat-her.webp" },
  { id: "chocolate", name: "Artisan Chocolate Duo", price: 8500, slots: 1, note: "Single-origin, 70%", image: "/images/product-thank-you.webp" },
  { id: "body-butter", name: "Whipped Cocoa Body Butter", price: 11000, slots: 1, note: "150ml · shea & cocoa", image: "/images/product-slow-sunday.webp" },
  { id: "tea", name: "Loose-leaf Breakfast Tea", price: 9000, slots: 1, note: "100g tin · malty & bright", image: "/images/product-quiet-morning.webp" },
  { id: "presse", name: "Sparkling Rosé Pressé", price: 10500, slots: 1, note: "750ml · non-alcoholic", image: "/images/product-birthday-bloom.webp" },
  { id: "shortbread", name: "Vanilla Shortbread", price: 7000, slots: 1, note: "Hand-baked, 180g", image: "/images/product-quiet-morning.webp" },
  { id: "sleep-mask", name: "Silk Sleep Mask", price: 8000, slots: 1, note: "Mulberry silk, adjustable", image: "/images/product-slow-sunday.webp" },
  { id: "pen", name: "Brass-trimmed Pen", price: 6500, slots: 1, note: "Smooth rollerball", image: "/images/product-boardroom-box.webp" },
  { id: "honey", name: "Wildflower Honey", price: 8500, slots: 1, note: "250g · raw & local", image: "/images/product-quiet-morning.webp" },
  { id: "napkins", name: "Linen Napkin Pair", price: 12000, slots: 1, note: "Stonewashed, oatmeal", image: "/images/product-ph-grand-hamper.webp" },
];

export const RIBBON_OPTIONS = [
  { id: "burgundy", name: "Jové Burgundy", hex: "#6f1f2b" },
  { id: "espresso", name: "Espresso", hex: "#3b241d" },
  { id: "olive", name: "Olive Grove", hex: "#74775a" },
  { id: "gold", name: "Antique Gold", hex: "#b98a44" },
] as const;

export const GIFT_NOTE_TEMPLATES = [
  "Happy birthday! I hope this year is as wonderful as you are.",
  "Thank you for everything. This is just a little something to say I noticed.",
  "Congratulations! So proud of you — enjoy every moment.",
  "Thinking of you today. Sending a little warmth your way.",
];
