"use client";

import { Glass } from "@/components/ui/Glass";
import { Badge } from "@/components/ui/Badge";
import { checksFor, compositeScore } from "@/lib/planner/derive";
import type { LayoutCandidate, PlannerInputs } from "@/lib/planner/types";
import { cn } from "@/lib/cn";

export function CandidateList({
  ranked,
  selectedId,
  params,
  onSelect,
}: {
  ranked: ReadonlyArray<LayoutCandidate>;
  selectedId: LayoutCandidate["id"];
  params: PlannerInputs;
  onSelect: (id: LayoutCandidate["id"]) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Candidate layouts, ranked" className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
      {ranked.map((l, i) => {
        const active = l.id === selectedId;
        const checks = checksFor(l, params);
        const fails = checks.filter((c) => c.status === "fail").length;
        const warns = checks.filter((c) => c.status === "warn").length;
        return (
          <Glass
            as="button"
            type="button"
            role="radio"
            aria-checked={active}
            key={l.id}
            tint={active ? "teal" : "indigo"}
            interactive
            onClick={() => onSelect(l.id)}
            className={cn("w-full p-4 text-left", active && "ring-1 ring-teal/60")}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-fg-subtle">
                  #{i + 1} · Layout {l.id}
                </p>
                <p className="mt-0.5 font-display text-lg text-white">{l.name}</p>
              </div>
              <p className="text-right">
                <span className="block font-mono text-2xl font-bold text-white tabular-nums">{compositeScore(l, params.priority)}</span>
                <span className="text-[10px] uppercase tracking-wider text-fg-subtle">score</span>
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tint="sky">{l.utilization}% used</Badge>
              {fails > 0 && <Badge tint="rose">{fails} fail</Badge>}
              {warns > 0 && <Badge tint="amber">{warns} warn</Badge>}
              {fails === 0 && warns === 0 && <Badge tint="teal">All pass</Badge>}
            </div>
          </Glass>
        );
      })}
    </div>
  );
}
