"use client";

import { useId, useState, type FormEvent } from "react";
import { Glass } from "@/components/ui/Glass";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { PRESETS, requiredExits } from "@/lib/planner/derive";
import type { FacilityType, PlannerInputs } from "@/lib/planner/types";
import type { PlannerApi } from "@/lib/planner/usePlanner";
import { GenerationProgress } from "./GenerationProgress";

type NumericKey = "width" | "length" | "workers" | "exits";

const LIMITS: Record<NumericKey, { min: number; max: number; step: number; unit: string; label: string; hint: string }> = {
  width: { min: 20, max: 200, step: 1, unit: "m", label: "Floor width", hint: "20–200 m" },
  length: { min: 15, max: 150, step: 1, unit: "m", label: "Floor length", hint: "15–150 m" },
  workers: { min: 10, max: 5000, step: 10, unit: "people", label: "Workers per shift", hint: "Peak occupancy" },
  exits: { min: 2, max: 4, step: 1, unit: "exits", label: "Available exits", hint: "2–4 external exits" },
};

const FACILITY_TYPES = [
  { value: "rmg", label: "RMG factory" },
  { value: "warehouse", label: "Warehouse" },
  { value: "mixed", label: "Mixed use" },
] as const satisfies ReadonlyArray<{ value: FacilityType; label: string }>;

function validate(inputs: PlannerInputs): Partial<Record<keyof PlannerInputs, string>> {
  const errors: Partial<Record<keyof PlannerInputs, string>> = {};
  if (!inputs.facilityName.trim()) errors.facilityName = "Give the facility a name.";
  (Object.keys(LIMITS) as NumericKey[]).forEach((k) => {
    const { min, max, unit } = LIMITS[k];
    const v = inputs[k];
    if (!Number.isFinite(v) || v < min || v > max) errors[k] = `Enter ${min}–${max} ${unit}.`;
  });
  return errors;
}

function NumberField({
  name,
  value,
  error,
  onChange,
}: {
  name: NumericKey;
  value: number;
  error?: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const cfg = LIMITS[name];
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-fg-muted">
        {cfg.label}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-white/[0.04] focus-within:border-teal/70 ${error ? "border-rose/70" : "border-white/15"}`}
      >
        <input
          id={id}
          name={name}
          type="number"
          inputMode="numeric"
          min={cfg.min}
          max={cfg.max}
          step={cfg.step}
          value={Number.isNaN(value) ? "" : value}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-hint`}
          className="w-full bg-transparent px-3.5 py-2.5 font-mono text-white tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="pr-3.5 text-xs text-fg-subtle">{cfg.unit}</span>
      </div>
      <p id={`${id}-hint`} className={`mt-1 text-xs ${error ? "text-rose" : "text-fg-subtle"}`}>
        {error ?? cfg.hint}
      </p>
    </div>
  );
}

export function InputsPanel({ planner }: { planner: PlannerApi }) {
  const { state, actions, generating, hasResult, stale } = planner;
  const { inputs } = state;
  const [submitted, setSubmitted] = useState(false);
  const errors = validate(inputs);
  const shownErrors = submitted ? errors : {};
  const nameId = useId();
  const priorityId = useId();
  const need = requiredExits(Number.isFinite(inputs.workers) ? inputs.workers : 0);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) actions.generate();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Glass as="form" onSubmit={onSubmit} noValidate className="p-6 sm:p-8" aria-labelledby="inputs-title">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="inputs-title" className="text-2xl text-white">
              Describe the facility
            </h2>
            <p className="mt-1 text-sm text-fg-muted">Structured inputs become hard constraints for layout generation.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Load a sample facility">
            {PRESETS.map((p) => (
              <Button key={p.id} size="sm" variant="glass" onClick={() => actions.loadPreset(p.inputs)} disabled={generating}>
                {p.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="hairline my-6" />

        <fieldset disabled={generating} className="grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Facility parameters</legend>
          <div className="sm:col-span-2">
            <label htmlFor={nameId} className="mb-1.5 block text-sm text-fg-muted">
              Facility name
            </label>
            <input
              id={nameId}
              value={inputs.facilityName}
              onChange={(e) => actions.setInput({ facilityName: e.target.value })}
              aria-invalid={Boolean(shownErrors.facilityName)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-white outline-none focus:border-teal/70"
            />
            {shownErrors.facilityName && <p className="mt-1 text-xs text-rose">{shownErrors.facilityName}</p>}
          </div>

          <div className="sm:col-span-2">
            <p className="mb-1.5 text-sm text-fg-muted" id="ftype">
              Facility type
            </p>
            <Segmented
              label="Facility type"
              options={FACILITY_TYPES}
              value={inputs.facilityType}
              onChange={(v) => actions.setInput({ facilityType: v })}
            />
          </div>

          {(Object.keys(LIMITS) as NumericKey[]).map((k) => (
            <NumberField key={k} name={k} value={inputs[k]} error={shownErrors[k]} onChange={(v) => actions.setInput({ [k]: v })} />
          ))}

          <div className="sm:col-span-2">
            <div className="mb-2 flex items-baseline justify-between">
              <label htmlFor={priorityId} className="text-sm text-fg-muted">
                Optimisation priority
              </label>
              <span className="font-mono text-xs text-fg">
                {100 - inputs.priority}% space · {inputs.priority}% safety
              </span>
            </div>
            <input
              id={priorityId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={inputs.priority}
              onChange={(e) => actions.setInput({ priority: e.target.valueAsNumber })}
              aria-valuetext={`${inputs.priority}% safety weighting`}
              className="w-full accent-teal"
            />
            <div className="mt-1 flex justify-between text-xs text-fg-subtle">
              <span>Maximise floor capacity</span>
              <span>Maximise worker safety</span>
            </div>
          </div>
        </fieldset>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={generating}>
            <Icon name="spark" className="h-4 w-4" />
            {generating ? "Generating…" : hasResult ? (stale ? "Regenerate layouts" : "Generate again") : "Generate layouts"}
          </Button>
          {hasResult && !generating && (
            <Button variant="ghost" onClick={() => actions.setStep("layout")}>
              View results <Icon name="arrow" className="h-4 w-4" />
            </Button>
          )}
          {stale && !generating && <p className="text-xs text-amber">Inputs changed since the last run.</p>}
        </div>
      </Glass>

      <aside className="space-y-4" aria-label="Constraint summary">
        <Glass tint="teal" className="p-5">
          <p className="eyebrow text-teal">Derived constraints</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Floor area</dt>
              <dd className="font-mono text-white">
                {Number.isFinite(inputs.width * inputs.length) ? (inputs.width * inputs.length).toLocaleString("en-US") : "—"} m²
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Area per worker</dt>
              <dd className="font-mono text-white">
                {inputs.workers > 0 && Number.isFinite(inputs.width * inputs.length)
                  ? ((inputs.width * inputs.length) / inputs.workers).toFixed(1)
                  : "—"}{" "}
                m²
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Exits required</dt>
              <dd className={`font-mono ${inputs.exits >= need ? "text-success" : "text-rose"}`}>
                {need} min · {inputs.exits} given
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Main aisle</dt>
              <dd className="font-mono text-white">≥ 1.2 m</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Max travel</dt>
              <dd className="font-mono text-white">≤ 45 m</dd>
            </div>
          </dl>
          <p className="mt-4 text-[11px] leading-relaxed text-fg-subtle">Reference thresholds, to be verified against BNBC 2020 &amp; DIFE in the build phase.</p>
        </Glass>

        <GenerationProgress stage={state.stage} />
      </aside>
    </div>
  );
}
