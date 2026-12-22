import type { Metadata } from "next";
import CheckoutForm from "@/components/store/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Send your gift request to Jové Atelier in Port Harcourt.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
