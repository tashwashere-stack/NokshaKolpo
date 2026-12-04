"use client";

import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Stat } from "@/components/ui/Stat";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { TierSwitcher } from "@/components/tier/TierSwitcher";
import { FEATURE_LABELS, TIERS, type Feature } from "@/lib/tiers";
import { useTier } from "@/lib/useTier";
import { UNIT_ECONOMICS } from "@/lib/content";
import { cn } from "@/lib/cn";

const GATED: ReadonlyArray<Feature> = ["compliancePdf", "customizer", "predictiveScore", "whiteLabel", "gisApi"];

export function Business() {
  const [active, setActive] = useTier();

  return (
    <section id="pricing" aria-labelledby="biz-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <SectionHeading id="biz-title" eyebrow="05 · Business" title="Revenue streams" aside={
          <span className="flex flex-wrap items-center justify-end gap-2">
            B2B SaaS model · 85% gross margin <DataLabel kind="projected" />
          </span>
        }
      />

      <Glass className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8">
          <p className="max-w-md text-sm text-fg-muted">
            <DataLabel kind="projected" text="Planned pricing" className="mb-2" />
            <br />
            Pick a plan to simulate that account across the site. Tier-gated features, such as the floor-plan customizer, lock and unlock
            immediately.
          </p>
          <TierSwitcher />
        </div>

        <div className="overflow-x-auto border-t border-[var(--color-line)]">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <caption className="sr-only">Revenue streams: plan, buyer, price and included scope</caption>
            <thead>
              <tr className="border-b border-[var(--color-line)] text-xs uppercase tracking-[0.14em] text-fg-subtle">
                <th scope="col" className="px-6 py-3 font-medium sm:px-8">
                  Plan &amp; buyer
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Price
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Included scope
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium sm:px-8">
                  <span className="sr-only">Simulate</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map((t) => {
                const isActive = t.id === active;
                return (
                  <tr
                    key={t.id}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "border-b border-[var(--color-line)] transition-colors last:border-b-0",
                      isActive ? "bg-violet/[0.09]" : "hover:bg-white/[0.025]",
                    )}
                  >
                    <th scope="row" className="px-6 py-5 align-top font-normal sm:px-8">
                      <span className={cn("block font-display text-lg", t.featured ? "text-cyan" : "text-white")}>{t.name}</span>
                      <span className="mt-0.5 block text-sm text-fg-muted">{t.buyer}</span>
                    </th>
                    <td className="px-4 py-5 align-top">
                      <span className={cn("font-mono text-lg font-bold tabular-nums", t.featured ? "text-cyan" : "text-white")}>{t.price}</span>
                      <span className="ml-1 font-mono text-sm text-fg-subtle">{t.priceNote}</span>
                    </td>
                    <td className="px-4 py-5 align-top">
                      <p className="text-sm text-fg">{t.scope}</p>
                      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`${t.name} gated features`}>
                        {GATED.map((f) => {
                          const on = t.features.has(f);
                          return (
                            <li
                              key={f}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]",
                                on ? "border-cyan/35 text-cyan" : "border-white/10 text-fg-subtle line-through decoration-white/20",
                              )}
                            >
                              <Icon name={on ? "check" : "x"} className="h-3 w-3" />
                              <span className="sr-only">{on ? "Included:" : "Not included:"}</span>
                              {FEATURE_LABELS[f]}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="px-6 py-5 text-right align-top sm:px-8">
                      {isActive ? (
                        <Badge tint="sky">Active</Badge>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActive(t.id)}
                          className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs text-fg-muted transition-colors hover:border-violet hover:text-white"
                        >
                          Simulate
                          <span className="sr-only"> {t.name}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--color-line)] px-6 pt-5 sm:px-8">
          <span className="eyebrow text-fg-subtle">Unit economics</span>
          <DataLabel kind="projected" />
        </div>
        <dl className="grid grid-cols-2 gap-6 px-6 pb-6 pt-4 sm:grid-cols-3 sm:px-8 lg:grid-cols-5">
          {UNIT_ECONOMICS.map((u) => (
            <Stat key={u.label} label={u.label} value={u.value} accent={u.accent} />
          ))}
        </dl>
      </Glass>
    </section>
  );
}
