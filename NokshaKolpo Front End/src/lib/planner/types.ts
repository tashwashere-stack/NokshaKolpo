export type ZoneKind = "production" | "storage" | "office" | "utility" | "amenity";

/** All geometry is in metres on a reference 60 m × 40 m floor, scaled to user input at render time. */
export type Zone = {
  id: string;
  label: string;
  kind: ZoneKind;
  x: number;
  y: number;
  w: number;
  h: number;
  headcount?: number;
};

export type Exit = { id: string; label: string; x: number; y: number; side: "N" | "S" | "E" | "W" };

export type Point = readonly [number, number];

export type Route = { id: string; exitId: string; points: ReadonlyArray<Point> };

export type CheckStatus = "pass" | "warn" | "fail";
export type CheckCategory = "egress" | "aisle" | "fire" | "storage";

export type ComplianceCheck = {
  id: string;
  rule: string;
  category: CheckCategory;
  status: CheckStatus;
  measured: string;
  required: string;
  detail: string;
  zoneIds?: string[];
};

export type LayoutCandidate = {
  id: "A" | "B" | "C";
  name: string;
  strategy: string;
  safetyScore: number;
  spaceScore: number;
  utilization: number;
  minAisle: number;
  maxTravel: number;
  /** Seconds to clear the floor at the reference headcount of 600. */
  baseEgressSeconds: number;
  bottleneck: { x: number; y: number; label: string };
  zones: Zone[];
  exits: Exit[];
  routes: Route[];
  checks: ComplianceCheck[];
};

export type FacilityType = "rmg" | "warehouse" | "mixed";

export type PlannerInputs = {
  facilityName: string;
  facilityType: FacilityType;
  width: number;
  length: number;
  workers: number;
  exits: number;
  /** 0 = maximise space, 100 = maximise safety. */
  priority: number;
};

export type GenerationStage = "idle" | "parsing" | "placing" | "validating" | "simulating" | "done";
