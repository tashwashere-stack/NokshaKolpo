import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Stat({
  label,
  value,
  hint,
  accent,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  accent?: "teal" | "amber" | "violet" | "white";
  className?: string;
}) {
  const color = {
    teal: "text-teal",
    amber: "text-amber",
    violet: "text-lavender",
    white: "text-white",
  }[accent ?? "white"];
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-xs text-fg-subtle">{label}</p>
      <p className={cn("mt-1 font-mono text-xl font-bold tabular-nums", color)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-fg-subtle">{hint}</p>}
    </div>
  );
}
