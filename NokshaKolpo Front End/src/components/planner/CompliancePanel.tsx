"use client";

import { useMemo } from "react";
import { DataLabel } from "@/components/ui/DataLabel";
import { Glass } from "@/components/ui/Glass";
import { Segmented } from "@/components/ui/Segmented";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { checksFor } from "@/lib/planner/derive";
import type { CheckCategory, CheckStatus } from "@/lib/planner/types";
import type { CheckFilter, PlannerApi } from "@/lib/planner/usePlanner";
import { FloorPlan } from "./FloorPlan";
import { cn } from "@/lib/cn";

const STATUS: Record<CheckStatus, { icon: IconName; label: string; className: string }> = {
  pass: { icon: "check", label: "Pass", className: "text-success border-success/40 bg-success/10" },
  warn: { icon: "warn", label: "Warning", className: "text-amber border-amber/40 bg-amber/10" },
  fail: { icon: "x", label: "Fail", className: "text-rose border-rose/40 bg-rose/10" },
};

const CATEGORY: Record<CheckCategory, string> = {
  egress: "Egress",
  aisle: "Aisles",
  fire: "Fire safety",
  storage: "Storage",
};

export function CompliancePanel({ planner }: { planner: PlannerApi }) {
  const { state, actions, layout, params } = planner;
  const checks = useMemo(() => checksFor(layout, params), [layout, params]);
  const counts = {
    pass: checks.filter((c) => c.status === "pass").length,
    warn: checks.filter((c) => c.status === "warn").length,
    fail: checks.filter((c) => c.status === "fail").length,
  };
  const visible = state.checkFilter === "all" ? checks : checks.filter((c) => c.status === state.checkFilter);
  const flagged = checks.filter((c) => c.status !== "pass").flatMap((c) => c.zoneIds ?? []);
  const score = Math.round(((counts.pass + counts.warn * 0.5) / checks.length) * 100);

  const filters: ReadonlyArray<{ value: CheckFilter; label: string; count: number }> = [
    { value: "all", label: "All", count: checks.length },
    { value: "fail", label: "Fail", count: counts.fail },
    { value: "warn", label: "Warn", count: counts.warn },
    { value: "pass", label: "Pass", count: counts.pass },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Glass className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl text-white">Safety &amp; compliance checklist</h2>
            <p className="mt-0.5 text-sm text-fg-muted">
              Layout {layout.id} · {layout.name}
            </p>
          </div>
          <Segmented label="Filter checks by status" options={filters} value={state.checkFilter} onChange={actions.setCheckFilter} />
        </div>

        <ul className="mt-6 space-y-3">
          {visible.length === 0 && <li className="rounded-xl border border-white/10 p-6 text-center text-sm text-fg-muted">No checks in this group.</li>}
          {visible.map((c) => {
            const s = STATUS[c.status];
            return (
              <li key={c.id}>
                <details className="group rounded-xl border border-white/10 bg-white/[0.03] open:bg-white/[0.05]">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border", s.className)}>
                      <Icon name={s.icon} className="h-4 w-4" />
                      <span className="sr-only">{s.label}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-white">{c.rule}</span>
                      <span className="mt-0.5 block text-xs text-fg-subtle">
                        {CATEGORY[c.category]} · measured <span className="font-mono text-fg">{c.measured}</span> · required{" "}
                        <span className="font-mono text-fg">{c.required}</span>
                      </span>
                    </span>
                    <Icon name="arrow" className="h-4 w-4 shrink-0 text-fg-subtle transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="border-t border-white/10 px-4 py-3 pl-16 text-sm text-fg-muted">{c.detail}</p>
                </details>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-xs text-fg-subtle">Mock results with reference thresholds. Rule values will be verified against BNBC 2020 and DIFE during the build phase.</p>
      </Glass>

      <aside className="space-y-6">
        <Glass tint={counts.fail ? "rose" : counts.warn ? "amber" : "teal"} className="p-5">
          <p className="flex items-center justify-between gap-2">
            <span className="eyebrow text-fg-muted">Compliance score</span>
            <DataLabel kind="illustrative" />
          </p>
          <p className="mt-2 font-mono text-5xl font-bold text-white tabular-nums">{score}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tint="teal">{counts.pass} pass</Badge>
            <Badge tint="amber">{counts.warn} warn</Badge>
            <Badge tint="rose">{counts.fail} fail</Badge>
          </div>
        </Glass>

        <Glass className="p-4">
          <p className="eyebrow mb-3 text-fg-subtle">Flagged zones</p>
          <FloorPlan
            layout={layout}
            inputs={params}
            layers={{ routes: false, grid: false, labels: true }}
            highlightZoneIds={flagged}
            title={`Floor plan with ${new Set(flagged).size} flagged zones outlined`}
          />
          <p className="mt-3 text-xs text-fg-subtle">Dashed outlines mark zones involved in a warning or failure.</p>
        </Glass>

        <Button className="w-full" onClick={() => actions.setStep("evacuation")}>
          Run evacuation evaluation <Icon name="arrow" className="h-4 w-4" />
        </Button>
      </aside>
    </div>
  );
}
