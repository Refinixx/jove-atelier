export type ProductCategory = "Gift Boxes" | "Hampers" | "Home & Keepsakes" | "Corporate";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  price: number;
  compareAtPrice?: number | null;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string[];
  contents: string[];
  occasions: string[];
  recipients: string[];
  collections: string[];
  isFeatured?: boolean;
  prepTime: string;
  boxSize: string;
  careNote?: string;
  /** Store-managed fields (populated from the SQLite catalogue). */
  stock?: number;
  status?: "active" | "draft";
  lowStockThreshold?: number;
  sortOrder?: number;
}

export interface Review {
  id: string;
  productSlug: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  quote: string;
  date: string;
  avatar?: string;
  verified: boolean;
  source: "seed" | "customer";
  status?: "published" | "hidden";
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
}

export interface Inquiry {
  id: string;
  type: "general" | "corporate";
  name: string;
  email: string;
  phone: string;
  company: string;
  occasion: string;
  quantity: string;
  budget: string;
  city: string;
  message: string;
  status: "new" | "handled";
  createdAt: string;
  handledAt: string;
}

export interface EmailRecord {
  id: string;
  toEmail: string;
  toName: string;
  subject: string;
  template: string;
  html: string;
  text: string;
  status: "sent" | "queued" | "failed";
  error: string;
  createdAt: string;
  sentAt: string;
  meta: Record<string, unknown>;
}

export interface JoveSettings {
  announcement: string;
  announcementHref: string;
  orderAlertEmail: string;
  lowStockThreshold: number;
  monthlyGoal: number;
  emailNotifications: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export interface CartItem {
  id: string;
  kind: "product" | "custom-box";
  slug?: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  meta?: string;
  note?: string;
  customBox?: {
    boxId: string;
    ribbon: string;
    gifts: string[];
  };
}

export interface OrderItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  meta?: string;
  note?: string;
  kind?: "product" | "custom-box";
}

export type OrderStatus = "received" | "confirmed" | "wrapping" | "dispatched" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface OrderHistoryEntry {
  status: OrderStatus;
  at: string;
  by: string;
  note?: string;
}

export interface StoredOrder {
  reference: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  adminNotes: string;
  history: OrderHistoryEntry[];
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  recipient: {
    name: string;
    phone: string;
    region: string;
    city: string;
    address: string;
    landmark: string;
    date: string;
    note: string;
  };
  giftNote: string;
  paymentMethod: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}
