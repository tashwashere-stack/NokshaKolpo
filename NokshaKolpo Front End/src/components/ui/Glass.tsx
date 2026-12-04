import type { CSSProperties, ElementType, ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type Tint = "indigo" | "violet" | "teal" | "amber" | "sky" | "rose";

export const TINTS: Record<Tint, string> = {
  indigo: "#8b5cf6",
  violet: "#a58bff",
  teal: "#3fe0d0",
  amber: "#f6b844",
  sky: "#38bdf8",
  rose: "#ff7a9a",
};

type GlassProps<T extends ElementType> = {
  as?: T;
  tint?: Tint;
  strong?: boolean;
  interactive?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/** Tinted glass surface — the base primitive for every card, panel and chip. */
export function Glass<T extends ElementType = "div">({
  as,
  tint = "indigo",
  strong,
  interactive,
  className,
  style,
  ...rest
}: GlassProps<T>) {
  const Component = (as ?? "div") as ElementType;
  return (
    <Component
      className={cn("glass", strong && "glass-strong", interactive && "glass-hover", className)}
      style={{ "--glass-tint": TINTS[tint], ...(style as CSSProperties) } as CSSProperties}
      {...rest}
    />
  );
}
