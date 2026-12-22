import type { Metadata } from "next";
import WishlistView from "@/components/store/WishlistView";

export const metadata: Metadata = {
  title: "Your wishlist",
  description: "Gifts you've saved to your Jové Atelier wishlist.",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return <WishlistView />;
}
