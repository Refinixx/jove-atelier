import type { FaqItem } from "./types";

export const FAQ_CATEGORIES = [
  "Ordering & Gifting",
  "Delivery & Tracking",
  "Personalisation & Corporate",
  "Payment & Orders",
  "Returns & Care",
] as const;

export const FAQS: FaqItem[] = [
  // Ordering & Gifting
  {
    category: "Ordering & Gifting",
    question: "How do I place an order?",
    answer:
      "Add your gift (or a custom box) to your bag, head to checkout and share the delivery details. You'll receive an order reference immediately, and our gifting concierge will confirm availability, delivery and payment details with you on WhatsApp or email. For same-day Port Harcourt orders, message us on WhatsApp before you pay so we can prioritise your gift.",
  },
  {
    category: "Ordering & Gifting",
    question: "Can I send a gift directly to the recipient?",
    answer:
      "Absolutely — that's what we do best. Enter the recipient's name, phone number and delivery address at checkout. We'll coordinate delivery with them directly and never include prices or invoices in the box. Your gift note is handwritten and tucked inside.",
  },
  {
    category: "Ordering & Gifting",
    question: "Do you include a gift note?",
    answer:
      "Yes. Every order includes a complimentary handwritten note on a Jové Atelier card. Add your message in the gift note box at checkout (or in the product personalisation section) and we'll write it by hand. Keep it under 180 characters so it fits beautifully on the card.",
  },
  {
    category: "Ordering & Gifting",
    question: "Can I schedule a delivery for a future date?",
    answer:
      "Yes. Choose your preferred delivery date at checkout — you can book up to 60 days ahead. We'll confirm the date with you and plan production so your gift arrives fresh and on time. For Port Harcourt deliveries, you can also request a morning or afternoon window; we'll do our best to accommodate it.",
  },
  {
    category: "Ordering & Gifting",
    question: "I don't know what to choose. Can you help?",
    answer:
      "Of course. Tell us a little about the person, the occasion and your budget on WhatsApp, and our gifting concierge will suggest two or three options — usually within the hour during studio hours. You can also use our Build a Box tool to pick every item yourself.",
  },
  {
    category: "Ordering & Gifting",
    question: "Can I order from outside Nigeria?",
    answer:
      "Yes. You can order online for delivery anywhere in Nigeria from anywhere in the world. For international delivery, send us the destination country and city on WhatsApp or email and we'll quote courier options (DHL or FedEx) and lead times before you pay.",
  },
  {
    category: "Ordering & Gifting",
    question: "Do you have a physical store I can visit?",
    answer:
      "Our studio is in Port Harcourt, Rivers State, and visits are by appointment only so we can give you our full attention. Book a collection or consultation on WhatsApp and we'll share the exact address and directions. We deliver nationwide and do not have a walk-in shop.",
  },

  // Delivery & Tracking
  {
    category: "Delivery & Tracking",
    question: "Where do you deliver?",
    answer:
      "We hand-deliver across the Port Harcourt metro area, including GRA, Old GRA, Trans Amadi, Woji, Rumuomasi, Eliozu, Ada George, Rumuokoro and Obio-Akpor. We also deliver to all 36 states and the FCT through tracked courier partners, and internationally on request.",
  },
  {
    category: "Delivery & Tracking",
    question: "Do you offer same-day delivery in Port Harcourt?",
    answer:
      "Yes, for ready-to-gift pieces confirmed and paid before 12 noon WAT, Monday to Saturday, subject to rider availability. Custom boxes, large hampers, branded corporate orders and personalised keepsakes may need 24–48 hours. For urgent gifts, message us on WhatsApp and we'll tell you honestly whether we can make it.",
  },
  {
    category: "Delivery & Tracking",
    question: "How much does delivery cost?",
    answer:
      "Port Harcourt metro delivery is a flat ₦3,500 and is paid by the customer at checkout. Nationwide courier delivery is ₦7,500 and depends on the destination and size of your order. International delivery is quoted per shipment. We confirm the exact delivery fee before you pay — no surprises. For every order, the delivery fee is included in your total before payment.",
  },
  {
    category: "Delivery & Tracking",
    question: "How long does delivery take outside Port Harcourt?",
    answer:
      "Major cities such as Lagos, Abuja, Benin, Enugu, Owerri, Uyo and Aba typically take 2–4 business days. Other states usually take 3–5 business days, and very remote locations can take a little longer. We'll share an estimated arrival date when we confirm your order.",
  },
  {
    category: "Delivery & Tracking",
    question: "How will I know when my gift has been delivered?",
    answer:
      "When your gift leaves our studio we send a dispatch message with tracking details. For Port Harcourt hand-deliveries, we send a photo confirmation once the gift has been handed over (unless you'd prefer we didn't). If the recipient isn't available, our rider or courier will call the recipient's number and keep you updated.",
  },
  {
    category: "Delivery & Tracking",
    question: "Can someone else receive the gift on my behalf?",
    answer:
      "Yes. Please provide the recipient's correct name and phone number so our rider or courier can coordinate the handover. If the recipient is unavailable after two attempts, we'll contact you to arrange redelivery. A second delivery attempt within Port Harcourt may attract an additional delivery fee.",
  },
  {
    category: "Delivery & Tracking",
    question: "Do you handle multi-address corporate deliveries?",
    answer:
      "Yes. We can deliver to one office or individually to team members' home addresses across Nigeria. Share the delivery list (name, phone, address, gift) in a spreadsheet and we'll coordinate the schedule, send a delivery report, and flag any failed deliveries for follow-up. Multi-address orders may attract a logistics fee per additional stop.",
  },
  {
    category: "Delivery & Tracking",
    question: "What if my gift is damaged in transit?",
    answer:
      "Every gift is packed with care, but if something arrives damaged, contact us within 24 hours of delivery with photos of the outer packaging and the item. We'll arrange a replacement, repair or refund for the damaged item. Please keep the original packaging until we've resolved it.",
  },

  // Personalisation & Corporate
  {
    category: "Personalisation & Corporate",
    question: "Can I personalise a gift box?",
    answer:
      "Yes. Handwritten gift notes are complimentary on every order, and you can add the recipient's name or initials to the card or tag for ₦2,500. In the Build a Box tool you can also choose your ribbon colour. Engraved or monogrammed keepsakes are available on request with 5–7 working days' notice.",
  },
  {
    category: "Personalisation & Corporate",
    question: "Can I swap items in a curated box?",
    answer:
      "Often, yes — subject to stock and any price difference. Message us before confirming your order with what you'd like to add, remove or swap, and we'll suggest the closest match. Once a box has been packed or personalised we can't make changes. We're happy to recommend alternatives for allergies or dietary needs.",
  },
  {
    category: "Personalisation & Corporate",
    question: "Do you offer corporate gifting?",
    answer:
      "Yes, it's a big part of what we do. We create client gifts, end-of-year hampers, employee appreciation sets, onboarding boxes and event gifts. Branding options include your logo on the box sleeve, ribbon, card or a custom insert. Tell us your quantity, budget and delivery cities via our corporate page and we'll send a proposal within 48 hours.",
  },
  {
    category: "Personalisation & Corporate",
    question: "What is the minimum order for branded corporate gifts?",
    answer:
      "Branded packaging (logo on sleeve, ribbon or custom card) starts from 10 boxes. For fewer than 10, you can still order our curated boxes and add branded thank-you cards from 5 units. Custom-branded orders need 7–10 working days; stock boxes with branded cards can often be ready in 48–72 hours.",
  },
  {
    category: "Personalisation & Corporate",
    question: "Can you create custom gifts for weddings and events?",
    answer:
      "We love a big day. We create welcome boxes for guests, bridal party gifts and corporate event gifts, usually from 20 boxes with 2–3 weeks' notice. Share your colour palette, event date, guest count and budget and we'll design something that fits your celebration beautifully.",
  },
  {
    category: "Personalisation & Corporate",
    question: "Do you sell gift cards?",
    answer:
      "Yes — digital gift cards are available from ₦20,000 and are valid for 12 months. They're delivered by email or WhatsApp with a personal message and can be used on any gift or custom box. Message us on WhatsApp to order one.",
  },

  // Payment & Orders
  {
    category: "Payment & Orders",
    question: "What payment methods do you accept?",
    answer:
      "We accept bank transfer to our official business account and secure card payment links sent to you on WhatsApp or email after your order is confirmed. Corporate clients can also pay by invoice on agreed terms. We do not offer cash on delivery for custom boxes or bulk orders.",
  },
  {
    category: "Payment & Orders",
    question: "When do I need to pay?",
    answer:
      "Orders are confirmed once payment is received. After checkout we'll send your order summary and payment details; the moment payment is confirmed, your gift joins our production schedule. For custom or branded orders, we'll share a mock-up for approval before production begins.",
  },
  {
    category: "Payment & Orders",
    question: "How do I know a payment request is genuine?",
    answer:
      "Our team will only ever share our official business account details or a secure payment link from our verified WhatsApp number or hello@joveatelier.com. If you are unsure about any account number or link, pause and confirm with us first. We will never pressure you to pay a personal account.",
  },
  {
    category: "Payment & Orders",
    question: "Can I change or cancel my order?",
    answer:
      "You can change or cancel within 2 hours of order confirmation, as long as production hasn't started. Same-day, personalised and custom-branded orders may not be changeable once work has begun. Message us on WhatsApp as soon as possible and we'll do everything we can to help.",
  },
  {
    category: "Payment & Orders",
    question: "Can I get a receipt or invoice for my company?",
    answer:
      "Yes. Add your company name and any billing details at checkout or in your corporate inquiry, and we'll send an official invoice or receipt in your company's name. For bulk orders we can issue a proforma invoice before payment and a final receipt after delivery.",
  },

  // Returns & Care
  {
    category: "Returns & Care",
    question: "What is your returns and exchange policy?",
    answer:
      "Because most of our gifts are handmade, perishable or personalised, we can't accept returns on food, candles, consumables, custom boxes or personalised items. Non-perishable, non-personalised items can be exchanged if they are unused and in their original packaging within 48 hours of delivery. Delivery fees for change-of-mind exchanges are covered by the customer.",
  },
  {
    category: "Returns & Care",
    question: "Something is missing or incorrect — what should I do?",
    answer:
      "Let us know within 24 hours of delivery with your order reference and a photo of what arrived. If we missed an item or sent the wrong one, we'll send the correct item at our cost as quickly as possible. Your happiness is the whole point.",
  },
  {
    category: "Returns & Care",
    question: "I received a Jové gift. Can I exchange it?",
    answer:
      "We'd love to help. If the gift includes non-perishable, unopened items, you can exchange them for store credit within 48 hours of delivery, provided you have the order reference or sender's name. Fragile and personalised items are excluded. Send us a WhatsApp message and we'll take it from there.",
  },
  {
    category: "Returns & Care",
    question: "How should I care for my candle and keepsakes?",
    answer:
      "Trim your candle wick to 5mm before each burn and burn for 2–4 hours at a time, away from draughts, children and pets. Never leave a burning candle unattended. Hand-wash ceramics and linen napkins in cool water, wipe vegan leather with a soft dry cloth, and keep journals and chocolates away from direct heat and sunlight.",
  },
  {
    category: "Returns & Care",
    question: "How long will chocolates, shortbread and other treats stay fresh?",
    answer:
      "Chocolates are best enjoyed within 2–3 weeks of delivery, shortbread and biscuits within 3 weeks, and honey and preserves according to the date on the jar. We pack everything fresh from the studio, so we recommend enjoying your treats soon — no need to save them for a special occasion.",
  },
];

export const HOME_FAQ_COUNT = 6;
