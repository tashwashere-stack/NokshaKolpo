"use client";

import { useId, useMemo } from "react";
import { DataLabel } from "@/components/ui/DataLabel";
import { Glass } from "@/components/ui/Glass";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Stat } from "@/components/ui/Stat";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { egressSeconds, formatDuration, visibleExits } from "@/lib/planner/derive";
import { useEvacuation } from "@/lib/planner/useEvacuation";
import type { PlannerApi } from "@/lib/planner/usePlanner";
import { FloorPlan } from "./FloorPlan";

export function EvacuationPanel({ planner }: { planner: PlannerApi }) {
  const { layout, params, ranked, actions, downloadReport } = planner;
  const exitIds = useMemo(() => visibleExits(layout, params).map((e) => e.id), [layout, params]);
  const sim = useEvacuation(layout, exitIds, params.workers);
  const scrubId = useId();
  const totalSeconds = egressSeconds(layout, params);
  const evacuatedPeople = Math.round((sim.evacuated / Math.max(1, sim.total)) * params.workers);

  const comparison = ranked.map((l) => ({ id: l.id, name: l.name, seconds: egressSeconds(l, params) }));
  const slowest = Math.max(...comparison.map((c) => c.seconds));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Glass className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl text-white">Disaster &amp; evacuation evaluation</h2>
            <p className="mt-0.5 text-sm text-fg-muted">
              Layout {layout.id} · {params.workers.toLocaleString("en-US")} occupants · {exitIds.length} exits
            </p>
          </div>
          <div className="flex gap-2">
            {sim.playing ? (
              <Button size="sm" variant="glass" onClick={sim.pause}>
                <Icon name="pause" className="h-3.5 w-3.5" /> Pause
              </Button>
            ) : (
              <Button size="sm" onClick={sim.play}>
                <Icon name="play" className="h-3.5 w-3.5" /> {sim.progress >= 1 ? "Replay" : sim.progress > 0 ? "Resume" : "Run simulation"}
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={sim.reset} aria-label="Reset simulation">
              <Icon name="reset" className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-950/40 p-2 sm:p-4">
          <FloorPlan
            layout={layout}
            inputs={params}
            layers={{ grid: false, labels: true, bottleneck: true }}
            agents={sim.agents}
            title={`Evacuation simulation, ${Math.round(sim.progress * 100)}% complete`}
          />
        </div>

        <div className="mt-4">
          <label htmlFor={scrubId} className="sr-only">
            Simulation time
          </label>
          <input
            id={scrubId}
            type="range"
            min={0}
            max={1000}
            value={Math.round(sim.progress * 1000)}
            onChange={(e) => sim.seek(e.target.valueAsNumber / 1000)}
            aria-valuetext={`t = ${formatDuration(sim.progress * totalSeconds)}`}
            className="w-full accent-teal"
          />
          <div className="mt-1 flex justify-between font-mono text-xs text-fg-subtle">
            <span>t = {formatDuration(sim.progress * totalSeconds)}</span>
            <span>{formatDuration(totalSeconds)}</span>
          </div>
        </div>
      </Glass>

      <aside className="space-y-6">
        <Glass tint="violet" className="space-y-5 p-5">
          <DataLabel kind="illustrative" text="Illustrative simulation" />
          <div className="grid grid-cols-2 gap-5">
            <Stat label="Total egress time" value={formatDuration(totalSeconds)} accent="violet" />
            <Stat label="Evacuated" value={evacuatedPeople.toLocaleString("en-US")} accent="teal" hint={`of ${params.workers.toLocaleString("en-US")}`} />
          </div>
          <ProgressBar value={(sim.evacuated / Math.max(1, sim.total)) * 100} tint="teal" label="Share of occupants evacuated" />
          <div className="rounded-xl border border-rose/30 bg-rose/10 p-3">
            <p className="eyebrow text-rose">Predicted bottleneck</p>
            <p className="mt-1 text-sm text-white">{layout.bottleneck.label}</p>
          </div>
        </Glass>

        <Glass className="p-5">
          <p className="eyebrow mb-4 text-fg-subtle">Δ Egress across candidates</p>
          <ul className="space-y-3">
            {comparison.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => actions.selectLayout(c.id)}
                  className="w-full rounded-lg text-left"
                  aria-label={`Show layout ${c.id}, ${c.name}, egress ${formatDuration(c.seconds)}`}
                >
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className={c.id === layout.id ? "text-white" : "text-fg-muted"}>
                      {c.id} · {c.name}
                    </span>
                    <span className="font-mono text-fg">{formatDuration(c.seconds)}</span>
                  </div>
                  <ProgressBar value={(c.seconds / slowest) * 100} tint={c.id === layout.id ? "teal" : "indigo"} label={`Layout ${c.id} egress time`} />
                </button>
              </li>
            ))}
          </ul>
        </Glass>

        <Button className="w-full" onClick={() => actions.setStep("customize")}>
          Customize this layout <Icon name="arrow" className="h-4 w-4" />
        </Button>
        <Button variant="glass" className="w-full" onClick={downloadReport}>
          <Icon name="download" className="h-4 w-4" /> Download layout report (JSON)
        </Button>
      </aside>
    </div>
  );
}
