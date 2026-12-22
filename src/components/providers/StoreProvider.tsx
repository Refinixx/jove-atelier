"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, Info, X } from "lucide-react";
import type { CartItem } from "@/lib/types";
import { cn } from "@/lib/format";

const CART_KEY = "jove-cart-v1";
const WISHLIST_KEY = "jove-wishlist-v1";

type ToastTone = "success" | "info" | "error";
interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface StoreContextValue {
  hydrated: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, quantity: number) => void;
  clearCart: () => void;
  wishlist: string[];
  wishlistCount: number;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  toast: Toast | null;
  showToast: (message: string, tone?: ToastTone) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpenState] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Hydrate once from localStorage after mount so SSR markup stays stable.
  useEffect(() => {
    const storedCart = readStored<CartItem[]>(CART_KEY, []);
    const storedWishlist = readStored<string[]>(WISHLIST_KEY, []);
    if (Array.isArray(storedCart)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage after mount keeps SSR markup stable
      setCart(
        storedCart
          .filter((item) => item && typeof item.id === "string" && typeof item.price === "number" && item.quantity > 0)
          .map((item) => ({ ...item, quantity: Math.max(1, Math.round(item.quantity)) })),
      );
    }
    if (Array.isArray(storedWishlist)) setWishlist(storedWishlist.filter((slug) => typeof slug === "string"));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Storage can be full or blocked in private mode; the cart still works for this visit.
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((message: string, tone: ToastTone = "success") => {
    setToast({ id: Date.now(), message, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const setCartOpen = useCallback((open: boolean) => setCartOpenState(open), []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      const qty = Math.max(1, Math.min(50, Math.round(quantity)));
      setCart((current) => {
        const existing = current.find((line) => line.id === item.id);
        if (existing) {
          return current.map((line) =>
            line.id === item.id ? { ...line, quantity: Math.min(50, line.quantity + qty) } : line,
          );
        }
        return [...current, { ...item, quantity: qty }];
      });
      showToast(`${item.name} added to your bag.`);
    },
    [showToast],
  );

  const removeFromCart = useCallback((id: string) => {
    setCart((current) => current.filter((line) => line.id !== id));
  }, []);

  const updateQty = useCallback((id: string, quantity: number) => {
    setCart((current) => {
      if (quantity <= 0) return current.filter((line) => line.id !== id);
      return current.map((line) => (line.id === id ? { ...line, quantity: Math.min(50, Math.round(quantity)) } : line));
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((current) => {
        const exists = current.includes(slug);
        showToast(exists ? "Removed from your saved gifts." : "Saved to your wishlist.", "info");
        return exists ? current.filter((item) => item !== slug) : [...current, slug];
      });
    },
    [showToast],
  );

  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, line) => sum + line.price * line.quantity, 0), [cart]);
  const wishlistCount = wishlist.length;

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      wishlist,
      wishlistCount,
      toggleWishlist,
      isWishlisted,
      toast,
      showToast,
    }),
    [
      hydrated,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      wishlist,
      wishlistCount,
      toggleWishlist,
      isWishlisted,
      toast,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Global toast */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex justify-center px-4 transition-all duration-300 lg:bottom-8",
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        )}
      >
        {toast ? (
          <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-white/10 bg-ink px-4 py-3 text-sm font-medium text-cream shadow-[0_24px_50px_-20px_rgba(36,23,21,0.65)]">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                toast.tone === "success" && "bg-sun text-brand-deep",
                toast.tone === "info" && "bg-white/10 text-sun",
                toast.tone === "error" && "bg-rose-100 text-rose-700",
              )}
            >
              {toast.tone === "info" ? <Info className="h-4 w-4" /> : toast.tone === "error" ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" strokeWidth={2.8} />}
            </span>
            <span className="leading-snug">{toast.message}</span>
          </div>
        ) : null}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
