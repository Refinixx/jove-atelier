import type { Product, ProductCategory } from "./types";

export const CATEGORIES: { name: ProductCategory; slug: string; blurb: string }[] = [
  { name: "Gift Boxes", slug: "gift-boxes", blurb: "Curated keepsake boxes for every kind of moment." },
  { name: "Hampers", slug: "hampers", blurb: "Abundant, shareable and made for a room full of people." },
  { name: "Home & Keepsakes", slug: "home-keepsakes", blurb: "Small luxuries that make everyday spaces feel special." },
  { name: "Corporate", slug: "corporate", blurb: "Client-ready gifts and team sets, with branding if you want it." },
];

export const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Thank You",
  "Just Because",
  "Housewarming",
  "Wedding",
  "Corporate",
  "Get Well",
] as const;

export const RECIPIENTS = ["For Her", "For Him", "For Teams"] as const;

export const BUDGETS = [
  { value: "under-50", label: "Under ₦50,000" },
  { value: "50-100", label: "₦50,000 – ₦100,000" },
  { value: "over-100", label: "₦100,000 and above" },
] as const;

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "best-selling", label: "Best selling" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest first" },
] as const;

const DETAIL_SHOTS = ["/images/wrap-detail.webp", "/images/hero-main.webp"];

function withGallery(main: string, extras: string[] = DETAIL_SHOTS): string[] {
  return [main, ...extras];
}

