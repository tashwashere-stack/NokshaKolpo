"use client";

import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { Toggle } from "@/components/ui/Toggle";
import { Stat } from "@/components/ui/Stat";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { egressSeconds, formatDuration, scaleFactor } from "@/lib/planner/derive";
import type { PlannerApi } from "@/lib/planner/usePlanner";
import { CandidateList } from "./CandidateList";
import { FloorPlan, ZONE_STYLE, type FloorPlanLayers } from "./FloorPlan";

const LAYER_LABELS: ReadonlyArray<{ key: keyof FloorPlanLayers; label: string }> = [
  { key: "zones", label: "Zones" },
  { key: "routes", label: "Exit paths" },
  { key: "labels", label: "Labels" },
  { key: "grid", label: "Grid" },
];

export function LayoutPanel({ planner }: { planner: PlannerApi }) {
  const { state, actions, ranked, layout, params, downloadReport } = planner;
  const { sx, sy } = scaleFactor(params);
  const zone = layout.zones.find((z) => z.id === state.selectedZoneId) ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <div>
        <p className="eyebrow mb-3 text-fg-subtle">Ranked candidates</p>
        <CandidateList ranked={ranked} selectedId={layout.id} params={params} onSelect={actions.selectLayout} />
      </div>

      <div className="space-y-6">
        <Glass className="p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl text-white">
                Layout {layout.id} · {layout.name}
              </h2>
              <p className="mt-0.5 max-w-xl text-sm text-fg-muted">{layout.strategy}</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Map layers">
              {LAYER_LABELS.map((l) => (
                <Toggle key={l.key} label={l.label} checked={state.layers[l.key]} onChange={() => actions.toggleLayer(l.key)} />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-950/40 p-2 sm:p-4">
            <FloorPlan
              layout={layout}
              inputs={params}
              layers={{ ...state.layers, bottleneck: false }}
              selectedZoneId={state.selectedZoneId}
              onSelectZone={actions.selectZone}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-fg-muted" aria-label="Legend">
              {Object.entries(ZONE_STYLE).map(([kind, s]) => (
                <li key={kind} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border" style={{ borderColor: s.color, background: `${s.color}33` }} />
                  {s.label}
                </li>
              ))}
              <li className="flex items-center gap-1.5">
                <span className="h-1 w-3 rounded bg-success" /> Exit
              </li>
            </ul>
            <p className="text-xs text-fg-subtle">Select a zone to inspect it.</p>
          </div>
        </Glass>

        <div className="grid items-start gap-6 md:grid-cols-[1fr_280px]">
          <Glass className="relative grid grid-cols-2 gap-5 p-5 pt-10 sm:grid-cols-4">
            <DataLabel kind="illustrative" className="absolute left-5 top-4" />
            <Stat label="Floor utilisation" value={`${layout.utilization}%`} accent="teal" />
            <Stat label="Narrowest aisle" value={`${(layout.minAisle * Math.min(sx, sy)).toFixed(1)} m`} accent={layout.minAisle < 1.2 ? "amber" : "white"} />
            <Stat label="Max travel" value={`${Math.round(layout.maxTravel * Math.max(sx, sy))} m`} />
            <Stat label="Est. egress" value={formatDuration(egressSeconds(layout, params))} accent="violet" />
          </Glass>

          <Glass tint={zone ? "sky" : "indigo"} className="p-5" aria-live="polite">
            {zone ? (
              <>
                <p className="eyebrow" style={{ color: ZONE_STYLE[zone.kind].color }}>
                  {ZONE_STYLE[zone.kind].label}
                </p>
                <p className="mt-1 font-display text-lg text-white">{zone.label}</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <dt className="text-fg-subtle">Size</dt>
                  <dd className="text-right font-mono text-white">
                    {(zone.w * sx).toFixed(1)} × {(zone.h * sy).toFixed(1)} m
                  </dd>
                  <dt className="text-fg-subtle">Area</dt>
                  <dd className="text-right font-mono text-white">{Math.round(zone.w * sx * zone.h * sy)} m²</dd>
                  {zone.headcount !== undefined && (
                    <>
                      <dt className="text-fg-subtle">Headcount</dt>
                      <dd className="text-right font-mono text-white">
                        {Math.round((zone.headcount * params.workers) / 600)}
                      </dd>
                    </>
                  )}
                </dl>
              </>
            ) : (
              <div className="flex h-full flex-col justify-between gap-4">
                <p className="text-sm text-fg-muted">No zone selected. Click or tab to a zone on the plan to see its dimensions and headcount.</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => actions.setStep("compliance")}>
                    Safety checklist <Icon name="arrow" className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="glass" onClick={() => actions.setStep("customize")}>
                    Customize
                  </Button>
                  <Button size="sm" variant="glass" onClick={downloadReport}>
                    <Icon name="download" className="h-3.5 w-3.5" /> Export
                  </Button>
                </div>
              </div>
            )}
          </Glass>
        </div>
      </div>
    </div>
  );
}
