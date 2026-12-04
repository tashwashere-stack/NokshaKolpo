"use client";

import { useId } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { TIERS, getTier, type TierId } from "@/lib/tiers";
import { useTier } from "@/lib/useTier";
import { cn } from "@/lib/cn";

const OPTIONS = TIERS.map((t) => ({ value: t.id, label: t.short }));

/** Segmented switcher for the simulated account tier. */
export function TierSwitcher({ className, showLabel = true }: { className?: string; showLabel?: boolean }) {
  const [tier, setTier] = useTier();
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {showLabel && <span className="eyebrow text-fg-subtle">Simulated account</span>}
      <Segmented<TierId> label="Simulated account tier" options={OPTIONS} value={tier} onChange={setTier} className="flex-wrap" />
    </div>
  );
}

/** Compact native select, used in the site header. */
export function TierSelect({ className }: { className?: string }) {
  const [tier, setTier] = useTier();
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <label htmlFor={id} className="sr-only">
        Simulated account tier
      </label>
      <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", getTier(tier).features.has("customizer") ? "bg-cyan" : "bg-fg-subtle")} />
      <select
        id={id}
        value={tier}
        onChange={(e) => setTier(e.target.value as TierId)}
        className="cursor-pointer rounded-full border border-[var(--color-line)] bg-ink-900/70 py-1 pl-2.5 pr-7 text-xs text-fg outline-none hover:border-violet focus-visible:border-cyan"
      >
        {TIERS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}
