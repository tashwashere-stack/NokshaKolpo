"use client";

import { cn } from "@/lib/cn";
import { TINTS, type Tint } from "./Glass";

export function Toggle({
  checked,
  onChange,
  label,
  tint = "teal",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  tint?: Tint;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2.5 text-sm text-fg-muted hover:text-fg"
    >
      <span
        className={cn("relative block h-5 w-9 shrink-0 rounded-full border transition-colors", checked ? "border-transparent" : "border-white/20 bg-white/5")}
        style={checked ? { background: `color-mix(in oklab, ${TINTS[tint]} 70%, transparent)` } : undefined}
      >
        <span
          className={cn(
            "absolute left-0 top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
      {label}
    </button>
  );
}