export const PRODUCTS: Product[] = [
  {
    id: "the-signature-edit",
    slug: "the-signature-edit",
    name: "The Signature Edit",
    category: "Gift Boxes",
    tagline: "Our house curation, wrapped in burgundy.",
    price: 65000,
    compareAtPrice: 72000,
    rating: 4.9,
    reviewCount: 86,
    badge: "Most gifted",
    image: "/images/product-signature-edit.webp",
    gallery: withGallery("/images/product-signature-edit.webp"),
    shortDescription:
      "The box we reach for most: a warm, useful, genuinely lovely mix of scent, coffee, chocolate and something to write in.",
    description: [
      "If you want to send something thoughtful without overthinking it, start here. The Signature Edit is the truest expression of what Jové Atelier is about — a small, deliberate collection of things people actually use and keep.",
      "Every box is packed by hand in our Port Harcourt studio, finished with a burgundy satin bow and tissue, and arrives with your handwritten note tucked inside. No prices, no invoices — just a very good unboxing.",
    ],
    contents: [
      "Amber & Fig candle, 120g",
      "Hand-thrown stoneware mug",
      "Linen-bound pocket journal",
      "Single-origin dark chocolate bar (70%)",
      "Artisan shortbread bites",
      "Complimentary handwritten gift note",
    ],
    occasions: ["Birthday", "Anniversary", "Thank You", "Just Because"],
    recipients: ["For Her", "For Him"],
    collections: ["best-sellers", "featured"],
    isFeatured: true,
    prepTime: "Ready in 24 hours",
    boxSize: "Signature box · 28 × 22 × 11 cm",
    careNote: "Store chocolate and shortbread in a cool, dry place. Burn candle within sight and away from draughts.",
  },
  {
    id: "port-harcourt-grand-hamper",
    slug: "port-harcourt-grand-hamper",
    name: "The Port Harcourt Grand Hamper",
    category: "Hampers",
    tagline: "A little bit of everything, for a table full of people.",
    price: 145000,
    rating: 4.9,
    reviewCount: 42,
    badge: "Grand gesture",
    image: "/images/product-ph-grand-hamper.webp",
    gallery: withGallery("/images/product-ph-grand-hamper.webp"),
    shortDescription:
      "A generous woven hamper of gourmet treats, sparkling pressé, candle and linen — built to be opened slowly and shared.",
    description: [
      "For the big thank-yous, the family celebrations and the clients you really want to remember you. Our Grand Hamper is abundant without feeling random: every jar, biscuit and bottle has been chosen to sit beautifully together.",
      "It arrives in a reusable woven basket, wrapped in cellophane and finished with a hand-tied bow. We can include a handwritten note at no extra cost, or add your company's card for corporate orders.",
    ],
    contents: [
      "Sparkling red grape pressé (750ml, non-alcoholic)",
      "Preserved fig spread & wildflower honey",
      "Stone-baked crackers and seeded breadsticks",
      "Spiced cashews and smoked almonds",
      "Belgian-style chocolate truffles",
      "Amber & Fig candle, 120g",
      "Linen napkin pair",
      "Reusable woven hamper basket",
    ],
    occasions: ["Anniversary", "Wedding", "Corporate", "Housewarming"],
    recipients: ["For Her", "For Him", "For Teams"],
    collections: ["best-sellers", "featured", "corporate"],
    isFeatured: true,
    prepTime: "Ready in 48 hours",
    boxSize: "Grand hamper · 44 × 32 × 28 cm",
    careNote: "Consume fresh items within 2–3 weeks. Keep the basket — it's made for market runs and picnics.",
  },
  {
    id: "amber-fig-candle",
    slug: "amber-fig-candle",
    name: "Amber & Fig Candle",
    category: "Home & Keepsakes",
    tagline: "The scent of a warm evening, bottled.",
    price: 24000,
    rating: 4.8,
    reviewCount: 64,
    badge: "Add-on favourite",
    image: "/images/product-amber-fig-candle.webp",
    gallery: withGallery("/images/product-amber-fig-candle.webp"),
    shortDescription:
      "Ripe fig, soft amber and a whisper of smoked cedar, hand-poured in coconut-soy wax for a clean 45-hour burn.",
    description: [
      "Our most re-ordered home scent. Amber & Fig opens sweet and jammy, then settles into something warm, woodsy and comforting — the kind of candle that makes a living room feel like a deep exhale.",
      "Hand-poured in small batches in Nigeria, it comes in a reusable smoked-glass vessel that looks as good on a shelf as it smells in the room.",
    ],
    contents: [
      "220g coconut-soy wax candle",
      "Reusable smoked-glass vessel",
      "Approx. 45-hour burn time",
      "Notes of fig, amber, smoked cedar and tonka",
      "Presented in a Jové Atelier gift sleeve",
    ],
    occasions: ["Just Because", "Housewarming", "Thank You", "Birthday"],
    recipients: ["For Her", "For Him"],
    collections: ["featured", "under-50k"],
    isFeatured: true,
    prepTime: "Ready to gift",
    boxSize: "9 × 9 × 10 cm",
    careNote: "Trim the wick to 5mm before each burn. Burn for 2–4 hours at a time, away from draughts and little hands.",
  },
  {
    id: "slow-sunday-box",
    slug: "slow-sunday-box",
    name: "The Slow Sunday Box",
    category: "Gift Boxes",
    tagline: "Permission to do absolutely nothing.",
    price: 58000,
    rating: 4.9,
    reviewCount: 58,
    badge: "Self-care",
    image: "/images/product-slow-sunday.webp",
    gallery: withGallery("/images/product-slow-sunday.webp"),
    shortDescription:
      "A soft landing for a tired week: shea soap, whipped body butter, bath soak, silk sleep mask and a candle.",
    description: [
      "Some gifts say 'congratulations'. This one says 'please rest'. The Slow Sunday Box gathers our favourite wind-down rituals into one cream-linen box, ready for a long bath, clean sheets and an early night.",
      "Perfect for new mums, hard-working friends, get-well wishes and anyone who has been carrying a lot lately. Add a note and we'll hand-write it for you.",
    ],
    contents: [
      "Shea & oat cold-process soap",
      "Whipped cocoa body butter, 150ml",
      "Himalayan pink bath soak, 250g",
      "Mulberry silk sleep mask",
      "Amber & Fig candle, 120g",
      "Cotton drawstring keepsake pouch",
    ],
    occasions: ["Birthday", "Thank You", "Just Because", "Get Well"],
    recipients: ["For Her"],
    collections: ["best-sellers", "featured"],
    isFeatured: true,
    prepTime: "Ready in 24 hours",
    boxSize: "Signature box · 28 × 22 × 11 cm",
    careNote: "For external use only. Patch-test body products before use. Hand-wash the sleep mask in cool water.",
  },
  {
    id: "boardroom-box",
    slug: "boardroom-box",
    name: "The Boardroom Box",
    category: "Corporate",
    tagline: "Quietly impressive. Impossible to forget.",
    price: 85000,
    rating: 4.8,
    reviewCount: 31,
    badge: "Client-ready",
    image: "/images/product-boardroom-box.webp",
    gallery: withGallery("/images/product-boardroom-box.webp", ["/images/corporate-gifting.webp", "/images/wrap-detail.webp"]),
    shortDescription:
      "A polished desk-to-dinner gift: vegan leather folio, brass-trimmed pen, hardcover notebook, tumbler and coffee.",
    description: [
      "Designed for the people who make things happen. The Boardroom Box is our go-to for clients, partners and senior colleagues — useful, understated and beautifully finished.",
      "Add your company logo to the box sleeve, ribbon or card from 10 boxes. We'll send a digital mock-up for approval before anything is printed.",
    ],
    contents: [
      "A5 vegan leather folio with card slots",
      "Brass-trimmed rollerball pen",
      "Linen hardcover notebook, 160 pages",
      "Insulated stainless steel tumbler, 450ml",
      "Single-origin drip coffee bags (5)",
      "Complimentary handwritten card or branded insert",
    ],
    occasions: ["Corporate", "Thank You", "Anniversary"],
    recipients: ["For Him", "For Her", "For Teams"],
    collections: ["featured", "corporate", "best-sellers"],
    isFeatured: true,
    prepTime: "Ready in 48 hours",
    boxSize: "Executive box · 34 × 26 × 12 cm",
    careNote: "Hand-wash the tumbler. Wipe the folio with a soft, slightly damp cloth.",
  },
  {
    id: "quiet-morning-tea-box",
    slug: "quiet-morning-tea-box",
    name: "The Quiet Morning Tea Box",
    category: "Gift Boxes",
    tagline: "Slow breakfasts and a proper pot of tea.",
    price: 48000,
    rating: 4.8,
    reviewCount: 39,
    badge: "New",
    image: "/images/product-quiet-morning.webp",
    gallery: withGallery("/images/product-quiet-morning.webp"),
    shortDescription:
      "A comforting breakfast-in-bed gift: loose-leaf breakfast tea, two stoneware cups, wildflower honey and shortbread.",
    description: [
      "There is something deeply caring about being handed a proper cup of tea. This box pairs a bright, malty loose-leaf blend with two hand-glazed cups, wildflower honey and buttery shortbread — everything needed for a slower start.",
      "A lovely housewarming present, a gentle get-well gesture, or a treat for the friend who always makes time for you.",
    ],
    contents: [
      "Loose-leaf breakfast tea blend, 100g",
      "Two hand-glazed stoneware cups",
      "Wildflower honey, 250g",
      "Vanilla shortbread fingers",
      "Linen tea towel",
      "Brewing guide card",
    ],
    occasions: ["Housewarming", "Thank You", "Birthday", "Get Well"],
    recipients: ["For Her", "For Him"],
    collections: ["new", "featured", "under-50k"],
    isFeatured: true,
    prepTime: "Ready in 24 hours",
    boxSize: "Signature box · 28 × 22 × 11 cm",
    careNote: "Hand-wash the cups. Store tea and shortbread in a cool, dry cupboard.",
  },
  {
    id: "new-nest-box",
    slug: "new-nest-box",
    name: "The New Nest Box",
    category: "Gift Boxes",
    tagline: "For first keys, fresh starts and empty shelves.",
    price: 72000,
    rating: 4.9,
    reviewCount: 27,
    badge: "Housewarming",
    image: "/images/product-new-nest.webp",
    gallery: withGallery("/images/product-new-nest.webp"),
    shortDescription:
      "A housewarming gift that settles right in: hand-thrown mugs, good coffee, linen towel, candle and a note for the new chapter.",
    description: [
      "New home, new city, first apartment, or a friend finally settling into their own space — The New Nest Box is designed to make four walls feel like home from day one.",
      "We pair a set of hand-thrown mugs with locally roasted coffee, a linen towel and our Amber & Fig candle, all packed in a reusable cream box with a handwritten housewarming note.",
    ],
    contents: [
      "Hand-thrown stoneware mug set",
      "Locally roasted single-origin coffee, 250g",
      "Amber & Fig candle, 120g",
      "Linen tea towel",
      "Housewarming card and handwritten note",
    ],
    occasions: ["Housewarming", "Wedding", "Anniversary", "Just Because"],
    recipients: ["For Her", "For Him"],
    collections: ["new", "featured"],
    isFeatured: true,
    prepTime: "Ready in 24 hours",
    boxSize: "Signature box · 28 × 22 × 11 cm",
    careNote: "Hand-wash the mugs. Keep coffee sealed and use within four weeks of opening.",
  },
  {
    id: "thank-you-truly",
    slug: "thank-you-truly",
    name: "Thank You, Truly",
    category: "Gift Boxes",
    tagline: "Gratitude, with a bow on it.",
    price: 45000,
    rating: 4.9,
    reviewCount: 47,
    badge: "Most appreciated",
    image: "/images/product-thank-you.webp",
    gallery: withGallery("/images/product-thank-you.webp"),
    shortDescription:
      "A warm, elegant thank-you: artisan chocolates, candle, herbal tea and a card we'll hand-write with your words.",
    description: [
      "Some people deserve more than a text message. Thank You, Truly is a graceful way to say 'I noticed', 'I appreciate you' or 'we couldn't have done it without you'.",
      "It's a favourite for corporate thank-yous and personal milestones alike, with a burgundy ribbon and a note card written in our studio.",
    ],
    contents: [
      "Artisan chocolate ballot box (9 pieces)",
      "Amber & Fig candle, 120g",
      "Calming herbal tea tin",
      "Handwritten thank-you card",
      "Burgundy satin ribbon and tissue wrap",
    ],
    occasions: ["Thank You", "Corporate", "Just Because", "Get Well"],
    recipients: ["For Her", "For Him", "For Teams"],
    collections: ["best-sellers", "corporate", "under-50k", "featured"],
    isFeatured: true,
    prepTime: "Ready to gift",
    boxSize: "Petite signature box · 24 × 18 × 9 cm",
    careNote: "Store chocolates in a cool, dry place. See candle care on the base of the box.",
  },
  {
    id: "just-because-box",
    slug: "just-because-box",
    name: "The Just Because Box",
    category: "Gift Boxes",
    tagline: "No occasion. No reason. Just love.",
    price: 32000,
    rating: 4.7,
    reviewCount: 36,
    badge: "Little luxury",
    image: "/images/product-just-because.webp",
    gallery: withGallery("/images/product-just-because.webp"),
    shortDescription:
      "A small, spontaneous surprise: mini candle, chocolate clusters, pocket journal and an affirmation card.",
    description: [
      "The best gifts are often the ones nobody was expecting. The Just Because Box is petite enough to send on an ordinary Tuesday and lovely enough to make that Tuesday feel like a celebration.",
      "Tuck in a note — 'thinking of you', 'proud of you', 'sorry I ate your leftovers' — and we'll write it beautifully by hand.",
    ],
    contents: [
      "Mini Amber & Fig candle, 80g",
      "Sea-salt chocolate clusters",
      "Linen pocket journal",
      "Affirmation card",
      "Hand-tied ribbon and tissue wrap",
    ],
    occasions: ["Just Because", "Thank You", "Birthday", "Get Well"],
    recipients: ["For Her", "For Him"],
    collections: ["under-50k"],
    prepTime: "Ready to gift",
    boxSize: "Petite signature box · 24 × 18 × 9 cm",
    careNote: "Best enjoyed within three weeks. Keep the journal somewhere you'll actually use it.",
  },
  {
    id: "birthday-edit",
    slug: "birthday-edit",
    name: "The Birthday Edit",
    category: "Gift Boxes",
    tagline: "Make the whole day feel like theirs.",
    price: 55000,
    rating: 4.8,
    reviewCount: 44,
    badge: "Birthday favourite",
    image: "/images/product-birthday-bloom.webp",
    gallery: withGallery("/images/product-birthday-bloom.webp"),
    shortDescription:
      "A celebratory box of sparkling pressé, truffles, candle and confetti — ready for a proper birthday moment.",
    description: [
      "Birthdays deserve more than a cake and a rushed 'HBD'. The Birthday Edit brings the celebration: a chilled bottle of sparkling rosé pressé (non-alcoholic), velvety truffles, a candle for the wish and a little confetti for the drama.",
      "Pair it with a bouquet or let it shine on its own. Either way, the birthday person will know you put thought into it.",
    ],
    contents: [
      "Sparkling rosé pressé (750ml, non-alcoholic)",
      "Chocolate truffle selection, 12 pieces",
      "Amber & Fig candle, 120g",
      "Biodegradable confetti pouch",
      "Birthday card with handwritten note",
    ],
    occasions: ["Birthday", "Anniversary"],
    recipients: ["For Her", "For Him"],
    collections: ["featured"],
    isFeatured: true,
    prepTime: "Ready in 24 hours",
    boxSize: "Celebration box · 32 × 24 × 12 cm",
    careNote: "Serve the pressé chilled. Store truffles in a cool, dry place and enjoy within two weeks.",
  },
  {
    id: "team-appreciation-set",
    slug: "team-appreciation-set",
    name: "The Team Appreciation Set",
    category: "Corporate",
    tagline: "For the people who make the work work.",
    price: 78000,
    rating: 4.9,
    reviewCount: 22,
    badge: "Bulk favourite",
    image: "/images/product-team-appreciation.webp",
    gallery: withGallery("/images/product-team-appreciation.webp", ["/images/corporate-gifting.webp", "/images/build-a-box.webp"]),
    shortDescription:
      "A generous individual gift set for teammates and essential partners. Branded cards and sleeves available from 10 sets.",
    description: [
      "A thoughtful team gift should feel personal, not like branded merchandise. Each Team Appreciation Set is packed individually so every person gets their own box, their own ribbon and their own handwritten name card.",
      "Choose a single delivery to your office or give us your team's addresses and we'll deliver across Port Harcourt and nationwide. Custom logo sleeves and ribbon are available from 10 sets.",
    ],
    contents: [
      "Linen hardcover journal",
      "Brass pen",
      "Hand-thrown stoneware mug",
      "Single-origin drip coffee bags (3)",
      "Artisan chocolate bar",
      "Individual name card and handwritten note",
    ],
    occasions: ["Corporate", "Thank You", "Anniversary"],
    recipients: ["For Teams", "For Her", "For Him"],
    collections: ["corporate", "best-sellers", "new"],
    prepTime: "Ready in 3–5 working days for 10+",
    boxSize: "Individual set · 26 × 20 × 10 cm each",
    careNote: "Hand-wash the mug. Custom-branded orders are confirmed with a digital mock-up before printing.",
  },
  {
    id: "big-day-hamper",
    slug: "big-day-hamper",
    name: "The Big Day Hamper",
    category: "Hampers",
    tagline: "For the yes, the vows and the after-party.",
    price: 120000,
    rating: 5,
    reviewCount: 18,
    badge: "Wedding edit",
    image: "/images/product-big-day-hamper.webp",
    gallery: withGallery("/images/product-big-day-hamper.webp"),
    shortDescription:
      "A beautiful wedding-season hamper for the couple, the bridal party or the hosts who made it all happen.",
    description: [
      "Whether it's an engagement, a traditional wedding, a white wedding or a big anniversary, The Big Day Hamper is made to be opened together — a generous breakfast-in-bed style hamper with sweet and savoury treats, sparkling pressé and a candle for the first evening as newlyweds (or the first quiet night after the party).",
      "We can also create matching welcome hampers for out-of-town guests and bridal party gifts. Message us for wedding and event pricing.",
    ],
    contents: [
      "Sparkling white grape pressé (750ml, non-alcoholic)",
      "Gourmet biscuit and cracker selection",
      "Wildflower honey and fig preserve",
      "Chocolate truffle box",
      "Amber & Fig candle, 120g",
      "Linen napkin pair",
      "Keepsake card with handwritten note",
      "Woven gift basket with hand-tied bow",
    ],
    occasions: ["Wedding", "Anniversary", "Housewarming"],
    recipients: ["For Her", "For Him"],
    collections: ["new", "featured"],
    isFeatured: true,
    prepTime: "Ready in 48 hours",
    boxSize: "Grand hamper · 44 × 32 × 28 cm",
    careNote: "Consume fresh items within 2–3 weeks. Reuse the basket and linen for years of picnics.",
  },
];

