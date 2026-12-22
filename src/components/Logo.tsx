import type { CSSProperties } from "react";
import { cn } from "@/lib/format";

/**
 * Official Jové Atelier lockup — the real brand artwork (jové / atelier /
 * "...the art of giving") rendered as a transparent PNG. Dark variant is
 * burgundy for light surfaces; light/cream variants are for dark surfaces.
 * Size is driven by the parent font-size so existing text-size classes scale it.
 */
export default function Logo({
  variant = "dark",
  className,
  style,
}: {
  variant?: "dark" | "light" | "cream";
  className?: string;
  style?: CSSProperties;
  withTagline?: boolean;
}) {
  const src = variant === "dark" ? "/brand/jove-logo-dark.png" : "/brand/jove-logo-light.png";
  return (
    <img
      src={src}
      alt="Jové Atelier — ...the art of giving"
      draggable={false}
      className={cn("inline-block w-auto select-none object-contain", className)}
      style={{ height: "1.35em", width: "auto", ...style }}
    />
  );
}
