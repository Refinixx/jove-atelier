import type { Metadata } from "next";
import CartView from "@/components/store/CartView";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review the gifts in your Jové Atelier bag before checking out.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartView />;
}
