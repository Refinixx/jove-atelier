import type { CSSProperties } from "react";
import { cn } from "@/lib/format";

/**
 * Jové Atelier lockup — a high-contrast serif wordmark, spaced ATELIER and the
 * brand line "...the art of giving". Size is driven by the parent font-size.
 */
export default function Logo({
  variant = "dark",
  className,
  style,
  withTagline = true,
}: {
  variant?: "dark" | "light" | "cream";
  className?: string;
  style?: CSSProperties;
  withTagline?: boolean;
}) {
  const color = variant === "light" ? "#fff9f1" : variant === "cream" ? "#f4e8d8" : "#6f1f2b";
  return (
    <span
      className={cn("inline-flex select-none flex-col items-center text-center leading-none", className)}
      style={{ color, ...style }}
      aria-hidden="true"
    >
      <span className="block font-serif text-[1em] font-semibold leading-[0.8] tracking-[-0.055em]">Jové</span>
      <span className="mt-[0.23em] block pl-[0.42em] text-[0.245em] font-bold uppercase leading-none tracking-[0.42em]">
        Atelier
      </span>
      {withTagline ? (
        <span className="mt-[0.18em] block font-serif text-[0.235em] font-medium italic leading-none tracking-[0.005em] opacity-85">
          ...the art of giving
        </span>
      ) : null}
    </span>
  );
}
