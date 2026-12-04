/**
 * Presentation helpers for the mock planner. These only scale and rank the fixture
 * data for display — they are not the geometry engine (built in Round 3).
 */
import { MOCK_LAYOUTS, REFERENCE_FLOOR } from "./mockLayouts";
import type { ComplianceCheck, LayoutCandidate, PlannerInputs } from "./types";

export const DEFAULT_INPUTS: PlannerInputs = {
  facilityName: "Gazipur Knit Unit 2",
  facilityType: "rmg",
  width: 60,
  length: 40,
  workers: 600,
  exits: 4,
  priority: 70,
};

export const PRESETS: ReadonlyArray<{ id: string; label: string; inputs: PlannerInputs }> = [
  { id: "gazipur", label: "Gazipur knit unit", inputs: DEFAULT_INPUTS },
  {
    id: "savar",
    label: "Savar EPZ woven",
    inputs: { facilityName: "Savar EPZ Woven Block C", facilityType: "rmg", width: 84, length: 54, workers: 1100, exits: 4, priority: 85 },
  },
  {
    id: "ctg",
    label: "Chattogram warehouse",
    inputs: { facilityName: "Chattogram Bonded Warehouse", facilityType: "warehouse", width: 48, length: 32, workers: 140, exits: 2, priority: 40 },
  },
];

export function requiredExits(workers: number): number {
  if (workers > 1000) return 4;
  if (workers > 500) return 3;
  return 2;
}

/** Weighted composite score used to order candidates by the user's space ↔ safety priority. */
export function compositeScore(layout: LayoutCandidate, priority: number): number {
  const w = priority / 100;
  return Math.round(layout.safetyScore * w + layout.spaceScore * (1 - w));
}

export function rankLayouts(priority: number): LayoutCandidate[] {
  return [...MOCK_LAYOUTS].sort((a, b) => compositeScore(b, priority) - compositeScore(a, priority));
}

export function scaleFactor(inputs: PlannerInputs) {
  return { sx: inputs.width / REFERENCE_FLOOR.width, sy: inputs.length / REFERENCE_FLOOR.length };
}

export function egressSeconds(layout: LayoutCandidate, inputs: PlannerInputs): number {
  const loadFactor = inputs.workers / REFERENCE_FLOOR.workers;
  const exitFactor = 4 / Math.max(2, Math.min(4, inputs.exits));
  return Math.round(layout.baseEgressSeconds * (0.55 + 0.45 * loadFactor) * exitFactor);
}

export function visibleExits(layout: LayoutCandidate, inputs: PlannerInputs) {
  const order = ["N", "S", "W", "E"];
  return [...layout.exits].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).slice(0, inputs.exits);
}

/** Checks for display, with the exit-count rule reflecting the user's inputs. */
export function checksFor(layout: LayoutCandidate, inputs: PlannerInputs): ComplianceCheck[] {
  const need = requiredExits(inputs.workers);
  return layout.checks.map((c) =>
    c.id === "exit-count"
      ? {
          ...c,
          status: inputs.exits >= need ? "pass" : "fail",
          measured: `${inputs.exits} exits`,
          required: `≥ ${need} exits (${inputs.workers.toLocaleString("en-US")} occupants)`,
        }
      : c,
  );
}

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
