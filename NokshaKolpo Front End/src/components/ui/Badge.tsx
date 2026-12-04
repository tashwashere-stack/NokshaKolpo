import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { TINTS, type Tint } from "./Glass";

export function Badge({ tint = "violet", children, className }: { tint?: Tint; children: ReactNode; className?: string }) {
  const color = TINTS[tint];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", className)}
      style={{
        color,
        borderColor: `color-mix(in oklab, ${color} 40%, transparent)`,
        background: `color-mix(in oklab, ${color} 12%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}
