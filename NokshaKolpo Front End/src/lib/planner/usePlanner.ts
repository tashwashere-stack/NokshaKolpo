"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { DEFAULT_INPUTS, rankLayouts } from "./derive";
import type { CheckStatus, GenerationStage, LayoutCandidate, PlannerInputs } from "./types";
import type { FloorPlanLayers } from "@/components/planner/FloorPlan";

export type PlannerStep = "inputs" | "layout" | "compliance" | "evacuation" | "customize";
export type CheckFilter = "all" | CheckStatus;

export type PlannerState = {
  inputs: PlannerInputs;
  generatedFor: PlannerInputs | null;
  stage: GenerationStage;
  step: PlannerStep;
  selectedLayoutId: LayoutCandidate["id"] | null;
  selectedZoneId: string | null;
  layers: FloorPlanLayers;
  checkFilter: CheckFilter;
};

type Action =
  | { type: "setInput"; patch: Partial<PlannerInputs> }
  | { type: "loadPreset"; inputs: PlannerInputs }
  | { type: "generate" }
  | { type: "advanceStage" }
  | { type: "setStep"; step: PlannerStep }
  | { type: "selectLayout"; id: LayoutCandidate["id"] }
  | { type: "selectZone"; id: string | null }
  | { type: "toggleLayer"; layer: keyof FloorPlanLayers }
  | { type: "setCheckFilter"; filter: CheckFilter }
  | { type: "reset" };

export const STAGES: ReadonlyArray<{ id: Exclude<GenerationStage, "idle" | "done">; label: string }> = [
  { id: "parsing", label: "Reading constraints" },
  { id: "placing", label: "Placing zones" },
  { id: "validating", label: "Running safety checks" },
  { id: "simulating", label: "Simulating evacuation" },
];

const STAGE_ORDER: GenerationStage[] = ["idle", "parsing", "placing", "validating", "simulating", "done"];
const STAGE_MS = 650;

const initialState: PlannerState = {
  inputs: DEFAULT_INPUTS,
  generatedFor: null,
  stage: "idle",
  step: "inputs",
  selectedLayoutId: null,
  selectedZoneId: null,
  layers: { zones: true, routes: true, grid: true, labels: true, bottleneck: false },
  checkFilter: "all",
};

function reducer(state: PlannerState, action: Action): PlannerState {
  switch (action.type) {
    case "setInput":
      return { ...state, inputs: { ...state.inputs, ...action.patch } };
    case "loadPreset":
      return { ...state, inputs: action.inputs };
    case "generate":
      return { ...state, stage: "parsing", selectedZoneId: null };
    case "advanceStage": {
      const next = STAGE_ORDER[STAGE_ORDER.indexOf(state.stage) + 1] ?? "done";
      if (next !== "done") return { ...state, stage: next };
      const best = rankLayouts(state.inputs.priority)[0];
      return {
        ...state,
        stage: "done",
        generatedFor: state.inputs,
        selectedLayoutId: best?.id ?? "A",
        step: "layout",
      };
    }
    case "setStep":
      return { ...state, step: action.step };
    case "selectLayout":
      return { ...state, selectedLayoutId: action.id, selectedZoneId: null };
    case "selectZone":
      return { ...state, selectedZoneId: action.id };
    case "toggleLayer":
      return { ...state, layers: { ...state.layers, [action.layer]: !state.layers[action.layer] } };
    case "setCheckFilter":
      return { ...state, checkFilter: action.filter };
    case "reset":
      return initialState;
  }
}

function sameInputs(a: PlannerInputs | null, b: PlannerInputs) {
  if (!a) return false;
  return (Object.keys(b) as Array<keyof PlannerInputs>).every((k) => a[k] === b[k]);
}

export function usePlanner() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const generating = state.stage !== "idle" && state.stage !== "done";

  // Simulated pipeline: each stage advances after a short delay (mock — no solver runs).
  useEffect(() => {
    if (!generating) return;
    const t = window.setTimeout(() => dispatch({ type: "advanceStage" }), STAGE_MS);
    return () => window.clearTimeout(t);
  }, [generating, state.stage]);

  const params = state.generatedFor ?? state.inputs;
  const ranked = useMemo(() => rankLayouts(params.priority), [params.priority]);
  const layout = ranked.find((l) => l.id === state.selectedLayoutId) ?? ranked[0]!;
  const hasResult = state.generatedFor !== null;
  const stale = hasResult && !sameInputs(state.generatedFor, state.inputs);

  const actions = useMemo(
    () => ({
      setInput: (patch: Partial<PlannerInputs>) => dispatch({ type: "setInput", patch }),
      loadPreset: (inputs: PlannerInputs) => dispatch({ type: "loadPreset", inputs }),
      generate: () => dispatch({ type: "generate" }),
      setStep: (step: PlannerStep) => dispatch({ type: "setStep", step }),
      selectLayout: (id: LayoutCandidate["id"]) => dispatch({ type: "selectLayout", id }),
      selectZone: (id: string | null) => dispatch({ type: "selectZone", id }),
      toggleLayer: (layer: keyof FloorPlanLayers) => dispatch({ type: "toggleLayer", layer }),
      setCheckFilter: (filter: CheckFilter) => dispatch({ type: "setCheckFilter", filter }),
      reset: () => dispatch({ type: "reset" }),
    }),
    [],
  );

  const downloadReport = useCallback(() => {
    const report = {
      generator: "NokshaKolpo Round 1 mockup",
      note: "Illustrative mock output — not produced by a solver.",
      generatedAt: new Date().toISOString(),
      facility: params,
      selectedLayout: { id: layout.id, name: layout.name, utilization: layout.utilization, maxTravel: layout.maxTravel },
      candidates: ranked.map((l) => ({ id: l.id, name: l.name, safetyScore: l.safetyScore, spaceScore: l.spaceScore })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nokshakolpo-${params.facilityName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-layout-${layout.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [layout, params, ranked]);

  return { state, actions, ranked, layout, params, generating, hasResult, stale, downloadReport };
}

export type PlannerApi = ReturnType<typeof usePlanner>;
