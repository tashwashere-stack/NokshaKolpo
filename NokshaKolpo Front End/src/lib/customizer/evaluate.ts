/**
 * Client-side predicted-score heuristic for the drag-and-drop customizer.
 *
 * This is deliberately simple, deterministic browser code: a grid flood-fill for walking
 * distance and corridor-width sampling. It is NOT the production geometry engine
 * (OR-Tools CP-SAT / Shapely) or the XGBoost ranking model — those are built in the
 * Dec 11–20 build window (Rulebook §5.3). Thresholds are reference values pending
 * verification against BNBC 2020 / DIFE.
 */
import { requiredExits } from "@/lib/planner/derive";
import type { CheckStatus } from "@/lib/planner/types";
import { BLOCK_SPECS } from "./blocks";
import type { Block, Floor } from "./types";

export const THRESHOLDS = {
  maxTravel: 45,
  minRouteWidth: 1.2,
  extinguisherRadius: 15,
  panelSeparation: 1.5,
} as const;

export type EvalCheck = { id: string; label: string; status: CheckStatus; detail: string };

export type Evaluation = {
  ready: boolean;
  overall: number;
  exitAccess: number;
  flow: number;
  compliance: number;
  maxTravel: number | null;
  minRouteWidth: number | null;
  trapped: number;
  usableExits: number;
  requiredExits: number;
  checks: EvalCheck[];
  paths: Array<Array<readonly [number, number]>>;
  bottlenecks: Array<readonly [number, number]>;
  problemBlockIds: string[];
};

type Rect = { x: number; y: number; w: number; h: number };

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const gap = (a: Rect, b: Rect) => {
  const dx = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h));
  return Math.hypot(dx, dy);
};
const center = (r: Rect) => [r.x + r.w / 2, r.y + r.h / 2] as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const statusScore: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };

