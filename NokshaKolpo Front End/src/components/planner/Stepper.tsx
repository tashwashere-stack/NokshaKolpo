"use client";

import { cn } from "@/lib/cn";
import type { PlannerStep } from "@/lib/planner/usePlanner";

export const STEPS: ReadonlyArray<{ id: PlannerStep; n: number; label: string; short: string }> = [
  { id: "inputs", n: 1, label: "Facility inputs", short: "Inputs" },
  { id: "layout", n: 2, label: "2D layout", short: "Layout" },
  { id: "compliance", n: 3, label: "Safety checklist", short: "Safety" },
  { id: "evacuation", n: 4, label: "Evacuation", short: "Egress" },
  { id: "customize", n: 5, label: "Customize", short: "Customize" },
];

export function Stepper({
  current,
  unlocked,
  onSelect,
}: {
  current: PlannerStep;
  unlocked: boolean;
  onSelect: (step: PlannerStep) => void;
}) {
  return (
    <nav aria-label="Planner steps">
      <ol className="glass grid grid-cols-5 gap-1 rounded-2xl p-1.5 [--glass-blur:14px]">
        {STEPS.map((s) => {
          const active = s.id === current;
          const disabled = s.id !== "inputs" && !unlocked;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                disabled={disabled}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex w-full items-center justify-center gap-2.5 rounded-xl px-2 py-2.5 text-sm transition-colors sm:justify-start sm:px-3",
                  active ? "bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]" : "text-fg-muted hover:bg-white/5 hover:text-fg",
                  disabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs",
                    active ? "border-teal bg-teal/20 text-teal" : "border-white/20",
                  )}
                >
                  {s.n}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sr-only sm:hidden">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
