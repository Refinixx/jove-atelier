import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/?app=jove-atelier",
    name: "Jové Atelier — Luxury Gift Boxes & Hampers",
    short_name: "Jové Atelier",
    description:
      "Thoughtfully curated gift boxes, hampers, build-a-box and corporate gifting — hand-wrapped in Port Harcourt and delivered across Nigeria. Install the Jové Atelier app for an offline-ready boutique, saved bag and wishlist.",
    lang: "en-NG",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#fbf8f3",
    theme_color: "#6f1f2b",
    categories: ["shopping", "lifestyle"],
    prefer_related_applications: false,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Shop gifts", short_name: "Shop", url: "/shop", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Build a box", short_name: "Build a box", url: "/build-a-box", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Your bag", short_name: "Bag", url: "/cart", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Get the app", short_name: "App", url: "/download", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
  };
}