export function evaluateLayout(blocks: ReadonlyArray<Block>, floor: Floor): Evaluation {
  const { width: W, length: L } = floor;
  const c = Math.max(0.5, Math.ceil((Math.max(W, L) / 120) * 2) / 2);
  const nx = Math.ceil(W / c);
  const ny = Math.ceil(L / c);
  const idx = (i: number, j: number) => j * nx + i;
  const cellCenter = (i: number, j: number) => [(i + 0.5) * c, (j + 0.5) * c] as const;

  const solids = blocks.filter((b) => BLOCK_SPECS[b.kind].solid);
  const machines = blocks.filter((b) => b.kind === "machinery");
  const exits = blocks.filter((b) => b.kind === "exit");
  const required = requiredExits(floor.workers);

  // 1. Occupancy grid.
  const solid = new Uint8Array(nx * ny);
  for (const b of solids) {
    const i0 = Math.max(0, Math.floor(b.x / c));
    const i1 = Math.min(nx - 1, Math.ceil((b.x + b.w) / c) - 1);
    const j0 = Math.max(0, Math.floor(b.y / c));
    const j1 = Math.min(ny - 1, Math.ceil((b.y + b.h) / c) - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) solid[idx(i, j)] = 1;
  }

  // 2. Exit source cells (first free row inside each exit) and blocked exits.
  const dist = new Float64Array(nx * ny).fill(Infinity);
  const exitOf = new Int16Array(nx * ny).fill(-1);
  const queue: number[] = [];
  const blockedExitIds: string[] = [];
  const approachDepth = Math.max(1, Math.round(1 / c)); // ~1 m of clear floor inside each exit
  exits.forEach((e, ei) => {
    const cells: number[] = [];
    const approach: number[] = [];
    const horizontal = e.w >= e.h;
    for (let d = 0; d < approachDepth; d++) {
      if (horizontal) {
        const j = e.y <= 0.01 ? d : ny - 1 - d;
        for (let i = Math.floor(e.x / c); i < Math.ceil((e.x + e.w) / c) && i < nx; i++) (d === 0 ? cells : approach).push(idx(i, j));
      } else {
        const i = e.x <= 0.01 ? d : nx - 1 - d;
        for (let j = Math.floor(e.y / c); j < Math.ceil((e.y + e.h) / c) && j < ny; j++) (d === 0 ? cells : approach).push(idx(i, j));
      }
    }
    const free = cells.filter((k) => !solid[k]);
    const all = [...cells, ...approach];
    if (all.filter((k) => !solid[k]).length < all.length * 0.75) blockedExitIds.push(e.id);
    for (const k of free) {
      if (dist[k] !== 0) {
        dist[k] = 0;
        exitOf[k] = ei;
        queue.push(k);
      }
    }
  });

  // 3. Multi-source BFS (4-connected, conservative walking distance).
  for (let q = 0; q < queue.length; q++) {
    const k = queue[q]!;
    const i = k % nx;
    const j = (k - i) / nx;
    const neighbours = [i > 0 ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, j > 0 ? k - nx : -1, j < ny - 1 ? k + nx : -1];
    for (const n of neighbours) {
      if (n < 0 || solid[n] || dist[n] !== Infinity) continue;
      dist[n] = dist[k]! + c;
      exitOf[n] = exitOf[k]!;
      queue.push(n);
    }
  }

  // 4. Local clear width = min(horizontal run, vertical run) of free cells.
  const hRun = new Float32Array(nx * ny);
  const vRun = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    let i = 0;
    while (i < nx) {
      if (solid[idx(i, j)]) {
        i++;
        continue;
      }
      let e = i;
      while (e < nx && !solid[idx(e, j)]) e++;
      for (let t = i; t < e; t++) hRun[idx(t, j)] = (e - i) * c;
      i = e;
    }
  }
  for (let i = 0; i < nx; i++) {
    let j = 0;
    while (j < ny) {
      if (solid[idx(i, j)]) {
        j++;
        continue;
      }
      let e = j;
      while (e < ny && !solid[idx(i, e)]) e++;
      for (let t = j; t < e; t++) vRun[idx(i, t)] = (e - j) * c;
      j = e;
    }
  }
  const widthAt = (k: number) => Math.min(hRun[k]!, vRun[k]!);

  // 5. Workstation origins: free cells ringing each machinery block; worst-case worker per block.
  let maxTravel = 0;
  let trapped = 0;
  const problem = new Set<string>(blockedExitIds);
  const paths: Evaluation["paths"] = [];
  const bottleneckKeys = new Map<string, readonly [number, number]>();
  let narrowPaths = 0;
  let minRouteWidth = Infinity;
  const exitLoad = new Map<number, number>();

  for (const m of machines) {
    const i0 = Math.max(0, Math.floor(m.x / c) - 1);
    const i1 = Math.min(nx - 1, Math.ceil((m.x + m.w) / c));
    const j0 = Math.max(0, Math.floor(m.y / c) - 1);
    const j1 = Math.min(ny - 1, Math.ceil((m.y + m.h) / c));
    let worst = -1;
    let worstCell = -1;
    let anyRing = false;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (i !== i0 && i !== i1 && j !== j0 && j !== j1) continue;
        const k = idx(i, j);
        if (solid[k]) continue;
        anyRing = true;
        if (dist[k] === Infinity) continue;
        if (dist[k]! > worst) {
          worst = dist[k]!;
          worstCell = k;
        }
      }
    }
    if (!anyRing || worstCell < 0) {
      trapped++;
      problem.add(m.id);
      continue;
    }
    maxTravel = Math.max(maxTravel, worst);

    // Trace the descent path from the worst-placed worker to the nearest exit.
    const path: Array<readonly [number, number]> = [];
    let k = worstCell;
    let pathMin = Infinity;
    let guard = nx * ny;
    while (guard-- > 0) {
      const i = k % nx;
      const j = (k - i) / nx;
      path.push(cellCenter(i, j));
      const w = widthAt(k);
      if (w < pathMin) pathMin = w;
      if (w < THRESHOLDS.minRouteWidth) {
        const [px, py] = cellCenter(i, j);
        bottleneckKeys.set(`${Math.round(px / 2)}:${Math.round(py / 2)}`, [px, py]);
      }
      if (dist[k] === 0) break;
      const neighbours = [i > 0 ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, j > 0 ? k - nx : -1, j < ny - 1 ? k + nx : -1];
      let next = -1;
      for (const n of neighbours) if (n >= 0 && dist[n]! < dist[k]! && (next < 0 || dist[n]! < dist[next]!)) next = n;
      if (next < 0) break;
      k = next;
    }
    exitLoad.set(exitOf[k]!, (exitLoad.get(exitOf[k]!) ?? 0) + 1);
    if (pathMin < THRESHOLDS.minRouteWidth) narrowPaths++;
    minRouteWidth = Math.min(minRouteWidth, pathMin);
    paths.push(simplify(path));
  }

  // 6. Placement sanity: overlaps between solids, exits blocked, aisles obstructed.
  const overlapping = new Set<string>();
  for (let a = 0; a < solids.length; a++)
    for (let b = a + 1; b < solids.length; b++)
      if (overlap(solids[a]!, solids[b]!)) {
        overlapping.add(solids[a]!.id);
        overlapping.add(solids[b]!.id);
      }
  overlapping.forEach((id) => problem.add(id));

  const aisles = blocks.filter((b) => b.kind === "aisle");
  const obstructedAisles = aisles.filter((a) => solids.some((s) => overlap(a, s)));
  obstructedAisles.forEach((a) => problem.add(a.id));

  const extinguishers = blocks.filter((b) => b.kind === "extinguisher");
  const uncovered = machines.filter((m) => {
    const [mx, my] = center(m);
    return !extinguishers.some((e) => {
      const [ex, ey] = center(e);
      return Math.hypot(mx - ex, my - ey) <= THRESHOLDS.extinguisherRadius;
    });
  });

  const panels = blocks.filter((b) => b.kind === "electrical");
  const storage = blocks.filter((b) => b.kind === "storage");
  const panelGaps = panels.map((p) => ({ p, g: storage.length ? Math.min(...storage.map((s) => gap(p, s))) : Infinity }));
  const minPanelGap = panelGaps.length ? Math.min(...panelGaps.map((x) => x.g)) : Infinity;
  panelGaps.filter((x) => x.g < THRESHOLDS.panelSeparation).forEach((x) => problem.add(x.p.id));

  const usableExits = exits.length - blockedExitIds.length;
  const ready = machines.length > 0;
  const routeWidth = minRouteWidth === Infinity ? null : minRouteWidth;

  // 7. Checklist.
  const checks: EvalCheck[] = [
    {
      id: "exit-count",
      label: "Enough usable exits for the occupant load",
      status: usableExits >= required ? "pass" : usableExits >= 1 ? "warn" : "fail",
      detail: `${usableExits} usable of ${required} required for ${floor.workers.toLocaleString("en-US")} occupants`,
    },
    {
      id: "exit-clear",
      label: "Exits unobstructed",
      status: blockedExitIds.length ? "fail" : exits.length ? "pass" : "fail",
      detail: blockedExitIds.length ? `${blockedExitIds.length} exit(s) blocked by solid blocks` : exits.length ? "All exit approaches clear" : "No exits placed",
    },
    {
      id: "travel",
      label: `Travel distance ≤ ${THRESHOLDS.maxTravel} m`,
      status: !ready ? "warn" : trapped ? "fail" : maxTravel <= THRESHOLDS.maxTravel ? "pass" : maxTravel <= THRESHOLDS.maxTravel * 1.25 ? "warn" : "fail",
      detail: !ready ? "Add a machinery zone to measure" : trapped ? `${trapped} zone(s) have no route to an exit` : `Worst case ${maxTravel.toFixed(1)} m`,
    },
    {
      id: "route-width",
      label: `Evacuation routes ≥ ${THRESHOLDS.minRouteWidth} m wide`,
      status: routeWidth === null ? "warn" : routeWidth >= THRESHOLDS.minRouteWidth ? "pass" : routeWidth >= 0.9 ? "warn" : "fail",
      detail: routeWidth === null ? "No routes to measure yet" : `Narrowest point on a route: ${routeWidth.toFixed(1)} m`,
    },
    {
      id: "extinguisher",
      label: `Every zone within ${THRESHOLDS.extinguisherRadius} m of an extinguisher`,
      status: !ready ? "warn" : uncovered.length === 0 ? "pass" : uncovered.length <= machines.length / 2 ? "warn" : "fail",
      detail: !ready ? "Add a machinery zone to measure" : uncovered.length ? `${uncovered.length} zone(s) out of range` : "Full coverage",
    },
    {
      id: "panel",
      label: `Electrical panels ≥ ${THRESHOLDS.panelSeparation} m from storage`,
      status: minPanelGap >= THRESHOLDS.panelSeparation ? "pass" : minPanelGap >= 0.5 ? "warn" : "fail",
      detail: panels.length === 0 ? "No panels placed" : minPanelGap === Infinity ? "No storage nearby" : `Closest gap ${minPanelGap.toFixed(1)} m`,
    },
    {
      id: "aisles",
      label: "Assembly aisles kept clear",
      status: obstructedAisles.length ? "fail" : aisles.length ? "pass" : "warn",
      detail: obstructedAisles.length ? `${obstructedAisles.length} aisle(s) obstructed` : aisles.length ? `${aisles.length} aisle(s) marked and clear` : "No aisles marked yet",
    },
    {
      id: "overlap",
      label: "No overlapping solid blocks",
      status: overlapping.size ? "fail" : "pass",
      detail: overlapping.size ? `${overlapping.size} blocks overlap` : "All blocks separated",
    },
  ];

  // 8. Sub-scores.
  const travelScore = !ready ? 0 : maxTravel <= THRESHOLDS.maxTravel ? 1 : clamp01((THRESHOLDS.maxTravel * 2 - maxTravel) / THRESHOLDS.maxTravel);
  const reachable = ready ? (machines.length - trapped) / machines.length : 0;
  const exitAccess = usableExits === 0 ? 0 : Math.round(100 * (0.4 * clamp01(usableExits / required) + 0.6 * travelScore * reachable));

  const loads = [...exitLoad.values()];
  const used = loads.length;
  const maxShare = used ? Math.max(...loads) / loads.reduce((a, b) => a + b, 0) : 1;
  const balance = used <= 1 ? 0.6 : 1 - 0.4 * clamp01((maxShare - 1 / used) / (1 - 1 / used));
  const narrowShare = paths.length ? narrowPaths / paths.length : 1;
  const flow = !ready ? 0 : Math.round(100 * (1 - 0.7 * narrowShare) * balance * reachable);

  const compliance = Math.round((100 * checks.reduce((a, ch) => a + statusScore[ch.status], 0)) / checks.length);
  // A failed rule is a hard violation: the weighted score can't read as "safe" while one exists.
  const weighted = Math.round(0.35 * exitAccess + 0.3 * flow + 0.35 * compliance);
  const anyFail = checks.some((ch) => ch.status === "fail");
  const critical = usableExits === 0 || trapped > 0;
  const overall = !ready ? 0 : critical ? Math.min(weighted, 40) : anyFail ? Math.min(weighted, 69) : weighted;

  return {
    ready,
    overall,
    exitAccess,
    flow,
    compliance,
    maxTravel: ready ? maxTravel : null,
    minRouteWidth: routeWidth,
    trapped,
    usableExits,
    requiredExits: required,
    checks,
    paths,
    bottlenecks: [...bottleneckKeys.values()].slice(0, 16),
    problemBlockIds: [...problem],
  };
}

/** Drop collinear points so route polylines stay light. */
function simplify(points: Array<readonly [number, number]>) {
  if (points.length <= 2) return points;
  const out = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const [ax, ay] = out[out.length - 1]!;
    const [bx, by] = points[i]!;
    const [cx, cy] = points[i + 1]!;
    if ((bx - ax) * (cy - by) !== (by - ay) * (cx - bx)) out.push(points[i]!);
  }
  out.push(points[points.length - 1]!);
  return out;
}
