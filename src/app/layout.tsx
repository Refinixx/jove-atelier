import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/brand";
import PwaProvider from "@/components/providers/PwaProvider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Jové Atelier — Luxury Gift Boxes & Hampers in Port Harcourt",
    template: "%s · Jové Atelier",
  },
  description:
    "Thoughtfully curated gift boxes, hampers, build-a-box and corporate gifting — hand-wrapped in Port Harcourt and delivered across Nigeria and beyond.",
  keywords: [
    "Jové Atelier",
    "gift boxes Port Harcourt",
    "luxury gifting Port Harcourt",
    "gift delivery Port Harcourt",
    "hampers Port Harcourt",
    "corporate gifting Nigeria",
    "build a gift box Nigeria",
    "same day gift delivery Port Harcourt",
    "gift shop Port Harcourt",
  ],
  applicationName: "Jové Atelier",
  authors: [{ name: "Jové Atelier" }],
  creator: "Jové Atelier",
  appleWebApp: {
    capable: true,
    title: "JovAc Atelier",
    statusBarStyle: "default",
  },
  category: "Gifting",
  openGraph: {
    title: "Jové Atelier — ...the art of giving",
    description:
      "Thoughtfully curated gift boxes, hampers and keepsakes, hand-wrapped in Port Harcourt and delivered to the people who matter most.",
    siteName: "Jové Atelier",
    type: "website",
    locale: "en_NG",
    url: SITE.url,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Jové Atelier — luxury gift boxes hand-wrapped in Port Harcourt",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jové Atelier — ...the art of giving",
    description:
      "Thoughtfully curated gift boxes and hampers, hand-wrapped in Port Harcourt and delivered nationwide.",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#6f1f2b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-NG"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