export const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.slug, product]));

export function getProduct(slug: string): Product | undefined {
  return PRODUCT_MAP.get(slug);
}

export function getFeaturedProducts(limit = 8): Product[] {
  return PRODUCTS.filter((product) => product.isFeatured).slice(0, limit);
}

export function getBestSellers(limit = 8): Product[] {
  return [...PRODUCTS]
    .filter((product) => product.collections.includes("best-sellers"))
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const scored = PRODUCTS.filter((item) => item.id !== product.id).map((item) => {
    let score = 0;
    if (item.category === product.category) score += 3;
    if (item.collections.includes("best-sellers")) score += 1;
    score += item.occasions.filter((occasion) => product.occasions.includes(occasion)).length;
    score += item.recipients.filter((recipient) => product.recipients.includes(recipient)).length * 0.5;
    return { item, score };
  });
  return scored
    .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function categorySlug(name: string): string {
  return CATEGORIES.find((category) => category.name === name)?.slug ?? "";
}

export function categoryFromSlug(slug: string): ProductCategory | null {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? null;
}

export function designFor(slug: string): { bg: string; ink: string; line: string } {
  switch (slug) {
    case "gift-boxes":
      return { bg: "#f3e6e2", ink: "#6f1f2b", line: "#e3cac4" };
    case "hampers":
      return { bg: "#f0e4d4", ink: "#5a3a24", line: "#dcc6a9" };
    case "home-keepsakes":
      return { bg: "#ecebdd", ink: "#4f553d", line: "#d6d6c2" };
    case "corporate":
      return { bg: "#e9e2db", ink: "#33241f", line: "#d3c6ba" };
    default:
      return { bg: "#f3e6e2", ink: "#6f1f2b", line: "#e3cac4" };
  }
}
