import Image from "next/image";
import logo from "@/assets/brand/nokshakolpo-logo.png";
import { cn } from "@/lib/cn";

/** The official NokshaKolpo logo, rendered as supplied (no recolouring, cropping or filters). */
export function BrandLogo({
  size,
  className,
  decorative = false,
  priority = false,
}: {
  size: number;
  className?: string;
  decorative?: boolean;
  priority?: boolean;
}) {
  return (
    <Image
      src={logo}
      width={size}
      height={size}
      alt={decorative ? "" : "NokshaKolpo logo"}
      aria-hidden={decorative || undefined}
      priority={priority}
      className={cn("shrink-0 select-none", className)}
      draggable={false}
    />
  );
}
