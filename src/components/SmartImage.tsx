import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/format";

/** Local image helper with a graceful fallback. */
export default function SmartImage({
  src,
  alt,
  fill = true,
  width = 900,
  height = 1100,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <span
        className={cn(
          "flex h-full w-full items-center justify-center bg-cream text-muted",
          fill ? "absolute inset-0" : "",
          className,
        )}
      >
        <ImageIcon className="h-8 w-8 opacity-40" aria-hidden="true" />
      </span>
    );
  }

  if (fill) {
    return <Image src={src} alt={alt} fill sizes={sizes} className={className} priority={priority} />;
  }
  return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className={className} priority={priority} />;
}
